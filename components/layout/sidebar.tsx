
// components/layout/sidebar.tsx
"use client"



import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { cn } from "@/lib/utils"
import {
  LayoutDashboard, Plane, Wallet, ClipboardCheck,
  LogOut, Building2, Banknote, Receipt, BarChart2, Settings
} from "lucide-react"
import { Button } from "@/components/ui/button"


// Define nav items with role-based visibility
const navItems = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["EMPLOYEE", "MANAGER", "FINANCE", "ADMIN"],
  },
  {
    label: "Travel Requests",
    href: "/travel/new",
    icon: Plane,
    roles: ["EMPLOYEE", "MANAGER", "FINANCE", "ADMIN"],
  },
  {
    label: "Cash Advance",
    href: "/advance",           // ← points to list, not /new
    icon: Wallet,
    roles: ["EMPLOYEE", "MANAGER", "FINANCE", "ADMIN"],
  },
  {
    label: "Approvals",
    href: "/admin/approvals",
    icon: ClipboardCheck,
    roles: ["MANAGER", "ADMIN"],
  },
  {
    label: "Disbursement",      // ← new Finance nav item
    href: "/admin/disbursement",
    icon: Banknote,             // ← add Banknote to your lucide imports
    roles: ["FINANCE", "ADMIN"],
  },
  {
    label: "Retirements",
    href: "/admin/retirements",
    icon: Receipt,               // ← add Receipt to lucide imports
    roles: ["FINANCE", "ADMIN"],
  },
  {
    label: "Analytics",
    href: "/admin/analytics",
    icon: BarChart2,                // add BarChart2 to lucide imports
    roles: ["MANAGER", "ADMIN"],
  },
  {
    label: "Settings",
    href: "/settings",
    icon: Settings,
    roles: ["EMPLOYEE", "MANAGER", "FINANCE", "ADMIN"],
  },
]

interface SidebarProps {
  userRole: string
  userName: string
  userEmail: string
}

export function Sidebar({ userRole, userName, userEmail }: SidebarProps) {
  const pathname = usePathname()

  // Filter nav items based on the logged-in user's role
  const visibleItems = navItems.filter((item) =>
    item.roles.includes(userRole)
  )

  return (
    <aside className="flex h-screen w-64 flex-col border-r border-border bg-background px-4 py-6">

      {/* Logo / Brand */}
      <div className="flex items-center gap-2 px-2 mb-8">
        <Building2 className="h-6 w-6 text-primary" />
        <span className="font-semibold text-lg">Wms</span>
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-1 flex-1">
        {visibleItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href ||
            pathname.startsWith(item.href.split("/new")[0] + "/")

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                // base styles
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                // active state
                isActive
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User info + logout at the bottom */}
      <div className="border-t pt-4 mt-4">
        <div className="px-2 mb-3">
          <p className="text-sm font-medium truncate">{userName}</p>
          <p className="text-xs text-muted-foreground truncate">{userEmail}</p>
          <span className="mt-1 inline-block text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full">
            {userRole}
          </span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-muted-foreground"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </aside>
  )
}