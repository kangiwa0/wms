// app/login/page.tsx
"use client"

import { useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, Loader2, Eye, EyeOff } from "lucide-react"

export default function LoginPage() {
    const router = useRouter()

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState("")
    const [isPending, setIsPending] = useState(false)

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setError("")
        setIsPending(true)

        const result = await signIn("credentials", {
            email,
            password,
            redirect: false, // handle redirect ourselves so we can show errors
        })

        if (result?.error) {
            setError("Invalid email or password. Please try again.")
            setIsPending(false)
            return
        }

        // Login success — go to dashboard
        router.push("/dashboard")
        router.refresh()
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
            <div className="w-full max-w-sm">

                {/* Brand */}
                <div className="flex items-center justify-center gap-2 mb-8">
                    <Building2 className="h-7 w-7 text-primary" />
                    <span className="text-xl font-semibold">Wms</span>
                </div>

                <Card>
                    <CardHeader className="text-center">
                        <CardTitle className="text-2xl">Welcome back</CardTitle>
                        <CardDescription>
                            Sign in to manage your travel and advance requests
                        </CardDescription>
                    </CardHeader>

                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">

                            {/* Error message */}
                            {error && (
                                <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm px-3 py-2 rounded-lg">
                                    {error}
                                </div>
                            )}

                            {/* Email */}
                            <div className="space-y-1.5">
                                <Label htmlFor="email">Email address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="you@company.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    autoComplete="email"
                                    autoFocus
                                />
                            </div>

                            {/* Password */}
                            <div className="space-y-1.5">
                                <Label htmlFor="password">Password</Label>
                                <div className="relative">
                                    <Input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        autoComplete="current-password"
                                        className="pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                                        tabIndex={-1}
                                    >
                                        {showPassword
                                            ? <EyeOff className="h-4 w-4" />
                                            : <Eye className="h-4 w-4" />
                                        }
                                    </button>
                                </div>
                            </div>

                            {/* Submit */}
                            <Button
                                type="submit"
                                className="w-full gap-2"
                                disabled={isPending}
                            >
                                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                                {isPending ? "Signing in..." : "Sign in"}
                            </Button>

                        </form>

                        {/* Test account hints */}
                        <div className="mt-6 border-t pt-4">
                            <p className="text-xs text-muted-foreground text-center mb-3">
                                Test accounts (password: <span className="font-mono">password123</span>)
                            </p>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { label: "Employee", email: "alice@company.com" },
                                    { label: "Manager", email: "bob@company.com" },
                                    { label: "Finance", email: "carol@company.com" },
                                    { label: "Admin", email: "dave@company.com" },
                                ].map((account) => (
                                    <button
                                        key={account.email}
                                        type="button"
                                        onClick={() => {
                                            setEmail(account.email)
                                            setPassword("password123")
                                        }}
                                        className="text-xs border rounded-md px-2 py-1.5 text-left hover:bg-muted transition-colors"
                                    >
                                        <span className="font-medium block">{account.label}</span>
                                        <span className="text-muted-foreground">{account.email}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                    </CardContent>
                </Card>

            </div>
        </div>
    )
}