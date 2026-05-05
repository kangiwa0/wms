
// components/advance/advance-table.tsx
import Link from "next/link"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Wallet } from "lucide-react"
import { format } from "date-fns"

type CashAdvance = {
    id: string
    amount: number
    purpose: string
    expectedDate: Date
    status: "PENDING" | "APPROVED" | "REJECTED" | "DISBURSED" | "RETIRED" | "CLOSED"
    createdAt: Date
    requester?: { name: string | null }
}

export function AdvanceTable({ advances }: { advances: CashAdvance[] }) {
    const showRequester = advances.some((a) => a.requester)

    if (advances.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed rounded-lg">
                <Wallet className="h-10 w-10 text-muted-foreground mb-3" />
                <h3 className="font-medium text-lg">No cash advances yet</h3>
                <p className="text-muted-foreground text-sm mt-1 mb-4">
                    Submit your first cash advance request to get started.
                </p>
                <Button asChild size="sm">
                    <Link href="/advance/new">Request Advance</Link>
                </Button>
            </div>
        )
    }

    return (
        <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b">
                    <tr>
                        {showRequester && (
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Employee</th>
                        )}
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Amount</th>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Purpose</th>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Expected date</th>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Submitted</th>
                        <th className="px-4 py-3"></th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {advances.map((adv) => (
                        <tr key={adv.id} className="hover:bg-muted/30 transition-colors">
                            {showRequester && (
                                <td className="px-4 py-3 font-medium">
                                    {adv.requester?.name ?? "—"}
                                </td>
                            )}
                            <td className="px-4 py-3 font-semibold text-green-700">
                                ₦{adv.amount.toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-muted-foreground max-w-[200px] truncate">
                                {adv.purpose}
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">
                                {format(new Date(adv.expectedDate), "dd MMM yyyy")}
                            </td>
                            <td className="px-4 py-3">
                                <StatusBadge status={adv.status} />
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">
                                {format(new Date(adv.createdAt), "dd MMM yyyy")}
                            </td>
                            <td className="px-4 py-3 text-right">
                                <Button asChild variant="ghost" size="sm">
                                    <Link href={`/advance/${adv.id}`}>View</Link>
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}