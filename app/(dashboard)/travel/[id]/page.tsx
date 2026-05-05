

// At the top, add this import
import { ApprovalPanel } from "@/components/admin/approval-panel"
// app/(dashboard)/travel/[id]/page.tsx
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { StatusBadge } from "@/components/ui/status-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cancelTravelRequest } from "@/app/actions/travel"
import { format } from "date-fns"
import { ArrowLeft, MapPin, Calendar, DollarSign, FileText } from "lucide-react"
import Link from "next/link"

// app/(dashboard)/travel/[id]/page.tsx

export default async function TravelRequestDetailPage({
    params,
}: {
    params: Promise<{ id: string }>  // ✅ params is now a Promise in Next.js 15
}) {
    const { id } = await params      // ✅ await it before using
    const session = await auth()

    const request = await prisma.travelRequest.findUnique({
        where: { id },                 // ✅ now id is a real string, not undefined
        include: {
            requester: { select: { name: true, email: true } },
            approver: { select: { name: true } },
            auditLogs: {
                orderBy: { createdAt: "asc" },
                include: { user: { select: { name: true } } },
            },
        },
    })

    // If not found or doesn't belong to this user (and they're not admin/manager)
    if (!request) notFound()

    const canCancel =
        request.requesterId === session!.user.id &&
        request.status === "PENDING"

    return (
        <div className="max-w-2xl">
            {/* Back link */}
            <Link
                href="/dashboard"
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 w-fit"
            >
                <ArrowLeft className="h-4 w-4" /> Back to dashboard
            </Link>

            {/* Header */}
            <div className="flex items-start justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold">{request.destination}</h1>
                    <p className="text-muted-foreground text-sm mt-1">
                        Submitted {format(new Date(request.createdAt), "dd MMM yyyy")} by{" "}
                        {request.requester.name}
                    </p>
                </div>
                <StatusBadge status={request.status} />
            </div>

            {/* Details card */}
            <Card className="mb-6">
                <CardHeader>
                    <CardTitle className="text-base">Request details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">

                    <div className="flex gap-3">
                        <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-xs text-muted-foreground">Destination</p>
                            <p className="font-medium">{request.destination}</p>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <Calendar className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-xs text-muted-foreground">Travel dates</p>
                            <p className="font-medium">
                                {format(new Date(request.startDate), "dd MMM yyyy")} –{" "}
                                {format(new Date(request.endDate), "dd MMM yyyy")}
                            </p>
                        </div>
                    </div>

                    {request.estimatedCost && (
                        <div className="flex gap-3">
                            <DollarSign className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                            <div>
                                <p className="text-xs text-muted-foreground">Estimated cost</p>
                                <p className="font-medium">₦{request.estimatedCost.toLocaleString()}</p>
                            </div>
                        </div>
                    )}

                    <div className="flex gap-3">
                        <FileText className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="text-xs text-muted-foreground">Purpose</p>
                            <p className="text-sm leading-relaxed">{request.purpose}</p>
                        </div>
                    </div>

                    {/* Manager's comment if rejected/approved with a note */}
                    {request.comments && (
                        <div className="bg-muted rounded-lg p-3 text-sm">
                            <p className="text-xs text-muted-foreground mb-1">
                                Manager note ({request.approver?.name}):
                            </p>
                            <p>{request.comments}</p>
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
                        {request.auditLogs.map((log) => (
                            <li key={log.id} className="ml-4 pb-1">
                                <div className="absolute w-2.5 h-2.5 bg-primary rounded-full -left-[5px] border-2 border-background" />
                                <p className="font-medium text-sm">{log.action}</p>
                                {log.description && (
                                    <p className="text-sm text-muted-foreground">{log.description}</p>
                                )}
                                <p className="text-xs text-muted-foreground mt-0.5">
                                    {log.user.name} · {format(new Date(log.createdAt), "dd MMM yyyy, HH:mm")}
                                </p>
                            </li>
                        ))}
                    </ol>
                </CardContent>
            </Card>

            {/* Show approval panel to managers only — on PENDING requests */}
            {["MANAGER", "ADMIN"].includes(session!.user.role) &&
                request.status === "PENDING" && (
                    <ApprovalPanel requestId={request.id} />
                )}
            {/* Cancel button — only shown for PENDING requests by the owner */}
            {canCancel && (
                <form action={cancelTravelRequest.bind(null, request.id)}>
                    <Button variant="destructive" type="submit">
                        Cancel Request
                    </Button>
                </form>
            )}
        </div>
    )
}