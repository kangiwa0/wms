'use client'

import { Sidebar } from '../layout/sidebar'

interface DashboardLayoutProps {
    children: React.ReactNode
    user?: {
        name: string
        email: string
        role: 'employee' | 'manager' | 'finance' | 'EMPLOYEE' | 'MANAGER' | 'FINANCE' | 'ADMIN'
        avatar?: string
    }
}

export function DashboardLayout({ children, user }: DashboardLayoutProps) {
    const defaultUser = {
        name: 'John Doe',
        email: 'john.doe@company.com',
        role: 'EMPLOYEE',
    }
    
    const activeUser = user || defaultUser

    return (
        <div className="flex min-h-screen bg-background">
            <Sidebar 
                userName={activeUser.name}
                userEmail={activeUser.email}
                userRole={activeUser.role.toUpperCase()}
            />
            <main className="flex-1 overflow-auto">
                <div className="container mx-auto max-w-7xl p-6 lg:p-8">
                    {children}
                </div>
            </main>
        </div>
    )
}