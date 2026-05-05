
// app/(dashboard)/advance/page.tsx
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { AdvanceTable } from "@/components/advance/advance-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { Plus, Wallet, Clock, Banknote } from "lucide-react"

export default async function AdvanceListPage() {
    const session = await auth()
    const role = session!.user.role
    const isElevated = ["MANAGER", "FINANCE", "ADMIN"].includes(role)

    const advances = await prisma.cashAdvance.findMany({
        where: isElevated ? {} : { requesterId: session!.user.id },
        orderBy: { createdAt: "desc" },
        include: {
            requester: { select: { name: true } }
        },
    })

    const pending = advances.filter((a) => a.status === "PENDING").length
    const approved = advances.filter((a) => a.status === "APPROVED").length
    const disbursed = advances.filter((a) => a.status === "DISBURSED").length
    const totalAmount = advances
        .filter((a) => ["APPROVED", "DISBURSED"].includes(a.status))
        .reduce((sum, a) => sum + a.amount, 0)

    return (
        <div>
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-2xl font-semibold">Cash Advances</h1>
                    <p className="text-muted-foreground mt-1">
                        {isElevated
                            ? "All team cash advance requests"
                            : "Your cash advance requests"}
                    </p>
                </div>
                {!isElevated && (
                    <Button asChild className="gap-2">
                        <Link href="/advance/new">
                            <Plus className="h-4 w-4" />
                            New Advance
                        </Link>
                    </Button>
                )}
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-4 gap-4 mb-8">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Clock className="h-4 w-4" /> Pending
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-semibold text-amber-600">{pending}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Wallet className="h-4 w-4" /> Approved
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-semibold text-green-600">{approved}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Banknote className="h-4 w-4" /> Disbursed
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-3xl font-semibold text-blue-600">{disbursed}</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                            <Banknote className="h-4 w-4" /> Total approved (₦)
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-2xl font-semibold">
                            ₦{totalAmount.toLocaleString()}
                        </p>
                    </CardContent>
                </Card>
            </div>

            <AdvanceTable advances={advances} />
        </div>
    )
}