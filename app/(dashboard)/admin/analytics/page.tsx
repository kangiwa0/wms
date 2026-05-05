
// app/(dashboard)/admin/analytics/page.tsx
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
    TravelStatusChart,
    AdvanceAmountChart,
    MonthlyTrendChart,
} from "@/components/admin/stats-charts"
import {
    Plane, Wallet, Users, TrendingUp, Download
} from "lucide-react"

// Helper — get last N months as labels e.g. ["Jan", "Feb", ...]
function getLastNMonths(n: number) {
    const months = []
    for (let i = n - 1; i >= 0; i--) {
        const d = new Date()
        d.setMonth(d.getMonth() - i)
        months.push({
            label: d.toLocaleString("default", { month: "short" }),
            year: d.getFullYear(),
            month: d.getMonth(),
        })
    }
    return months
}

export default async function AnalyticsPage() {
    const session = await auth()

    if (!["MANAGER", "ADMIN"].includes(session?.user?.role ?? "")) {
        redirect("/dashboard")
    }

    // ── Fetch all data in parallel ────────────────────────────────────
    const [travelRequests, cashAdvances, userCount] = await Promise.all([
        prisma.travelRequest.findMany({ select: { status: true, createdAt: true } }),
        prisma.cashAdvance.findMany({ select: { status: true, amount: true, createdAt: true } }),
        prisma.user.count(),
    ])

    // ── Travel requests by status ─────────────────────────────────────
    const travelByStatus = ["PENDING", "APPROVED", "REJECTED", "CANCELLED"].map(
        (status) => ({
            status,
            count: travelRequests.filter((r) => r.status === status).length,
        })
    ).filter((s) => s.count > 0)

    // ── Advance amounts by status ─────────────────────────────────────
    const advanceByStatus = [
        "PENDING", "APPROVED", "DISBURSED", "RETIRED", "CLOSED", "REJECTED"
    ].map((status) => ({
        status,
        total: cashAdvances
            .filter((a) => a.status === status)
            .reduce((sum, a) => sum + a.amount, 0),
    })).filter((s) => s.total > 0)

    // ── Monthly trend — last 6 months ─────────────────────────────────
    const months = getLastNMonths(6)
    const monthlyData = months.map(({ label, year, month }) => ({
        month: label,
        travel: travelRequests.filter((r) => {
            const d = new Date(r.createdAt)
            return d.getFullYear() === year && d.getMonth() === month
        }).length,
        advance: cashAdvances.filter((a) => {
            const d = new Date(a.createdAt)
            return d.getFullYear() === year && d.getMonth() === month
        }).length,
    }))

    // ── Summary stats ─────────────────────────────────────────────────
    const totalDisbursed = cashAdvances
        .filter((a) => ["DISBURSED", "RETIRED", "CLOSED"].includes(a.status))
        .reduce((sum, a) => sum + a.amount, 0)

    const pendingApprovals = travelRequests.filter(
        (r) => r.status === "PENDING"
    ).length + cashAdvances.filter((a) => a.status === "PENDING").length

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold">Analytics</h1>
                    <p className="text-muted-foreground mt-1">
                        System-wide overview of all requests and advances.
                    </p>
                </div>

                {/* Export buttons */}
                <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm" className="gap-2">
                        <a href="/api/export/travel" download>
                            <Download className="h-4 w-4" />
                            Export Travel CSV
                        </a>
                    </Button>
                    <Button asChild variant="outline" size="sm" className="gap-2">
                        <a href="/api/export/advance" download>
                            <Download className="h-4 w-4" />
                            Export Advance CSV
                        </a>
                    </Button>
                </div>
            </div>

            {/* Summary stat cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Plane className="h-4 w-4" /> Travel requests
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{travelRequests.length}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Wallet className="h-4 w-4" /> Cash advances
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{cashAdvances.length}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" /> Total disbursed
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-bold text-blue-600">
                            ₦{totalDisbursed.toLocaleString()}
                        </p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Users className="h-4 w-4" /> Total users
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-bold">{userCount}</p>
                        {pendingApprovals > 0 && (
                            <p className="text-xs text-amber-600 mt-1">
                                {pendingApprovals} pending approvals
                            </p>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* Charts row 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Travel requests by status</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {travelByStatus.length > 0
                            ? <TravelStatusChart data={travelByStatus} />
                            : <p className="text-sm text-muted-foreground text-center py-12">No data yet</p>
                        }
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="text-base">Advance amounts by status (₦)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        {advanceByStatus.length > 0
                            ? <AdvanceAmountChart data={advanceByStatus} />
                            : <p className="text-sm text-muted-foreground text-center py-12">No data yet</p>
                        }
                    </CardContent>
                </Card>
            </div>

            {/* Monthly trend chart */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Monthly request trend (last 6 months)</CardTitle>
                </CardHeader>
                <CardContent>
                    <MonthlyTrendChart data={monthlyData} />
                </CardContent>
            </Card>
        </div>
    )
}