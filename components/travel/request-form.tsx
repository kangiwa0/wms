// Form COMPONENTS: the UI, calls the Server Action on submit

// components/travel/request-form.tsx
"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { createTravelRequest } from "@/app/actions/travel"
import { Button }   from "@/components/ui/button"
import { Input }    from "@/components/ui/input"
import { DatePicker } from "@/components/ui/date-picker"
import { Label }    from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Loader2, Plane, AlertCircle } from "lucide-react"

// Shape of errors returned from the Server Action
type FieldErrors = {
  destination?: string[]
  purpose?: string[]
  startDate?: string[]
  endDate?: string[]
  estimatedCost?: string[]
}

export function TravelRequestForm() {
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
      const result = await createTravelRequest(formData)

      if (result?.success === false) {
        setErrors(result.errors as FieldErrors)
        setIsPending(false)
      } else if (result?.success) {
        window.alert("Travel request submitted successfully!")
        router.push(`/travel/${result.id}`)
      }
    } catch (err) {
      console.error(err)
      setGlobalError("An unexpected error occurred while submitting. Please try again.")
      setIsPending(false)
    }
  }

  // Today's date formatted for the min attribute on date inputs
  const today = new Date().toISOString().split("T")[0]

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plane className="h-5 w-5" />
          New Travel Request
        </CardTitle>
        <CardDescription>
          Fill in the details below. Your request will go to your manager for approval.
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

          {/* Destination */}
          <div className="space-y-1.5">
            <Label htmlFor="destination">Destination *</Label>
            <Input
              id="destination"
              name="destination"
              placeholder="e.g. Lagos, Nigeria"
              aria-describedby="destination-error"
            />
            {errors.destination && (
              <p id="destination-error" className="text-sm text-destructive">
                {errors.destination[0]}
              </p>
            )}
          </div>

          {/* Purpose */}
          <div className="space-y-1.5">
            <Label htmlFor="purpose">Purpose of travel *</Label>
            <Textarea
              id="purpose"
              name="purpose"
              placeholder="Describe why you need to travel and what you'll be doing..."
              rows={3}
              aria-describedby="purpose-error"
            />
            {errors.purpose && (
              <p id="purpose-error" className="text-sm text-destructive">
                {errors.purpose[0]}
              </p>
            )}
          </div>

          {/* Date range — side by side */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="startDate">Start date *</Label>
              <DatePicker
                id="startDate"
                name="startDate"
                min={today}
                aria-describedby="startDate-error"
              />
              {errors.startDate && (
                <p id="startDate-error" className="text-sm text-destructive">
                  {errors.startDate[0]}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="endDate">End date *</Label>
              <DatePicker
                id="endDate"
                name="endDate"
                min={today}
                aria-describedby="endDate-error"
              />
              {errors.endDate && (
                <p id="endDate-error" className="text-sm text-destructive">
                  {errors.endDate[0]}
                </p>
              )}
            </div>
          </div>

          {/* Estimated cost — optional */}
          <div className="space-y-1.5">
            <Label htmlFor="estimatedCost">
              Estimated cost (₦) <span className="text-muted-foreground text-xs">optional</span>
            </Label>
            <Input
              id="estimatedCost"
              name="estimatedCost"
              type="number"
              min="0"
              step="100"
              placeholder="e.g. 150000"
              aria-describedby="estimatedCost-error"
            />
            {errors.estimatedCost && (
              <p id="estimatedCost-error" className="text-sm text-destructive">
                {errors.estimatedCost[0]}
              </p>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <Button type="submit" disabled={isPending} className="gap-2">
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {isPending ? "Submitting..." : "Submit Request"}
            </Button>
            <Button type="button" variant="outline" onClick={() => formRef.current?.reset()}>
              Clear
            </Button>
          </div>

        </form>
      </CardContent>
    </Card>
  )
}