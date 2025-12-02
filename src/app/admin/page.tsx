
'use client';

import * as React from 'react';
import {
  Users,
  BarChart3,
  FileText,
  Banknote,
  MoreHorizontal,
  CheckCircle,
  XCircle,
  Clock,
  ArrowUp,
  ArrowDown,
  Loader2,
  Eye,
  Search,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { mockUsers, mockTransactions, getImage } from '@/lib/data';
import type { User, Transaction } from '@/lib/data';
import { formatNumber, cn } from '@/lib/utils';
import { format, subDays } from 'date-fns';
import { UserAvatar } from '@/components/user-avatar';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

// Mock data specific to the admin dashboard
const kpiData = {
  dailyActiveUsers: { value: 12530, change: 5.2 },
  newUsers: { value: 430, change: 12 },
  totalPosts: { value: 890, change: -2.1 },
  totalRevenue: { value: 1250, change: 8 },
};

const userGrowthData = Array.from({ length: 30 }, (_, i) => ({
  date: format(subDays(new Date(), 29 - i), 'MMM d'),
  users: 10000 + i * 150 + Math.random() * 500,
}));

type MockPurchaseRequest = {
  id: string;
  user: User;
  transaction: Transaction;
  screenshot: string;
};

type MockPayoutRequest = {
    id: string;
    user: User;
    amount: number;
    currency: 'USD' | 'LD';
    platformCurrency: 'gold' | 'diamond';
    provider: 'orange' | 'mtn';
    accountName: string;
    accountNumber: string;
    timestamp: Date;
}

const mockPurchaseRequests: MockPurchaseRequest[] = [
  { id: 'pur-1', user: mockUsers[1], transaction: mockTransactions[3], screenshot: getImage('post1').imageUrl },
  { id: 'pur-2', user: mockUsers[2], transaction: { ...mockTransactions[3], id: 'txn-5' }, screenshot: getImage('post2').imageUrl },
];

const mockPayoutRequests: MockPayoutRequest[] = [
    { id: 'pay-1', user: mockUsers[0], amount: 50, currency: 'USD', platformCurrency: 'diamond', provider: 'orange', accountName: 'Alex Doe', accountNumber: '0770123456', timestamp: subDays(new Date(), 1) },
    { id: 'pay-2', user: mockUsers[2], amount: 19000, currency: 'LD', platformCurrency: 'gold', provider: 'mtn', accountName: 'Chris Lee', accountNumber: '0880123456', timestamp: subDays(new Date(), 2) },
]

export default function AdminDashboardPage() {
  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="bg-background border-b p-4">
        <h1 className="text-2xl font-bold">Platform Analyst Dashboard</h1>
      </header>
      <main className="p-4 sm:p-6 space-y-6">
        <Tabs defaultValue="overview">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="monetization">Monetization</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-6 space-y-6">
            <KpiGrid />
            <UserGrowthChart />
          </TabsContent>
          <TabsContent value="monetization" className="mt-6 space-y-6">
            <PendingPurchasesCard />
            <PendingPayoutsCard />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

function KpiCard({ title, value, change, icon: Icon }: { title: string, value: string, change: number, icon: React.ElementType }) {
    const isPositive = change >= 0;
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className={cn("text-xs text-muted-foreground", isPositive ? "text-green-600" : "text-red-600")}>
                    {isPositive ? '+' : ''}{change}% from last month
                </p>
            </CardContent>
        </Card>
    )
}

function KpiGrid() {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <KpiCard title="Daily Active Users" value={formatNumber(kpiData.dailyActiveUsers.value)} change={kpiData.dailyActiveUsers.change} icon={Users} />
            <KpiCard title="New Users (30d)" value={formatNumber(kpiData.newUsers.value)} change={kpiData.newUsers.change} icon={Users} />
            <KpiCard title="Posts Today" value={formatNumber(kpiData.totalPosts.value)} change={kpiData.totalPosts.change} icon={FileText} />
            <KpiCard title="Revenue (30d)" value={`$${formatNumber(kpiData.totalRevenue.value)}`} change={kpiData.totalRevenue.change} icon={Banknote} />
        </div>
    )
}

function UserGrowthChart() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>User Growth</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={userGrowthData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" fontSize={10} tickLine={false} axisLine={false}/>
                        <YAxis fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => formatNumber(value as number)} />
                        <Tooltip
                            contentStyle={{
                                background: 'hsl(var(--background))',
                                border: '1px solid hsl(var(--border))',
                                borderRadius: 'var(--radius)',
                            }}
                        />
                        <Line type="monotone" dataKey="users" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}

function PendingPurchasesCard() {
    const [requests, setRequests] = React.useState(mockPurchaseRequests);
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = React.useState('');

    const handleAction = (requestId: string, action: 'approve' | 'reject') => {
        setRequests(prev => prev.filter(r => r.id !== requestId));
        const request = requests.find(r => r.id === requestId);
        toast({
            title: `Purchase ${action === 'approve' ? 'Approved' : 'Rejected'}`,
            description: `Request from @${request?.user.username} has been processed.`,
        });
    }

    const filteredRequests = requests.filter(req => 
        req.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Pending Currency Purchases ({filteredRequests.length})</CardTitle>
            </CardHeader>
            <CardContent>
                 <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search by user..." 
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Package</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Payment Method</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredRequests.map(req => (
                            <TableRow key={req.id}>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <UserAvatar user={req.user} className="h-8 w-8" />
                                        <div>
                                            <p className="font-medium">{req.user.name}</p>
                                            <p className="text-xs text-muted-foreground">@{req.user.username}</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>{req.transaction.package} {req.transaction.currency}</TableCell>
                                <TableCell>{req.transaction.price}</TableCell>
                                <TableCell>
                                    <ScreenshotDialog screenshotUrl={req.screenshot} transactionCode={req.transaction.transactionCode}>
                                        <Button variant="outline" size="sm" className="gap-2">
                                            <Eye className="h-4 w-4"/> View Proof
                                        </Button>
                                    </ScreenshotDialog>
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm" className="text-green-600" onClick={() => handleAction(req.id, 'approve')}>Approve</Button>
                                    <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleAction(req.id, 'reject')}>Reject</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                         {filteredRequests.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center h-24">No pending purchases.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

function PendingPayoutsCard() {
    const [requests, setRequests] = React.useState(mockPayoutRequests);
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = React.useState('');

    const handleAction = (requestId: string, action: 'approve' | 'reject') => {
        setRequests(prev => prev.filter(r => r.id !== requestId));
        const request = requests.find(r => r.id === requestId);
        toast({
            title: `Payout ${action === 'approve' ? 'Approved' : 'Rejected'}`,
            description: `Payout for @${request?.user.username} has been processed.`,
        });
    }

    const filteredRequests = requests.filter(req => 
        req.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.accountNumber.includes(searchTerm)
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Pending Payouts ({filteredRequests.length})</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search by user or account number..." 
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Payout Method</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredRequests.map(req => (
                             <TableRow key={req.id}>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <UserAvatar user={req.user} className="h-8 w-8" />
                                        <div>
                                            <p className="font-medium">{req.user.name}</p>
                                            <p className="text-xs text-muted-foreground">@{req.user.username}</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <p className="font-medium">{req.currency === 'USD' ? '$' : ''}{formatNumber(req.amount)} {req.currency}</p>
                                    <p className="text-xs text-muted-foreground">from {req.platformCurrency}</p>
                                </TableCell>
                                <TableCell>
                                    <p className="font-medium capitalize">{req.provider} Money</p>
                                    <p className="text-xs text-muted-foreground">{req.accountName} - {req.accountNumber}</p>
                                </TableCell>
                                <TableCell>{format(req.timestamp, 'MMM d, yyyy')}</TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm" className="text-green-600" onClick={() => handleAction(req.id, 'approve')}>Approve</Button>
                                    <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleAction(req.id, 'reject')}>Reject</Button>
                                </TableCell>
                            </TableRow>
                        ))}
                        {filteredRequests.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center h-24">No pending payouts.</TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}

function ScreenshotDialog({ children, screenshotUrl, transactionCode }: { children: React.ReactNode, screenshotUrl: string, transactionCode: string }) {
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Payment Screenshot</DialogTitle>
                     <p className="text-sm text-muted-foreground">
                        Transaction Code to verify: <Badge variant="secondary">{transactionCode}</Badge>
                     </p>
                </DialogHeader>
                <div className="mt-4 rounded-lg overflow-hidden border">
                    <Image src={screenshotUrl} alt="Payment Screenshot" width={600} height={800} className="w-full h-auto" />
                </div>
            </DialogContent>
        </Dialog>
    )
}
