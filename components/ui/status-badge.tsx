
// components/ui/status-badge.tsx
import { cn } from "@/lib/utils"

type Status = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" |
    "DISBURSED" | "RETIRED" | "CLOSED"

const config: Record<Status, { label: string; className: string }> = {
    PENDING: { label: "Pending", className: "bg-amber-100  text-amber-800  border-amber-200" },
    APPROVED: { label: "Approved", className: "bg-green-100  text-green-800  border-green-200" },
    REJECTED: { label: "Rejected", className: "bg-red-100    text-red-800    border-red-200" },
    CANCELLED: { label: "Cancelled", className: "bg-gray-100   text-gray-600   border-gray-200" },
    DISBURSED: { label: "Disbursed", className: "bg-blue-100   text-blue-800   border-blue-200" },
    RETIRED: { label: "Retired", className: "bg-purple-100 text-purple-800 border-purple-200" },
    CLOSED: { label: "Closed", className: "bg-slate-100  text-slate-700  border-slate-200" },
}

export function StatusBadge({ status }: { status: Status }) {
    const { label, className } = config[status] ?? config.PENDING

    return (
        <span className={cn(
            "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
            className
        )}>
            {label}
        </span>
    )
}