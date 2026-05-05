
// components/advance/advance-form.tsx
"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { createCashAdvance } from "@/app/actions/advance"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { DatePicker } from "@/components/ui/date-picker"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
    Card, CardContent, CardDescription,
    CardHeader, CardTitle,
} from "@/components/ui/card"
import { Loader2, Wallet, AlertCircle } from "lucide-react"

type FieldErrors = {
    amount?: string[]
    purpose?: string[]
    expectedDate?: string[]
}

export function AdvanceForm() {
    const [errors, setErrors] = useState<FieldErrors>({})
    const [globalError, setGlobalError] = useState<string | null>(null)
    const [isPending, setIsPending] = useState(false)
    const formRef = useRef<HTMLFormElement>(null)
    const router = useRouter()

    async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setIsPending(true)
        setErrors({})
        setGlobalError(null)

        const formData = new FormData(e.currentTarget)

        try {
            const result = await createCashAdvance(formData)

            if (result?.success === false) {
                setErrors(result.errors as FieldErrors)
                setIsPending(false)
            } else if (result?.success) {
                window.alert("Cash advance request submitted successfully!")
                router.push(`/advance/${result.id}`)
            }
        } catch (err) {
            console.error(err)
            setGlobalError("An unexpected error occurred while submitting. Please try again.")
            setIsPending(false)
        }
    }

    const today = new Date().toISOString().split("T")[0]

    return (
        <Card className="max-w-2xl">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Wallet className="h-5 w-5" />
                    New Cash Advance Request
                </CardTitle>
                <CardDescription>
                    Request funds for an upcoming official expense. You will be required
                    to retire this advance with receipts after the expense.
                </CardDescription>
            </CardHeader>

            <CardContent>
                <form ref={formRef} onSubmit={onSubmit} className="space-y-5">
                    {globalError && (
                        <div className="bg-destructive/10 text-destructive border border-destructive/20 p-3 rounded-md flex items-center gap-2 text-sm">
                            <AlertCircle className="h-4 w-4" />
                            {globalError}
                        </div>
                    )}

                    {/* Amount */}
                    <div className="space-y-1.5">
                        <Label htmlFor="amount">Amount requested (₦) *</Label>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
                                ₦
                            </span>
                            <Input
                                id="amount"
                                name="amount"
                                type="number"
                                min="1"
                                step="any"
                                placeholder="e.g. 50000"
                                className="pl-8"
                                aria-describedby="amount-error"
                            />
                        </div>
                        {errors.amount && (
                            <p id="amount-error" className="text-sm text-destructive">
                                {errors.amount[0]}
                            </p>
                        )}
                    </div>

                    {/* Purpose */}
                    <div className="space-y-1.5">
                        <Label htmlFor="purpose">Purpose *</Label>
                        <Textarea
                            id="purpose"
                            name="purpose"
                            placeholder="Describe what the funds will be used for..."
                            rows={3}
                            aria-describedby="purpose-error"
                        />
                        {errors.purpose && (
                            <p id="purpose-error" className="text-sm text-destructive">
                                {errors.purpose[0]}
                            </p>
                        )}
                    </div>

                    {/* Expected date */}
                    <div className="space-y-1.5">
                        <Label htmlFor="expectedDate">Expected expense date *</Label>
                        <DatePicker
                            id="expectedDate"
                            name="expectedDate"
                            min={today}
                            aria-describedby="expectedDate-error"
                        />
                        {errors.expectedDate && (
                            <p id="expectedDate-error" className="text-sm text-destructive">
                                {errors.expectedDate[0]}
                            </p>
                        )}
                        <p className="text-xs text-muted-foreground">
                            When do you plan to use these funds?
                        </p>
                    </div>

                    {/* Important notice */}
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-800">
                        <strong>Note:</strong> You will be required to submit receipts and
                        retire this advance within 7 days of the expense date.
                    </div>

                    <div className="flex gap-3 pt-2">
                        <Button type="submit" disabled={isPending} className="gap-2">
                            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                            {isPending ? "Submitting..." : "Submit Request"}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => formRef.current?.reset()}
                        >
                            Clear
                        </Button>
                    </div>

                </form>
            </CardContent>
        </Card>
    )
}