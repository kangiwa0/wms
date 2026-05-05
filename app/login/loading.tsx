// app/login/loading.tsx
import { Loader2 } from "lucide-react"

export default function LoginLoading() {
    return (
        <div className="min-h-screen flex items-center justify-center">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
    )
}