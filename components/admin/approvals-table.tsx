// components/admin/approvals-table.tsx
import Link from "next/link"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { ClipboardCheck } from "lucide-react"
import { format } from "date-fns"

type PendingRequest = {
    id: string
    destination: string
    purpose: string
    startDate: Date
    endDate: Date
    estimatedCost: number | null
    createdAt: Date
    status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED"
    requester: { name: string | null; email: string | null; department: string | null }
}

export function ApprovalsTable({ requests }: { requests: PendingRequest[] }) {
    if (requests.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed rounded-lg">
                <ClipboardCheck className="h-10 w-10 text-muted-foreground mb-3" />
                <h3 className="font-medium text-lg">All caught up!</h3>
                <p className="text-muted-foreground text-sm mt-1">
                    No pending travel requests to review.
                </p>
            </div>
        )
    }

    return (
        <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b">
                    <tr>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Employee</th>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Destination</th>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Travel dates</th>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Est. cost</th>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Status</th>
                        <th className="text-left px-4 py-3 font-medium text-muted-foreground">Submitted</th>
                        <th className="px-4 py-3"></th>
                    </tr>
                </thead>
                <tbody className="divide-y">
                    {requests.map((req) => (
                        <tr key={req.id} className="hover:bg-muted/30 transition-colors">
                            <td className="px-4 py-3">
                                <p className="font-medium">{req.requester.name}</p>
                                <p className="text-xs text-muted-foreground">{req.requester.department ?? req.requester.email}</p>
                            </td>
                            <td className="px-4 py-3 font-medium">{req.destination}</td>
                            <td className="px-4 py-3 text-muted-foreground">
                                {format(new Date(req.startDate), "dd MMM")} –{" "}
                                {format(new Date(req.endDate), "dd MMM yyyy")}
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">
                                {req.estimatedCost ? `₦${req.estimatedCost.toLocaleString()}` : "—"}
                            </td>
                            <td className="px-4 py-3">
                                <StatusBadge status={req.status} />
                            </td>
                            <td className="px-4 py-3 text-muted-foreground">
                                {format(new Date(req.createdAt), "dd MMM yyyy")}
                            </td>
                            <td className="px-4 py-3 text-right">
                                <Button asChild variant="outline" size="sm">
                                    <Link href={`/travel/${req.id}`}>Review</Link>
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}