// app/(dashboard)/layout.tsx
import { auth } from "@/auth"
import { redirect } from "next/navigation"

import { DashboardLayout as WMSDashboardLayout } from "@/components/wms/dashboard-layout"

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    // Fetch session on the server — no loading flicker
    const session = await auth()

    // Double-check auth (middleware handles most cases, this is a safety net)
    if (!session?.user) {
        redirect("/login")
    }
    
    const user = {
        name: session.user.name ?? "",
        email: session.user.email ?? "",
        role: session.user.role as 'EMPLOYEE' | 'MANAGER' | 'FINANCE' | 'ADMIN',
    }

    return (
        <WMSDashboardLayout user={user}>
            {children}
        </WMSDashboardLayout>
    )
}