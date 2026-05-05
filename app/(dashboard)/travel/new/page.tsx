// FORM COMPONENTS: 

// app/(dashboard)/travel/new/page.tsx
import { TravelRequestForm } from "@/components/travel/request-form"

export default function NewTravelRequestPage() {
    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-semibold">Submit Travel Request</h1>
                <p className="text-muted-foreground mt-1">
                    Requests are reviewed by your manager within 2 business days.
                </p>
            </div>
            <TravelRequestForm />
        </div>
    )
}