// components/admin/disbursement-panel.tsx
"use client"

import { useState } from "react"
import { disburseAdvance } from "@/app/actions/advance"
import { toast } from "sonner"                  // ← add
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Banknote, Loader2 } from "lucide-react"

export function DisbursementPanel({
    advanceId,
    amount,
}: {
    advanceId: string
    amount: number
}) {
    const [isPending, setIsPending] = useState(false)

    async function handleDisburse(formData: FormData) {
        setIsPending(true)
        try {
            await disburseAdvance(formData)
            toast.success(`₦${amount.toLocaleString()} disbursed successfully`)
        } catch {
            toast.error("Disbursement failed. Please try again.")
            setIsPending(false)
        }
    }

    return (
        <Card className="border-blue-200 bg-blue-50/50">
            <CardHeader className="pb-3">
                <CardTitle className="text-base text-blue-900 flex items-center gap-2">
                    <Banknote className="h-5 w-5" />
                    Disburse Funds
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="bg-white rounded-lg border border-blue-200 p-3 mb-4">
                    <p className="text-xs text-muted-foreground">Amount to disburse</p>
                    <p className="text-2xl font-bold text-green-700">
                        ₦{amount.toLocaleString()}
                    </p>
                </div>

                <form action={handleDisburse} className="space-y-4">
                    <input type="hidden" name="advanceId" value={advanceId} />

                    <div className="space-y-1.5">
                        <Label htmlFor="disburse-notes">
                            Disbursement note{" "}
                            <span className="text-muted-foreground text-xs">(optional)</span>
                        </Label>
                        <Textarea
                            id="disburse-notes"
                            name="notes"
                            placeholder="e.g. Paid via bank transfer, ref #12345..."
                            rows={2}
                        />
                    </div>

                    <Button
                        type="submit"
                        className="w-full gap-2 bg-blue-600 hover:bg-blue-700 text-white"
                        disabled={isPending}
                    >
                        {isPending
                            ? <Loader2 className="h-4 w-4 animate-spin" />
                            : <Banknote className="h-4 w-4" />}
                        {isPending
                            ? "Processing..."
                            : `Confirm Disbursement of ₦${amount.toLocaleString()}`}
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}