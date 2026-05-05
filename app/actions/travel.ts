// SERVER ACTION: runs on the server, validates, writes to DB

// app/actions/travel.ts
"use server"

import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { travelRequestSchema } from "@/lib/validations/travel"
import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"

// ─── Submit a new travel request ─────────────────────────────────────────────
export async function createTravelRequest(formData: FormData) {
    // 1. Check the user is logged in
    const session = await auth()
    if (!session?.user?.id) {
        throw new Error("You must be logged in to submit a request")
    }

    // 2. Pull raw values out of FormData
    const raw = {
        destination: formData.get("destination"),
        purpose: formData.get("purpose"),
        startDate: formData.get("startDate"),
        endDate: formData.get("endDate"),
        estimatedCost: formData.get("estimatedCost"),
    }

    // 3. Validate with Zod
    const result = travelRequestSchema.safeParse(raw)

    if (!result.success) {
        // Return errors so the form can display them
        return {
            success: false,
            errors: result.error.flatten().fieldErrors,
        }
    }

    // 4. Write to database
    const request = await prisma.travelRequest.create({
        data: {
            destination: result.data.destination,
            purpose: result.data.purpose,
            startDate: new Date(result.data.startDate),
            endDate: new Date(result.data.endDate),
            estimatedCost: result.data.estimatedCost,
            requesterId: session.user.id,
            status: "PENDING",
        },
    })

    // 5. Write an audit log entry
    await prisma.auditLog.create({
        data: {
            action: "SUBMITTED",
            description: `Travel request to ${result.data.destination} submitted`,
            userId: session.user.id,
            travelRequestId: request.id,
        },
    })

    // 6. Revalidate the dashboard so new request appears immediately
    revalidatePath("/dashboard")

    // 7. Return success and the ID
    return { success: true, id: request.id }
}


// ─── Cancel a travel request ──────────────────────────────────────────────────
export async function cancelTravelRequest(requestId: string) {
    const session = await auth()
    if (!session?.user?.id) throw new Error("Unauthorized")

    // Make sure the request belongs to this user
    const request = await prisma.travelRequest.findUnique({
        where: { id: requestId },
    })

    if (!request || request.requesterId !== session.user.id) {
        throw new Error("Request not found or not yours")
    }

    // Can only cancel PENDING requests
    if (request.status !== "PENDING") {
        throw new Error("Only pending requests can be cancelled")
    }

    await prisma.travelRequest.update({
        where: { id: requestId },
        data: { status: "CANCELLED" },
    })

    await prisma.auditLog.create({
        data: {
            action: "CANCELLED",
            description: "Request cancelled by employee",
            userId: session.user.id,
            travelRequestId: requestId,
        },
    })

    revalidatePath("/dashboard")
    redirect("/dashboard")
}