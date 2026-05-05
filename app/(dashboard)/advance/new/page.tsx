
// app/(dashboard)/advance/new/page.tsx
import { AdvanceForm } from "@/components/advance/advance-form"

export default function NewAdvancePage() {
    return (
        <div>
            <div className="mb-6">
                <h1 className="text-2xl font-semibold">Request Cash Advance</h1>
                <p className="text-muted-foreground mt-1">
                    Advances are reviewed by your manager before funds are released by Finance.
                </p>
            </div>
            <AdvanceForm />
        </div>
    )
}