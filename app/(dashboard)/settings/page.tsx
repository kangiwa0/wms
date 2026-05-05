
'use client'

import { PageHeader } from '@/components/wms'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Bell, Lock, User, Building2, Camera } from 'lucide-react'

export default function SettingsPage() {
    return (
        <>
            <PageHeader
                title="Settings"
                description="Manage your account and preferences"
            />

            <Tabs defaultValue="profile" className="mt-6">
                <TabsList className="grid w-full grid-cols-4 lg:w-[400px]">
                    <TabsTrigger value="profile">
                        <User className="mr-2 h-4 w-4" />
                        Profile
                    </TabsTrigger>
                    <TabsTrigger value="security">
                        <Lock className="mr-2 h-4 w-4" />
                        Security
                    </TabsTrigger>
                    <TabsTrigger value="notifications">
                        <Bell className="mr-2 h-4 w-4" />
                        Alerts
                    </TabsTrigger>
                    <TabsTrigger value="company">
                        <Building2 className="mr-2 h-4 w-4" />
                        Company
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="profile" className="mt-6 space-y-6">
                    {/* Profile Photo */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Profile Photo</CardTitle>
                            <CardDescription>Update your profile picture</CardDescription>
                        </CardHeader>
                        <CardContent className="flex items-center gap-6">
                            <Avatar className="h-24 w-24">
                                <AvatarImage src="" />
                                <AvatarFallback className="bg-primary text-primary-foreground text-2xl">
                                    JD
                                </AvatarFallback>
                            </Avatar>
                            <div className="space-y-2">
                                <Button variant="outline">
                                    <Camera className="mr-2 h-4 w-4" />
                                    Change Photo
                                </Button>
                                <p className="text-sm text-muted-foreground">
                                    JPG, GIF or PNG. Max size 2MB.
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Personal Information */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Personal Information</CardTitle>
                            <CardDescription>Update your personal details</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="firstName">First Name</Label>
                                    <Input id="firstName" defaultValue="John" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="lastName">Last Name</Label>
                                    <Input id="lastName" defaultValue="Doe" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address</Label>
                                <Input id="email" type="email" defaultValue="john.doe@company.com" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input id="phone" type="tel" defaultValue="+234 801 234 5678" />
                            </div>
                            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                                Save Changes
                            </Button>
                        </CardContent>
                    </Card>

                    {/* Bank Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Bank Details</CardTitle>
                            <CardDescription>Your bank account for disbursements</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="bankName">Bank Name</Label>
                                <Input id="bankName" defaultValue="First Bank" />
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label htmlFor="accountNumber">Account Number</Label>
                                    <Input id="accountNumber" defaultValue="3012345678" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="accountName">Account Name</Label>
                                    <Input id="accountName" defaultValue="John Doe" disabled />
                                </div>
                            </div>
                            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                                Update Bank Details
                            </Button>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="security" className="mt-6 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Change Password</CardTitle>
                            <CardDescription>Update your password regularly for security</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="currentPassword">Current Password</Label>
                                <Input id="currentPassword" type="password" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="newPassword">New Password</Label>
                                <Input id="newPassword" type="password" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                                <Input id="confirmPassword" type="password" />
                            </div>
                            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                                Update Password
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Two-Factor Authentication</CardTitle>
                            <CardDescription>Add an extra layer of security to your account</CardDescription>
                        </CardHeader>
                        <CardContent className="flex items-center justify-between">
                            <div className="space-y-1">
                                <p className="font-medium">Enable 2FA</p>
                                <p className="text-sm text-muted-foreground">
                                    Require a verification code in addition to your password
                                </p>
                            </div>
                            <Switch />
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="notifications" className="mt-6 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Email Notifications</CardTitle>
                            <CardDescription>Choose what emails you want to receive</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <p className="font-medium">Request Updates</p>
                                    <p className="text-sm text-muted-foreground">
                                        Get notified when your requests are approved or rejected
                                    </p>
                                </div>
                                <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <p className="font-medium">Disbursement Alerts</p>
                                    <p className="text-sm text-muted-foreground">
                                        Receive alerts when funds are disbursed to your account
                                    </p>
                                </div>
                                <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <p className="font-medium">Retirement Reminders</p>
                                    <p className="text-sm text-muted-foreground">
                                        Get reminded about pending cash advance retirements
                                    </p>
                                </div>
                                <Switch defaultChecked />
                            </div>
                            <div className="flex items-center justify-between">
                                <div className="space-y-1">
                                    <p className="font-medium">Weekly Summary</p>
                                    <p className="text-sm text-muted-foreground">
                                        Receive a weekly summary of your requests and activities
                                    </p>
                                </div>
                                <Switch />
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="company" className="mt-6 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Company Information</CardTitle>
                            <CardDescription>Your employment details</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label>Employee ID</Label>
                                    <Input value="EMP-2024-001" disabled />
                                </div>
                                <div className="space-y-2">
                                    <Label>Department</Label>
                                    <Input value="Engineering" disabled />
                                </div>
                            </div>
                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label>Job Title</Label>
                                    <Input value="Senior Software Engineer" disabled />
                                </div>
                                <div className="space-y-2">
                                    <Label>Manager</Label>
                                    <Input value="Jane Smith" disabled />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label>Role</Label>
                                <div className="flex items-center gap-2">
                                    <Badge className="bg-primary text-primary-foreground">Employee</Badge>
                                    <span className="text-sm text-muted-foreground">
                                        Contact HR to update your role or department
                                    </span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </>
    )
}
