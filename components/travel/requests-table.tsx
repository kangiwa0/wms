// components/travel/requests-table.tsx
import Link from "next/link"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Plane, Plus } from "lucide-react"
import { format } from "date-fns"

type TravelRequest = {
    id: string
    destination: string
    purpose: string
    startDate: Date
    endDate: Date
    status: "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED"
    estimatedCost: number | null
    createdAt: Date
    requester?: { name: string | null }  // optional — only present for managers
}

export function RequestsTable({ requests }: { requests: TravelRequest[] }) {
    const showRequester = requests.some((r) => r.requester)

    if (requests.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed rounded-lg">
                <Plane className="h-10 w-10 text-muted-foreground mb-3" />
                <h3 className="font-medium text-lg">No travel requests yet</h3>
                <p className="text-muted-foreground text-sm mt-1 mb-4">
                    Submit your first travel authorization request to get started.
                </p>
                <Button asChild size="sm">
                    <Link href="/travel/new" className="gap-2">
                        <Plus className="h-4 w-4" />
                        New Request
                    </Link>
                </Button>
            </div>
        )
    }

    return (
        <div className="rounded-lg border overflow-hidden">
            <table className="w-full text-sm">
                <thead className="bg-muted/50 border-b">
                    <tr>
                        {/* Show requester column only for managers */}
                        {showRequester && (
                            <th className="text-left px-4 py-3 font-medium text-muted-foreground">Employee</th>
                        )}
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
                            {showRequester && (
                                <td className="px-4 py-3 font-medium">
                                    {req.requester?.name ?? "—"}
                                </td>
                            )}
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
                                <Button asChild variant="ghost" size="sm">
                                    <Link href={`/travel/${req.id}`}>View</Link>
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}