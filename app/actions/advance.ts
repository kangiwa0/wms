
// app/actions/advance.ts
"use server"

import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth-utils"
import { cashAdvanceSchema } from "@/lib/validations/advance"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

// ─── Employee: submit a new cash advance request ──────────────────────────────
export async function createCashAdvance(formData: FormData) {
    const session = await requireRole("EMPLOYEE", "MANAGER", "ADMIN")

    const raw = {
        amount: formData.get("amount"),
        purpose: formData.get("purpose"),
        expectedDate: formData.get("expectedDate"),
    }

    const result = cashAdvanceSchema.safeParse(raw)
    if (!result.success) {
        return { success: false, errors: result.error.flatten().fieldErrors }
    }

    const advance = await prisma.cashAdvance.create({
        data: {
            amount: result.data.amount,
            purpose: result.data.purpose,
            expectedDate: new Date(result.data.expectedDate),
            requesterId: session.user.id,
            status: "PENDING",
        },
    })

    await prisma.auditLog.create({
        data: {
            action: "SUBMITTED",
            description: `Cash advance of ₦${result.data.amount.toLocaleString()} submitted`,
            userId: session.user.id,
            cashAdvanceId: advance.id,
        },
    })

    revalidatePath("/advance")
    revalidatePath("/dashboard")
    return { success: true, id: advance.id }
}


// ─── Manager: approve or reject a cash advance ────────────────────────────────
const decisionSchema = z.object({
    advanceId: z.string().min(1),
    decision: z.enum(["APPROVED", "REJECTED"]),
    comments: z.string().max(500).optional(),
})

export async function decideCashAdvance(formData: FormData) {
    const session = await requireRole("MANAGER", "ADMIN")

    const raw = {
        advanceId: formData.get("advanceId"),
        decision: formData.get("decision"),
        comments: formData.get("comments") || undefined,
    }

    const result = decisionSchema.safeParse(raw)
    if (!result.success) {
        return { success: false, errors: result.error.flatten().fieldErrors }
    }

    const { advanceId, decision, comments } = result.data

    const advance = await prisma.cashAdvance.findUnique({
        where: { id: advanceId },
    })

    if (!advance) return { success: false, error: "Advance not found" }

    // Guard — can only decide on PENDING advances
    if (advance.status !== "PENDING") {
        return { success: false, error: "This advance has already been decided." }
    }

    await prisma.cashAdvance.update({
        where: { id: advanceId },
        data: {
            status: decision,
            approverId: session.user.id,
            comments: comments ?? null,
        },
    })

    await prisma.auditLog.create({
        data: {
            action: decision,
            description: comments ?? `Advance ${decision.toLowerCase()} by manager`,
            userId: session.user.id,
            cashAdvanceId: advanceId,
        },
    })

    revalidatePath("/admin/approvals")
    revalidatePath(`/advance/${advanceId}`)
    redirect(`/advance/${advanceId}`)
}


// ─── Finance: disburse an approved advance ───────────────────────────────────
const disburseSchema = z.object({
    advanceId: z.string().min(1),
    notes: z.string().max(300).optional(),
})

export async function disburseAdvance(formData: FormData) {
    // Only FINANCE and ADMIN can disburse
    const session = await requireRole("FINANCE", "ADMIN")

    const raw = {
        advanceId: formData.get("advanceId"),
        notes: formData.get("notes") || undefined,
    }

    const result = disburseSchema.safeParse(raw)
    if (!result.success) {
        return { success: false, errors: result.error.flatten().fieldErrors }
    }

    const { advanceId, notes } = result.data

    const advance = await prisma.cashAdvance.findUnique({
        where: { id: advanceId },
    })

    if (!advance) return { success: false, error: "Advance not found" }

    // Guard — can only disburse APPROVED advances
    if (advance.status !== "APPROVED") {
        return { success: false, error: "Only approved advances can be disbursed." }
    }

    await prisma.cashAdvance.update({
        where: { id: advanceId },
        data: {
            status: "DISBURSED",
            disbursedAt: new Date(),
        },
    })

    await prisma.auditLog.create({
        data: {
            action: "DISBURSED",
            description: notes ?? `₦${advance.amount.toLocaleString()} disbursed to employee`,
            userId: session.user.id,
            cashAdvanceId: advanceId,
        },
    })

    revalidatePath("/admin/disbursement")
    revalidatePath(`/advance/${advanceId}`)
    redirect(`/advance/${advanceId}`)
}


// ─── Employee: cancel a pending advance ──────────────────────────────────────
export async function cancelCashAdvance(advanceId: string) {
    const session = await requireRole("EMPLOYEE", "MANAGER", "ADMIN")

    const advance = await prisma.cashAdvance.findUnique({
        where: { id: advanceId },
    })

    if (!advance || advance.requesterId !== session.user.id) {
        throw new Error("Advance not found or not yours")
    }

    if (advance.status !== "PENDING") {
        throw new Error("Only pending advances can be cancelled")
    }

    await prisma.cashAdvance.update({
        where: { id: advanceId },
        data: { status: "REJECTED" },
    })

    await prisma.auditLog.create({
        data: {
            action: "CANCELLED",
            description: "Advance cancelled by employee",
            userId: session.user.id,
            cashAdvanceId: advanceId,
        },
    })

    revalidatePath("/advance")
    redirect("/advance")
}