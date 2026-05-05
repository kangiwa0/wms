
// app/(dashboard)/advance/[id]/page.tsx
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AdvanceApprovalPanel } from "@/components/advance/advance-approval-panel"
import { cancelCashAdvance } from "@/app/actions/advance"
import { format } from "date-fns"
import { ArrowLeft, Wallet, Calendar, FileText, Banknote, ExternalLink } from "lucide-react"
import Link from "next/link"
import { BalanceSummary } from "@/components/retirement/balance-summary"


export default async function AdvanceDetailPage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const session = await auth()

    const advance = await prisma.cashAdvance.findUnique({
        where: { id },
        include: {
            requester: { select: { name: true, email: true } },
            approver: { select: { name: true } },
            retirement: { include: { receipts: true } },
            auditLogs: {
                orderBy: { createdAt: "asc" },
                include: { user: { select: { name: true } } },
            },
        },
    })

    if (!advance) notFound()

    const role = session!.user.role
    const isManager = ["MANAGER", "ADMIN"].includes(role)
    const canCancel =
        advance.requesterId === session!.user.id &&
        advance.status === "PENDING"

    return (
        <div className="max-w-2xl">
            <Link
                href="/advance"
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 w-fit"
            >
                <ArrowLeft className="h-4 w-4" /> Back to advances
            </Link>

            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold">
                        ₦{advance.amount.toLocaleString()}
                    </h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Submitted {format(new Date(advance.createdAt), "dd MMM yyyy")} by{" "}
                        {advance.requester.name}
                    </p>
                </div>
                <StatusBadge status={advance.status} />
            </div>

            {/* Details */}
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="text-base">Advance details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">

                    <div className="flex gap-3">
                        <Wallet className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-xs text-muted-foreground">Amount requested</p>
                            <p className="font-semibold text-green-700 text-lg">
                                ₦{advance.amount.toLocaleString()}
                            </p>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <Calendar className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-xs text-muted-foreground">Expected expense date</p>
                            <p className="font-medium">
                                {format(new Date(advance.expectedDate), "dd MMM yyyy")}
                            </p>
                        </div>
                    </div>

                    {advance.disbursedAt && (
                        <div className="flex gap-3">
                            <Banknote className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-xs text-muted-foreground">Disbursed on</p>
                                <p className="font-medium">
                                    {format(new Date(advance.disbursedAt), "dd MMM yyyy")}
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="flex gap-3">
                        <FileText className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-xs text-muted-foreground">Purpose</p>
                            <p className="text-sm leading-relaxed">{advance.purpose}</p>
                        </div>
                    </div>

                    {advance.comments && (
                        <div className="bg-muted rounded-lg p-3 text-sm">
                            <p className="text-xs text-muted-foreground mb-1">
                                Note from {advance.approver?.name}:
                            </p>
                            <p>{advance.comments}</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Audit timeline */}
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="text-base">Activity timeline</CardTitle>
                </CardHeader>
                <CardContent>
                    <ol className="relative border-l border-border ml-2 space-y-4">
                        {advance.auditLogs.map((log) => (
                            <li key={log.id} className="ml-4 pb-1">
                                <div className="absolute w-2.5 h-2.5 bg-primary rounded-full -left-[5px] border-2 border-background" />
                                <p className="font-medium text-sm">{log.action}</p>
                                {log.description && (
                                    <p className="text-sm text-muted-foreground">{log.description}</p>
                                )}
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    {log.user.name} ·{" "}
                                    {format(new Date(log.createdAt), "dd MMM yyyy, HH:mm")}
                                </p>
                            </li>
                        ))}
                    </ol>
                </CardContent>
            </Card>

            {/* Manager approval panel — PENDING only */}
            {isManager && advance.status === "PENDING" && (
                <div className="mb-4">
                    <AdvanceApprovalPanel advanceId={advance.id} />
                </div>
            )}

            {/* Retire button — employee on DISBURSED advances */}
{advance.requesterId === session!.user.id &&
  advance.status === "DISBURSED" && (
  <div className="mb-4">
    <Card className="border-blue-200 bg-blue-50/50">
      <CardContent className="pt-4">
        <p className="text-sm text-blue-800 mb-3">
          Your advance has been disbursed. Please submit your receipts
          and retire this advance within 7 days.
        </p>
        <Button asChild className="gap-2">
          <Link href={`/advance/${advance.id}/retire`}>
            Submit Receipts & Retire
          </Link>
        </Button>
      </CardContent>
    </Card>
  </div>
)}

{/* Retirement summary — show when retired or closed */}
{advance.retirement && (
  <Card className="mb-6">
    <CardHeader>
      <CardTitle className="text-base">Retirement summary</CardTitle>
    </CardHeader>
    <CardContent className="space-y-4">
      <BalanceSummary
        approvedAmount={advance.amount}
        amountSpent={advance.retirement.amountSpent}
        balance={advance.retirement.balance}
      />

      {advance.retirement.notes && (
        <div className="bg-muted rounded-lg p-3 text-sm">
          <p className="text-xs text-muted-foreground mb-1">Note:</p>
          <p>{advance.retirement.notes}</p>
        </div>
      )}

      <div>
        <p className="text-sm font-medium mb-2">
          Receipts ({advance.retirement.receipts.length})
        </p>
        {advance.retirement.receipts.map((r) => (
          <a
            key={r.id}
            href={r.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-primary hover:underline mb-1"
          >
            <ExternalLink className="h-3 w-3" />
            {r.fileName}
          </a>
        ))}
      </div>
    </CardContent>
  </Card>
)}

            {/* Cancel — employee only on PENDING */}
            {canCancel && (
                <form action={cancelCashAdvance.bind(null, advance.id)}>
                    <Button variant="destructive" type="submit">
                        Cancel Request
                    </Button>
                </form>
            )}
        </div>
    )
}