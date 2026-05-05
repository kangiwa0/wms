// components/admin/approval-panel.tsx
"use client"

import { useState } from "react"
import { decideTravelRequest } from "@/app/actions/approvals"
import { toast }    from "sonner"                   // ← add
import { Button }   from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label }    from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"

export function ApprovalPanel({ requestId }: { requestId: string }) {
  const [isPending, setIsPending] = useState(false)
  const [decision, setDecision]   = useState<"APPROVED" | "REJECTED" | null>(null)

  async function handleDecision(formData: FormData) {
    setIsPending(true)
    try {
      await decideTravelRequest(formData)
      toast.success(
        decision === "APPROVED"
          ? "Request approved — employee has been notified"
          : "Request rejected — employee has been notified"
      )
    } catch {
      toast.error("Something went wrong. Please try again.")
      setIsPending(false)
    }
  }

  return (
    <Card className="border-orange-200 bg-orange-50/50">
      <CardHeader className="pb-3">
        <CardTitle className="text-base text-orange-900">
          Manager Decision Required
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form action={handleDecision} className="space-y-4">
          <input type="hidden" name="requestId" value={requestId} />
          <input type="hidden" name="decision"  value={decision ?? ""} />

          <div className="space-y-1.5">
            <Label htmlFor="comments">
              Comment{" "}
              <span className="text-muted-foreground text-xs">
                (optional — sent to employee)
              </span>
            </Label>
            <Textarea
              id="comments"
              name="comments"
              placeholder="Add a note explaining your decision..."
              rows={3}
            />
          </div>

          <div className="flex gap-3">
            <Button
              type="submit"
              className="gap-2 bg-green-600 hover:bg-green-700 text-white"
              disabled={isPending}
              onClick={() => setDecision("APPROVED")}
            >
              {isPending && decision === "APPROVED"
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <CheckCircle className="h-4 w-4" />}
              Approve
            </Button>

            <Button
              type="submit"
              variant="destructive"
              className="gap-2"
              disabled={isPending}
              onClick={() => setDecision("REJECTED")}
            >
              {isPending && decision === "REJECTED"
                ? <Loader2 className="h-4 w-4 animate-spin" />
                : <XCircle className="h-4 w-4" />}
              Reject
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}