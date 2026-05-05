// lib/mail.ts
import { Resend } from "resend"
import { TravelApprovedEmail } from "@/emails/travel-approved"
import { TravelRejectedEmail } from "@/emails/travel-rejected"
import { format } from "date-fns"

const resend = new Resend(process.env.RESEND_API_KEY)
const FROM = process.env.RESEND_FROM_EMAIL ?? "onboarding@resend.dev"

export async function sendTravelApprovedEmail({
    to,
    employeeName,
    destination,
    startDate,
    endDate,
    approverName,
    comments,
}: {
    to: string
    employeeName: string
    destination: string
    startDate: Date
    endDate: Date
    approverName: string
    comments?: string
}) {
    await resend.emails.send({
        from: FROM,
        to,
        subject: `✅ Travel to ${destination} — Approved`,
        react: TravelApprovedEmail({
            employeeName,
            destination,
            startDate: format(startDate, "dd MMM yyyy"),
            endDate: format(endDate, "dd MMM yyyy"),
            approverName,
            comments,
        }),
    })
}

export async function sendTravelRejectedEmail({
    to,
    employeeName,
    destination,
    approverName,
    comments,
}: {
    to: string
    employeeName: string
    destination: string
    approverName: string
    comments?: string
}) {
    await resend.emails.send({
        from: FROM,
        to,
        subject: `❌ Travel to ${destination} — Not Approved`,
        react: TravelRejectedEmail({
            employeeName,
            destination,
            approverName,
            comments,
        }),
    })
}