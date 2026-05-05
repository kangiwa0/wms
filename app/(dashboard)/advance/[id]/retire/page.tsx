
// app/(dashboard)/advance/[id]/retire/page.tsx
import { auth } from "@/auth"
import { prisma } from "@/lib/prisma"
import { notFound, redirect } from "next/navigation"
import { RetirementForm } from "@/components/retirement/retirement-form"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Wallet } from "lucide-react"
import Link from "next/link"

export default async function RetirePage({
    params,
}: {
    params: Promise<{ id: string }>
}) {
    const { id } = await params
    const session = await auth()

    const advance = await prisma.cashAdvance.findUnique({
        where: { id },
    })

    if (!advance) notFound()

    // Only the owner can retire their advance
    if (advance.requesterId !== session!.user.id) {
        redirect(`/advance/${id}`)
    }

    // Can only retire DISBURSED advances
    if (advance.status !== "DISBURSED") {
        redirect(`/advance/${id}`)
    }

    return (
        <div className="max-w-2xl">
            <Link
                href={`/advance/${id}`}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6 w-fit"
            >
                <ArrowLeft className="h-4 w-4" /> Back to advance
            </Link>

            <div className="mb-6">
                <h1 className="text-2xl font-semibold">Retire Cash Advance</h1>
                <p className="text-muted-foreground mt-1">
                    Submit your receipts and confirm the amount you spent.
                </p>
            </div>

            {/* Advance summary */}
            <Card className="mb-6">
                <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                        <Wallet className="h-4 w-4" />
                        Advance summary
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs text-muted-foreground">Approved amount</p>
                            <p className="text-2xl font-bold text-green-700">
                                ₦{advance.amount.toLocaleString()}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-xs text-muted-foreground">Purpose</p>
                            <p className="text-sm max-w-[200px] text-right">{advance.purpose}</p>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Retirement form */}
            <Card>
                <CardHeader>
                    <CardTitle className="text-base">Retirement details</CardTitle>
                </CardHeader>
                <CardContent>
                    <RetirementForm
                        advanceId={advance.id}
                        approvedAmount={advance.amount}
                    />
                </CardContent>
            </Card>
        </div>
    )
}