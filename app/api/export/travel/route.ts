
// app/api/export/travel/route.ts
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { format } from "date-fns"

export async function GET() {
    const session = await auth()

    // Only admins and managers can export
    if (!["MANAGER", "ADMIN"].includes(session?.user?.role ?? "")) {
        return new NextResponse("Forbidden", { status: 403 })
    }

    const requests = await prisma.travelRequest.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            requester: { select: { name: true, email: true, department: true } },
            approver: { select: { name: true } },
        },
    })

    // Build CSV string — header row first, then one row per request
    const headers = [
        "ID", "Employee", "Email", "Department",
        "Destination", "Purpose", "Start Date", "End Date",
        "Estimated Cost (₦)", "Status", "Approver",
        "Comments", "Submitted On",
    ]

    const rows = requests.map((r) => [
        r.id,
        r.requester.name ?? "",
        r.requester.email ?? "",
        r.requester.department ?? "",
        r.destination,
        // Wrap in quotes to handle commas inside the text
        `"${r.purpose.replace(/"/g, '""')}"`,
        format(new Date(r.startDate), "dd/MM/yyyy"),
        format(new Date(r.endDate), "dd/MM/yyyy"),
        r.estimatedCost ?? "",
        r.status,
        r.approver?.name ?? "",
        r.comments ? `"${r.comments.replace(/"/g, '""')}"` : "",
        format(new Date(r.createdAt), "dd/MM/yyyy"),
    ])

    const csv = [
        headers.join(","),
        ...rows.map((row) => row.join(",")),
    ].join("\n")

    // Return as a downloadable file
    return new NextResponse(csv, {
        headers: {
            "Content-Type": "text/csv",
            "Content-Disposition": `attachment; filename="travel-requests-${format(new Date(), "yyyy-MM-dd")}.csv"`,
        },
    })
}