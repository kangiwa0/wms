import { PageHeader, StatCard, StatusBadge } from '@/components/wms'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { Plane, Clock, Wallet, Banknote, Plus, ArrowRight } from 'lucide-react'
import Link from 'next/link'

// Mock data for recent requests
const recentRequests = [
    {
        id: 'TR-2024-001',
        type: 'Travel Request',
        destination: 'Lagos, Nigeria',
        dates: 'Mar 15 - Mar 18, 2024',
        amount: '₦450,000',
        status: 'pending' as const,
    },
    {
        id: 'CA-2024-012',
        type: 'Cash Advance',
        destination: 'Project Materials',
        dates: 'Mar 10, 2024',
        amount: '₦125,000',
        status: 'approved' as const,
    },
    {
        id: 'TR-2024-002',
        type: 'Travel Request',
        destination: 'Abuja, Nigeria',
        dates: 'Feb 28 - Mar 2, 2024',
        amount: '₦280,000',
        status: 'disbursed' as const,
    },
    {
        id: 'CA-2024-008',
        type: 'Cash Advance',
        destination: 'Client Meeting',
        dates: 'Feb 20, 2024',
        amount: '₦75,000',
        status: 'retired' as const,
    },
]

export default function DashboardPage() {
    const currentUser = {
        name: 'John Doe',
        email: 'john.doe@company.com',
        role: 'employee' as const,
    }

    // Get current time greeting
    const hour = new Date().getHours()
    const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

    return (
        <>
            {/* Greeting Header */}
            <div className="mb-8">
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                    {greeting}, {currentUser.name.split(' ')[0]}!
                </h1>
                <p className="mt-1 text-sm text-muted-foreground">
                    Here&apos;s an overview of your travel requests and cash advances.
                </p>
            </div>

            {/* Stats Cards */}
            <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Travel Requests"
                    value={12}
                    icon={Plane}
                    iconColor="text-primary"
                    description="This year"
                />
                <StatCard
                    title="Pending Approvals"
                    value={3}
                    icon={Clock}
                    iconColor="text-accent"
                    description="Awaiting review"
                />
                <StatCard
                    title="Cash Advances"
                    value={8}
                    icon={Wallet}
                    iconColor="text-status-disbursed"
                    description="Active advances"
                />
                <StatCard
                    title="Total Disbursed"
                    value="₦1.2M"
                    icon={Banknote}
                    iconColor="text-status-approved"
                    description="This quarter"
                />
            </div>

            {/* Quick Actions */}
            <div className="mb-8 flex flex-wrap gap-3">
                <Button asChild className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Link href="/travel/new">
                        <Plus className="mr-2 h-4 w-4" />
                        New Travel Request
                    </Link>
                </Button>
                <Button asChild variant="outline">
                    <Link href="/advance">
                        <Wallet className="mr-2 h-4 w-4" />
                        Request Cash Advance
                    </Link>
                </Button>
            </div>

            {/* Recent Requests Table */}
            <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg font-semibold">Recent Requests</CardTitle>
                    <Button variant="ghost" size="sm" asChild className="text-primary">
                        <Link href="/travel">
                            View All
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>
                    </Button>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="text-muted-foreground">Request ID</TableHead>
                                <TableHead className="text-muted-foreground">Type</TableHead>
                                <TableHead className="text-muted-foreground">Purpose/Destination</TableHead>
                                <TableHead className="text-muted-foreground">Date(s)</TableHead>
                                <TableHead className="text-muted-foreground">Amount</TableHead>
                                <TableHead className="text-muted-foreground">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {recentRequests.map((request, index) => (
                                <TableRow
                                    key={request.id}
                                    className={index % 2 === 0 ? 'bg-muted/30' : ''}
                                >
                                    <TableCell className="font-medium text-primary">
                                        <Link href={`/travel/${request.id}`} className="hover:underline">
                                            {request.id}
                                        </Link>
                                    </TableCell>
                                    <TableCell>{request.type}</TableCell>
                                    <TableCell>{request.destination}</TableCell>
                                    <TableCell className="text-muted-foreground">{request.dates}</TableCell>
                                    <TableCell className="font-medium">{request.amount}</TableCell>
                                    <TableCell>
                                        <StatusBadge status={request.status} />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </>
    )
}
