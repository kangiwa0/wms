
// app/api/export/advance/route.ts
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { NextResponse } from "next/server"
import { format } from "date-fns"

export async function GET() {
    const session = await auth()

    if (!["MANAGER", "ADMIN", "FINANCE"].includes(session?.user?.role ?? "")) {
        return new NextResponse("Forbidden", { status: 403 })
    }

    const advances = await prisma.cashAdvance.findMany({
        orderBy: { createdAt: "desc" },
        include: {
            requester: { select: { name: true, email: true, department: true } },
            approver: { select: { name: true } },
            retirement: true,
        },
    })

    const headers = [
        "ID", "Employee", "Email", "Department",
        "Amount (₦)", "Purpose", "Expected Date",
        "Status", "Approver", "Disbursed On",
        "Amount Spent (₦)", "Balance (₦)", "Submitted On",
    ]

    const rows = advances.map((a) => [
        a.id,
        a.requester.name ?? "",
        a.requester.email ?? "",
        a.requester.department ?? "",
        a.amount,
        `"${a.purpose.replace(/"/g, '""')}"`,
        format(new Date(a.expectedDate), "dd/MM/yyyy"),
        a.status,
        a.approver?.name ?? "",
        a.disbursedAt ? format(new Date(a.disbursedAt), "dd/MM/yyyy") : "",
        a.retirement?.amountSpent ?? "",
        a.retirement?.balance ?? "",
        format(new Date(a.createdAt), "dd/MM/yyyy"),
    ])

    const csv = [
        headers.join(","),
        ...rows.map((row) => row.join(",")),
    ].join("\n")

    return new NextResponse(csv, {
        headers: {
            "Content-Type": "text/csv",
            "Content-Disposition": `attachment; filename="cash-advances-${format(new Date(), "yyyy-MM-dd")}.csv"`,
        },
    })
}