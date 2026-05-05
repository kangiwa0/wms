
import { cn } from '@/lib/utils'

export type RequestStatus = 'pending' | 'approved' | 'rejected' | 'disbursed' | 'retired' | 'closed'

const statusConfig: Record<RequestStatus, { label: string; className: string }> = {
    pending: {
        label: 'Pending',
        className: 'bg-status-pending text-status-pending-foreground',
    },
    approved: {
        label: 'Approved',
        className: 'bg-status-approved text-status-approved-foreground',
    },
    rejected: {
        label: 'Rejected',
        className: 'bg-status-rejected text-status-rejected-foreground',
    },
    disbursed: {
        label: 'Disbursed',
        className: 'bg-status-disbursed text-status-disbursed-foreground',
    },
    retired: {
        label: 'Retired',
        className: 'bg-status-retired text-status-retired-foreground',
    },
    closed: {
        label: 'Closed',
        className: 'bg-status-closed text-status-closed-foreground',
    },
}

interface StatusBadgeProps {
    status: RequestStatus
    className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
    const config = statusConfig[status]

    return (
        <span
            className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                config.className,
                className
            )}
        >
            {config.label}
        </span>
    )
}