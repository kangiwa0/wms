// app/actions/approvals.ts
"use server"

import { prisma } from "@/lib/prisma"
import { requireRole } from "@/lib/auth-utils"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import {
    sendTravelApprovedEmail,
    sendTravelRejectedEmail,
} from "@/lib/mail"
import { z } from "zod"

// Validation schema for the approval form
const approvalSchema = z.object({
    requestId: z.string().min(1),
    decision: z.enum(["APPROVED", "REJECTED"]),
    comments: z.string().max(500).optional(),
})

export async function decideTravelRequest(formData: FormData) {
    // 1. Only MANAGER or ADMIN can call this
    const session = await requireRole("MANAGER", "ADMIN")

    // 2. Validate form input
    const raw = {
        requestId: formData.get("requestId"),
        decision: formData.get("decision"),
        comments: formData.get("comments") || undefined,
    }

    const result = approvalSchema.safeParse(raw)
    if (!result.success) {
        return { success: false, errors: result.error.flatten().fieldErrors }
    }

    const { requestId, decision, comments } = result.data

    // 3. Fetch the request + employee details
    const request = await prisma.travelRequest.findUnique({
        where: { id: requestId },
        include: {
            requester: { select: { name: true, email: true } }
        },
    })

    if (!request) return { success: false, error: "Request not found" }

    // 4. Can only decide on PENDING requests
    if (request.status !== "PENDING") {
        return { success: false, error: "This request has already been decided." }
    }

    // 5. Update request status in database
    await prisma.travelRequest.update({
        where: { id: requestId },
        data: {
            status: decision,
            approverId: session.user.id,
            comments: comments ?? null,
        },
    })

    // 6. Write audit log
    await prisma.auditLog.create({
        data: {
            action: decision,
            description: comments ?? `Request ${decision.toLowerCase()} by manager`,
            userId: session.user.id,
            travelRequestId: requestId,
        },
    })

    // 7. Send email notification to employee
    const approverName = session.user.name ?? "Your manager"

    if (decision === "APPROVED") {
        await sendTravelApprovedEmail({
            to: request.requester.email!,
            employeeName: request.requester.name ?? "Employee",
            destination: request.destination,
            startDate: request.startDate,
            endDate: request.endDate,
            approverName,
            comments,
        })
    } else {
        await sendTravelRejectedEmail({
            to: request.requester.email!,
            employeeName: request.requester.name ?? "Employee",
            destination: request.destination,
            approverName,
            comments,
        })
    }

    // 8. Refresh the approvals page
    revalidatePath("/admin/approvals")
    redirect("/admin/approvals")
}