// lib/auth-utils.ts
import { auth } from "@/auth"

// Call this at the top of any Server Action that needs role protection
export async function requireRole(...roles: string[]) {
    const session = await auth()

    if (!session?.user) {
        throw new Error("You must be logged in.")
    }

    if (!roles.includes(session.user.role)) {
        throw new Error(
            `Access denied. Required role: ${roles.join(" or ")}. Your role: ${session.user.role}`
        )
    }

    // Return session so the action can use it without calling auth() again
    return session
}