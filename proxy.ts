// proxy.ts
import { auth } from "@/auth"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export async function proxy(req: NextRequest) {
    const session = await auth()
    const { pathname } = req.nextUrl
    const isLoggedIn = !!session

    // ── Not logged in → send to login ──────────────────────────────
    const protectedRoutes = ["/dashboard", "/travel", "/advance", "/admin"]
    const isProtected = protectedRoutes.some((r) => pathname.startsWith(r))

    if (isProtected && !isLoggedIn) {
        return NextResponse.redirect(new URL("/login", req.nextUrl))
    }

    // ── Role-based route protection ────────────────────────────────
    const role = (session?.user as any)?.role

    // /admin/disbursement → FINANCE, ADMIN only
    if (
        pathname.startsWith("/admin/disbursement") &&
        !["FINANCE", "ADMIN"].includes(role ?? "")
    ) {
        return NextResponse.redirect(new URL("/dashboard", req.nextUrl))
    }

    // /admin/retirements → FINANCE, ADMIN only
    if (
        pathname.startsWith("/admin/retirements") &&
        !["FINANCE", "ADMIN"].includes(role ?? "")
    ) {
        return NextResponse.redirect(new URL("/dashboard", req.nextUrl))
    }

    // /admin routes → MANAGER, FINANCE, ADMIN only
    if (pathname.startsWith("/admin") && !["MANAGER", "FINANCE", "ADMIN"].includes(role ?? "")) {
        return NextResponse.redirect(new URL("/dashboard", req.nextUrl))
    }

    // Already logged in → redirect away from login page
    if (pathname === "/login" && isLoggedIn) {
        return NextResponse.redirect(new URL("/dashboard", req.nextUrl))
    }

    return NextResponse.next()
}

export const config = {
    matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}