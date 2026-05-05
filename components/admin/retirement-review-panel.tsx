
// components/admin/retirement-review-panel.tsx
"use client"

import { useState } from "react"
import { closeRetirement } from "@/app/actions/retirement"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
    Card, CardContent, CardHeader, CardTitle
} from "@/components/ui/card"
import { CheckCircle, Loader2 } from "lucide-react"

export function RetirementReviewPanel({ advanceId }: { advanceId: string }) {
    const [isPending, setIsPending] = useState(false)

    async function handleClose(formData: FormData) {
        setIsPending(true)
        await closeRetirement(formData)
    }

    return (
        <Card className="border-green-200 bg-green-50/50">
            <CardHeader className="pb-3">
                <CardTitle className="text-base text-green-900 flex items-center gap-2">
                    <CheckCircle className="h-5 w-5" />
                    Close Retirement
                </CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                    Review the receipts and balance above. Once you close this retirement
                    it will be marked as complete.
                </p>
                <form action={handleClose} className="space-y-4">
                    <input type="hidden" name="advanceId" value={advanceId} />

                    <div className="space-y-1.5">
                        <Label htmlFor="close-notes">
                            Finance note{" "}
                            <span className="text-muted-foreground text-xs">(optional)</span>
                        </Label>
                        <Textarea
                            id="close-notes"
                            name="notes"
                            placeholder="e.g. Receipts verified, surplus refunded..."
                            rows={2}
                        />
                    </div>

                    <Button
                        type="submit"
                        className="w-full gap-2 bg-green-600 hover:bg-green-700 text-white"
                        disabled={isPending}
                    >
                        {isPending
                            ? <Loader2 className="h-4 w-4 animate-spin" />
                            : <CheckCircle className="h-4 w-4" />
                        }
                        {isPending ? "Closing..." : "Mark as Closed"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    )
}