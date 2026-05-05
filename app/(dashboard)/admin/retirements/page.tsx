
// app/(dashboard)/admin/retirements/page.tsx
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { StatusBadge } from "@/components/ui/status-badge"
import { BalanceSummary } from "@/components/retirement/balance-summary"
import { RetirementReviewPanel } from "@/components/admin/retirement-review-panel"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { format } from "date-fns"
import { Receipt, ExternalLink } from "lucide-react"
import Link from "next/link"

export default async function RetirementsPage() {
    const session = await auth()

    if (!["FINANCE", "ADMIN"].includes(session?.user?.role ?? "")) {
        redirect("/dashboard")
    }

    // Advances that have been retired — waiting for Finance review
    const retired = await prisma.cashAdvance.findMany({
        where: { status: "RETIRED" },
        orderBy: { updatedAt: "asc" },
        include: {
            requester: { select: { name: true, department: true } },
            retirement: { include: { receipts: true } },
        },
    })

    // Recently closed
    const closed = await prisma.cashAdvance.findMany({
        where: { status: "CLOSED" },
        orderBy: { updatedAt: "desc" },
        take: 10,
        include: {
            requester: { select: { name: true, department: true } },
            retirement: { include: { receipts: true } },
        },
    })

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-semibold">Retirement Reviews</h1>
                <p className="text-muted-foreground mt-1">
                    Review submitted receipts and close out retired advances.
                </p>
            </div>

            {/* Pending review */}
            <div className="mb-10">
                <div className="flex items-center gap-2 mb-4">
                    <h2 className="text-lg font-medium">Awaiting review</h2>
                    {retired.length > 0 && (
                        <span className="bg-amber-100 text-amber-800 text-xs font-medium px-2 py-0.5 rounded-full">
                            {retired.length}
                        </span>
                    )}
                </div>

                {retired.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center border border-dashed rounded-lg">
                        <Receipt className="h-10 w-10 text-muted-foreground mb-3" />
                        <p className="font-medium">All retirements reviewed</p>
                        <p className="text-sm text-muted-foreground">No retirements waiting for review.</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {retired.map((adv) => {
                            const ret = adv.retirement
                            if (!ret) return null

                            return (
                                <Card key={adv.id} className="overflow-hidden">
                                    <CardHeader className="bg-muted/30 pb-3">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <CardTitle className="text-base">
                                                    {adv.requester.name}
                                                    <span className="text-muted-foreground font-normal ml-2 text-sm">
                                                        {adv.requester.department}
                                                    </span>
                                                </CardTitle>
                                                <p className="text-sm text-muted-foreground mt-0.5">
                                                    {adv.purpose} · Retired{" "}
                                                    {format(new Date(ret.submittedAt), "dd MMM yyyy")}
                                                </p>
                                            </div>
                                            <StatusBadge status={adv.status} />
                                        </div>
                                    </CardHeader>

                                    <CardContent className="pt-4 space-y-4">
                                        {/* Balance summary */}
                                        <BalanceSummary
                                            approvedAmount={adv.amount}
                                            amountSpent={ret.amountSpent}
                                            balance={ret.balance}
                                        />

                                        {/* Employee notes */}
                                        {ret.notes && (
                                            <div className="bg-muted rounded-lg p-3 text-sm">
                                                <p className="text-xs text-muted-foreground mb-1">
                                                    Employee note:
                                                </p>
                                                <p>{ret.notes}</p>
                                            </div>
                                        )}

                                        {/* Receipts list */}
                                        <div>
                                            <p className="text-sm font-medium mb-2">
                                                Receipts ({ret.receipts.length})
                                            </p>
                                            <div className="space-y-1">
                                                {ret.receipts.map((receipt) => (
                                                    <a
                                                        key={receipt.id}
                                                        href={receipt.fileUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center gap-2 text-sm text-primary hover:underline"
                                                    >
                                                        <ExternalLink className="h-3 w-3" />
                                                        {receipt.fileName}
                                                    </a>
                                                ))}
                                        </div>
                                    </div>

                                    {/* Close out panel */}
                                    <RetirementReviewPanel advanceId={adv.id} />
                                </CardContent>
                </Card>
                )
                })}
            </div>
        )}
        </div>

      {/* Recently closed */ }
    <div>
        <h2 className="text-lg font-medium mb-4">Recently closed</h2>
        {closed.length === 0 ? (
            <p className="text-sm text-muted-foreground">No closed retirements yet.</p>
        ) : (
            <div className="rounded-lg border overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-muted/50 border-b">
                        <tr>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Employee</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Approved</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Spent</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Balance</th>
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {closed.map((adv) => {
                            const ret = adv.retirement
                            return (
                                <tr key={adv.id} className="hover:bg-muted/30">
                                    <td className="px-4 py-3">
                                        <p className="font-medium">{adv.requester.name}</p>
                                        <p className="text-xs text-muted-foreground">{adv.requester.department}</p>
                                    </td>
                                    <td className="px-4 py-3 font-medium">
                                        ₦{adv.amount.toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        ₦{ret?.amountSpent.toLocaleString() ?? "—"}
                                    </td>
                                    <td className={`px-4 py-3 font-semibold ${(ret?.balance ?? 0) >= 0 ? "text-green-700" : "text-red-700"
                                        }`}>
                                        {ret
                                            ? `${ret.balance >= 0 ? "+" : ""}₦${ret.balance.toLocaleString()}`
                                            : "—"}
                                    </td>
                                    <td className="px-4 py-3">
                                        <StatusBadge status={adv.status} />
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        )}
    </div>
    </div >
  )
}