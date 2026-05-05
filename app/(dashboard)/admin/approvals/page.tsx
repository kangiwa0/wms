// app/(dashboard)/admin/approvals/page.tsx
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { ApprovalsTable } from "@/components/admin/approvals-table"

export default async function ApprovalsPage() {
    const session = await auth()

    // Server-side role check as a safety net
    if (!["MANAGER", "ADMIN"].includes(session?.user?.role ?? "")) {
        redirect("/dashboard")
    }

    // Fetch ALL travel requests — managers see everyone's
    const requests = await prisma.travelRequest.findMany({
        where: { status: "PENDING" }, // start with pending only
        orderBy: { createdAt: "asc" },  // oldest first — FIFO queue
        include: {
            requester: {
                select: { name: true, email: true, department: true }
            },
        },
    })

    const allRequests = await prisma.travelRequest.findMany({
        where: { status: { in: ["APPROVED", "REJECTED"] } },
        orderBy: { updatedAt: "desc" },
        take: 10, // last 10 decided requests
        include: {
            requester: { select: { name: true, email: true, department: true } },
        },
    })

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-semibold">Travel Approvals</h1>
                <p className="text-muted-foreground mt-1">
                    Review and action pending travel requests from your team.
                </p>
            </div>

            {/* Pending requests */}
            <div className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                    <h2 className="text-lg font-medium">Pending review</h2>
                    {requests.length > 0 && (
                        <span className="bg-amber-100 text-amber-800 text-xs font-medium px-2 py-0.5 rounded-full">
                            {requests.length}
                        </span>
                    )}
                </div>
                <ApprovalsTable requests={requests} />
            </div>

            {/* Recently decided */}
            <div>
                <h2 className="text-lg font-medium mb-3">Recently decided</h2>
                <ApprovalsTable requests={allRequests} />
            </div>
        </div>
    )
}