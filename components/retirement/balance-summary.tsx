
// components/retirement/balance-summary.tsx
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

interface BalanceSummaryProps {
    approvedAmount: number
    amountSpent: number
    balance: number
}

export function BalanceSummary({
    approvedAmount,
    amountSpent,
    balance,
}: BalanceSummaryProps) {
    const isSurplus = balance > 0
    const isBreakeven = balance === 0
    const isDeficit = balance < 0

    return (
        <div className="rounded-lg border overflow-hidden">

            {/* Header row */}
            <div className="grid grid-cols-3 divide-x bg-muted/30">
                <div className="px-4 py-3 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Approved amount</p>
                    <p className="font-semibold text-lg">
                        ₦{approvedAmount.toLocaleString()}
                    </p>
                </div>
                <div className="px-4 py-3 text-center">
                    <p className="text-xs text-muted-foreground mb-1">Amount spent</p>
                    <p className="font-semibold text-lg">
                        ₦{amountSpent.toLocaleString()}
                    </p>
                </div>
                <div className={`px-4 py-3 text-center ${isSurplus ? "bg-green-50" :
                        isDeficit ? "bg-red-50" :
                            "bg-muted/30"
                    }`}>
                    <p className="text-xs text-muted-foreground mb-1">Balance</p>
                    <p className={`font-bold text-lg flex items-center justify-center gap-1 ${isSurplus ? "text-green-700" :
                            isDeficit ? "text-red-700" :
                                "text-muted-foreground"
                        }`}>
                        {isSurplus && <TrendingUp className="h-4 w-4" />}
                        {isDeficit && <TrendingDown className="h-4 w-4" />}
                        {isBreakeven && <Minus className="h-4 w-4" />}
                        {balance >= 0 ? "+" : ""}₦{Math.abs(balance).toLocaleString()}
                    </p>
                </div>
            </div>

            {/* Outcome explanation */}
            <div className={`px-4 py-2 text-sm font-medium ${isSurplus ? "bg-green-100 text-green-800" :
                    isDeficit ? "bg-red-100   text-red-800" :
                        "bg-muted/50 text-muted-foreground"
                }`}>
                {isSurplus && (
                    `✅ Surplus of ₦${balance.toLocaleString()} — employee must refund this amount`
                )}
                {isDeficit && (
                    `⚠️ Deficit of ₦${Math.abs(balance).toLocaleString()} — employee spent over the approved amount`
                )}
                {isBreakeven && (
                    "✓ Exact — amount spent matches approved amount"
                )}
            </div>

        </div>
    )
}