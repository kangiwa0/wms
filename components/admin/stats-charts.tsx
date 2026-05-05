// components/admin/stats-charts.tsx
"use client"

import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, PieChart, Pie,
    Cell, Legend,
} from "recharts"

// ── Travel requests by status ─────────────────────────────────────
type StatusCount = { status: string; count: number }

const STATUS_COLORS: Record<string, string> = {
    PENDING: "#F59E0B",
    APPROVED: "#10B981",
    REJECTED: "#EF4444",
    CANCELLED: "#6B7280",
}

export function TravelStatusChart({ data }: { data: StatusCount[] }) {
    return (
        <ResponsiveContainer width="100%" height={260}>
            <PieChart>
                <Pie
                    data={data}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={({ name, value }) => `${name} (${value})`}
                    labelLine={false}
                >
                    {data.map((entry) => (
                        <Cell
                            key={entry.status}
                            fill={STATUS_COLORS[entry.status] ?? "#94A3B8"}
                        />
                    ))}
                </Pie>
                <Tooltip />
                <Legend />
            </PieChart>
        </ResponsiveContainer>
    )
}

// ── Cash advance amounts by status ────────────────────────────────
type AmountData = { status: string; total: number }

const ADVANCE_COLORS: Record<string, string> = {
    PENDING: "#F59E0B",
    APPROVED: "#10B981",
    DISBURSED: "#3B82F6",
    RETIRED: "#8B5CF6",
    CLOSED: "#6B7280",
    REJECTED: "#EF4444",
}

export function AdvanceAmountChart({ data }: { data: AmountData[] }) {
    return (
        <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data} margin={{ top: 8, right: 16, left: 16, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="status" tick={{ fontSize: 12 }} />
                <YAxis
                    tickFormatter={(v) => `₦${(v / 1000).toFixed(0)}k`}
                    tick={{ fontSize: 12 }}
                />
                <Tooltip
                    formatter={(val: any) => [`₦${Number(val).toLocaleString()}`, "Total"]}
                />
                <Bar dataKey="total" radius={[4, 4, 0, 0]}>
                    {data.map((entry) => (
                        <Cell
                            key={entry.status}
                            fill={ADVANCE_COLORS[entry.status] ?? "#94A3B8"}
                        />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    )
}

// ── Monthly request trend ─────────────────────────────────────────
type MonthlyData = { month: string; travel: number; advance: number }

export function MonthlyTrendChart({ data }: { data: MonthlyData[] }) {
    return (
        <ResponsiveContainer width="100%" height={260}>
            <BarChart data={data} margin={{ top: 8, right: 16, left: 8, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="travel" name="Travel" fill="#6366F1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="advance" name="Advance" fill="#F59E0B" radius={[4, 4, 0, 0]} />
            </BarChart>
        </ResponsiveContainer>
    )
}