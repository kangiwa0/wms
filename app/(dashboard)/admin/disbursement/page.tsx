
// app/(dashboard)/admin/disbursement/page.tsx
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { DisbursementPanel } from "@/components/admin/disbursement-panel"
import { StatusBadge } from "@/components/ui/status-badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { format } from "date-fns"
import { Banknote } from "lucide-react"
import Link from "next/link"

export default async function DisbursementPage() {
    const session = await auth()

    // Only FINANCE and ADMIN can access this page
    if (!["FINANCE", "ADMIN"].includes(session?.user?.role ?? "")) {
        redirect("/dashboard")
    }

    // Fetch all APPROVED advances waiting to be disbursed
    const pending = await prisma.cashAdvance.findMany({
        where: { status: "APPROVED" },
        orderBy: { updatedAt: "asc" }, // oldest approved first
        include: {
            requester: { select: { name: true, email: true, department: true } },
            approver: { select: { name: true } },
        },
    })

    // Recently disbursed — last 10
    const recentlyDisbursed = await prisma.cashAdvance.findMany({
        where: { status: "DISBURSED" },
        orderBy: { disbursedAt: "desc" },
        take: 10,
        include: {
            requester: { select: { name: true, department: true } },
        },
    })

    const totalPending = pending.reduce((sum, a) => sum + a.amount, 0)

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-semibold">Disbursement Queue</h1>
                <p className="text-muted-foreground mt-1">
                    Advances approved by managers and ready to be paid out.
                </p>
            </div>

            {/* Summary card */}
            <Card className="mb-8 border-blue-200 bg-blue-50/30">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <Banknote className="h-4 w-4" />
                        Total pending disbursement
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-3xl font-bold text-blue-700">
                        ₦{totalPending.toLocaleString()}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                        {pending.length} advance{pending.length !== 1 ? "s" : ""} awaiting payment
                    </p>
                </CardContent>
            </Card>

            {/* Pending disbursement list */}
            <div className="mb-8">
                <h2 className="text-lg font-medium mb-4">Awaiting disbursement</h2>

                {pending.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed rounded-lg">
                        <Banknote className="h-10 w-10 text-muted-foreground mb-3" />
                        <p className="font-medium">All clear!</p>
                        <p className="text-muted-foreground text-sm">No advances waiting for disbursement.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {pending.map((adv) => (
                            <Card key={adv.id}>
                                <CardContent className="pt-4">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <p className="font-semibold text-lg text-green-700">
                                                    ₦{adv.amount.toLocaleString()}
                                                </p>
                                                <StatusBadge status={adv.status} />
                                            </div>

                                            <p className="font-medium">{adv.requester.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                {adv.requester.department ?? adv.requester.email}
                                            </p>
                                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                                                {adv.purpose}
                                            </p>

                                            <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                                                <span>
                                                    Approved by {adv.approver?.name ?? "Manager"} ·{" "}
                                                    {format(new Date(adv.updatedAt), "dd MMM yyyy")}
                                                </span>
                                                <Link
                                                    href={`/advance/${adv.id}`}
                                                    className="text-primary hover:underline"
                                                >
                                                    View full details →
                                                </Link>
                                            </div>
                                        </div>

                                        {/* Disbursement panel inline */}
                                        <div className="w-72 flex-shrink-0">
                                            <DisbursementPanel
                                                advanceId={adv.id}
                                                amount={adv.amount}
                                            />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>

            {/* Recently disbursed table */}
            <div>
                <h2 className="text-lg font-medium mb-3">Recently disbursed</h2>
                {recentlyDisbursed.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No disbursements yet.</p>
                ) : (
                    <div className="rounded-lg border overflow-hidden">
                        <table className="w-full text-sm">
                            <thead className="bg-muted/50 border-b">
                                <tr>
                                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Employee</th>
                                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Amount</th>
                                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Purpose</th>
                                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Disbursed on</th>
                                    <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {recentlyDisbursed.map((adv) => (
                                    <tr key={adv.id} className="hover:bg-muted/30">
                                        <td className="px-4 py-3">
                                            <p className="font-medium">{adv.requester.name}</p>
                                            <p className="text-xs text-muted-foreground">{adv.requester.department}</p>
                                        </td>
                                        <td className="px-4 py-3 font-semibold text-green-700">
                                            ₦{adv.amount.toLocaleString()}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground max-w-[180px] truncate">
                                            {adv.purpose}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {adv.disbursedAt
                                                ? format(new Date(adv.disbursedAt), "dd MMM yyyy")
                                                : "—"}
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge status={adv.status} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}