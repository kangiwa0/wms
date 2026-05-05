
// app/actions/retirement.ts
"use server"

import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth-utils"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

// ─── Employee: submit retirement with receipts ────────────────────────────────
const retirementSchema = z.object({
    advanceId: z.string().min(1),
    amountSpent: z
        .string()
        .min(1, "Amount spent is required")
        .transform((val) => parseFloat(val))
        .refine((val) => !isNaN(val) && val >= 0, "Must be a valid amount"),
    notes: z.string().max(500).optional(),
    // Receipt URLs come as a JSON string from the client
    receiptUrls: z.string().min(1, "At least one receipt is required"),
    receiptNames: z.string().min(1),
})

export async function submitRetirement(formData: FormData) {
    const session = await requireRole("EMPLOYEE", "MANAGER", "ADMIN")

    const raw = {
        advanceId: formData.get("advanceId"),
        amountSpent: formData.get("amountSpent"),
        notes: formData.get("notes") || undefined,
        receiptUrls: formData.get("receiptUrls"),
        receiptNames: formData.get("receiptNames"),
    }

    const result = retirementSchema.safeParse(raw)
    if (!result.success) {
        return { success: false, errors: result.error.flatten().fieldErrors }
    }

    const { advanceId, amountSpent, notes, receiptUrls, receiptNames } =
        result.data

    // Fetch the advance to get approved amount
    const advance = await prisma.cashAdvance.findUnique({
        where: { id: advanceId },
    })

    if (!advance) return { success: false, error: "Advance not found" }

    // Only the owner can retire their advance
    if (advance.requesterId !== session.user.id) {
        return { success: false, error: "This is not your advance" }
    }

    // Can only retire DISBURSED advances
    if (advance.status !== "DISBURSED") {
        return { success: false, error: "Only disbursed advances can be retired" }
    }

    // ── The core balance calculation ──────────────────────────────────────────
    // Positive balance = surplus (employee spent less, refund due)
    // Negative balance = deficit (employee spent more, employee owes)
    const balance = advance.amount - amountSpent

    // Parse receipt data sent from the client
    const urls = JSON.parse(receiptUrls) as string[]
    const names = JSON.parse(receiptNames) as string[]

    // Create Retirement + Receipts in one transaction
    // A transaction means: if any step fails, ALL steps are rolled back
    const retirement = await prisma.$transaction(async (tx) => {
        // 1. Create the retirement record
        const ret = await tx.retirement.create({
            data: {
                advanceId,
                amountSpent,
                balance,
                notes: notes ?? null,
                receipts: {
                    create: urls.map((url, i) => ({
                        fileUrl: url,
                        fileName: names[i] ?? `Receipt ${i + 1}`,
                        fileSize: 0, // UploadThing doesn't return size in this version
                    })),
                },
            },
        })

        // 2. Update the advance status to RETIRED
        await tx.cashAdvance.update({
            where: { id: advanceId },
            data: { status: "RETIRED" },
        })

        // 3. Write audit log
        await tx.auditLog.create({
            data: {
                action: "RETIRED",
                description: `Retirement submitted. Amount spent: ₦${amountSpent.toLocaleString()}. Balance: ${balance >= 0 ? "+" : ""}₦${balance.toLocaleString()}`,
                userId: session.user.id,
                cashAdvanceId: advanceId,
            },
        })

        return ret
    })

    revalidatePath(`/advance/${advanceId}`)
    revalidatePath("/admin/retirements")
    redirect(`/advance/${advanceId}`)
}


// ─── Finance: close out a retirement ─────────────────────────────────────────
const closeSchema = z.object({
    advanceId: z.string().min(1),
    notes: z.string().max(300).optional(),
})

export async function closeRetirement(formData: FormData) {
    const session = await requireRole("FINANCE", "ADMIN")

    const raw = {
        advanceId: formData.get("advanceId"),
        notes: formData.get("notes") || undefined,
    }

    const result = closeSchema.safeParse(raw)
    if (!result.success) {
        return { success: false, errors: result.error.flatten().fieldErrors }
    }

    const { advanceId, notes } = result.data

    const advance = await prisma.cashAdvance.findUnique({
        where: { id: advanceId },
    })

    if (!advance) return { success: false, error: "Advance not found" }

    if (advance.status !== "RETIRED") {
        return { success: false, error: "Only retired advances can be closed" }
    }

    await prisma.$transaction(async (tx) => {
        await tx.cashAdvance.update({
            where: { id: advanceId },
            data: { status: "CLOSED" },
        })

        await tx.auditLog.create({
            data: {
                action: "CLOSED",
                description: notes ?? "Retirement reviewed and closed by Finance",
                userId: session.user.id,
                cashAdvanceId: advanceId,
            },
        })
    })

    revalidatePath("/admin/retirements")
    revalidatePath(`/advance/${advanceId}`)
    redirect("/admin/retirements")
}