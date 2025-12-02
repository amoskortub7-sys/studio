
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
  Calendar as CalendarIcon,
  ChevronDown,
  AlertTriangle,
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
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
import { DateRange } from 'react-day-picker';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

// Mock data specific to the admin dashboard
const kpiData = {
  dailyActiveUsers: { value: 12530, change: 5.2 },
  newUsers: { value: 430, change: 12 },
  totalPosts: { value: 890, change: -2.1 },
  totalRevenue: { value: 1250, change: 8 },
};

const generateUserGrowthData = (days: number) => {
    return Array.from({ length: days }, (_, i) => ({
        date: format(subDays(new Date(), days - 1 - i), 'MMM d'),
        users: 10000 + i * (150 / (30/days)) + Math.random() * (500 / (30/days)),
    }));
};

type MockPurchaseRequest = {
  id: string;
  user: User;
  transaction: Transaction;
  screenshot: string;
  status: 'pending' | 'approved' | 'rejected';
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
    status: 'pending' | 'completed' | 'rejected';
}

const mockPurchaseRequests: MockPurchaseRequest[] = [
  { id: 'pur-1', user: mockUsers[1], transaction: mockTransactions[3], screenshot: getImage('post1').imageUrl, status: 'pending' },
  { id: 'pur-2', user: mockUsers[2], transaction: { ...mockTransactions[3], id: 'txn-5' }, screenshot: getImage('post2').imageUrl, status: 'pending' },
];

const mockPayoutRequests: MockPayoutRequest[] = [
    { id: 'pay-1', user: mockUsers[0], amount: 50, currency: 'USD', platformCurrency: 'diamond', provider: 'orange', accountName: 'Alex Doe', accountNumber: '0770123456', timestamp: subDays(new Date(), 1), status: 'pending' },
    { id: 'pay-2', user: mockUsers[2], amount: 19000, currency: 'LD', platformCurrency: 'gold', provider: 'mtn', accountName: 'Chris Lee', accountNumber: '0880123456', timestamp: subDays(new Date(), 2), status: 'pending' },
];

const mockTransactionHistory = [
    ...mockTransactions,
    { id: 'txn-6', date: subDays(new Date(), 3), package: 'Payout', currency: 'diamond', amount: 50, price: '$25.00 USD', transactionCode: 'payout-alex-doe', status: 'Completed' },
    { id: 'txn-7', date: subDays(new Date(), 6), package: 'V.VIP', currency: 'diamond', amount: 100, price: '$60.00 USD', transactionCode: 'VIM-H2J5', status: 'Completed' },
]


export default function AdminDashboardPage() {
    const [dateRange, setDateRange] = React.useState<DateRange | undefined>({
        from: subDays(new Date(), 29),
        to: new Date(),
    });
    const userGrowthData = React.useMemo(() => {
        const days = dateRange?.from && dateRange?.to 
            ? Math.round((dateRange.to.getTime() - dateRange.from.getTime()) / (1000 * 60 * 60 * 24)) + 1
            : 30;
        return generateUserGrowthData(days > 0 ? days : 30);
    }, [dateRange]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="bg-background border-b p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold">Platform Analyst Dashboard</h1>
        <DateRangePicker date={dateRange} onDateChange={setDateRange} />
      </header>
      <main className="p-4 sm:p-6 space-y-6">
        <Tabs defaultValue="overview">
          <TabsList className="grid w-full grid-cols-2 sm:w-auto sm:inline-flex">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="monetization">Monetization</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
          </TabsList>
          <TabsContent value="overview" className="mt-6 space-y-6">
            <KpiGrid />
            <UserGrowthChart data={userGrowthData}/>
          </TabsContent>
          <TabsContent value="monetization" className="mt-6 space-y-6">
            <PendingPurchasesCard />
            <PendingPayoutsCard />
            <TransactionHistoryCard />
          </TabsContent>
          <TabsContent value="users" className="mt-6 space-y-6">
            <UserManagementCard />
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
                <p className={cn("text-xs", isPositive ? "text-green-600" : "text-red-600")}>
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

function UserGrowthChart({ data }: { data: {date: string, users: number}[]}) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>User Growth</CardTitle>
            </CardHeader>
            <CardContent className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={data}>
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

    const handleAction = (requestId: string, action: 'approved' | 'rejected') => {
        setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: action } : r));
        const request = requests.find(r => r.id === requestId);
        toast({
            title: `Purchase ${action === 'approved' ? 'Approved' : 'Rejected'}`,
            description: `Request from @${request?.user.username} has been processed.`,
        });
    }

    const filteredRequests = requests.filter(req => 
        (req.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.user.username.toLowerCase().includes(searchTerm.toLowerCase())) &&
        req.status === 'pending'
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
                                    <Button variant="ghost" size="sm" className="text-green-600 hover:text-green-700" onClick={() => handleAction(req.id, 'approved')}>Approve</Button>
                                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleAction(req.id, 'rejected')}>Reject</Button>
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

    const handleAction = (requestId: string, action: 'completed' | 'rejected') => {
        setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: action } : r));
        const request = requests.find(r => r.id === requestId);
        toast({
            title: `Payout ${action === 'completed' ? 'Approved' : 'Rejected'}`,
            description: `Payout for @${request?.user.username} has been processed.`,
        });
    }

    const filteredRequests = requests.filter(req => 
        req.status === 'pending' &&
        (req.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.accountNumber.includes(searchTerm))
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
                                    <Button variant="ghost" size="sm" className="text-green-600 hover:text-green-700" onClick={() => handleAction(req.id, 'completed')}>Approve</Button>
                                    <Button variant="ghost" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleAction(req.id, 'rejected')}>Reject</Button>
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

function TransactionHistoryCard() {
  const getStatusBadge = (status: Transaction['status']) => {
        switch (status) {
            case 'Completed': return <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300">Completed</Badge>;
            case 'Pending': return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300">Pending</Badge>;
            case 'Rejected': return <Badge variant="destructive">Rejected</Badge>;
            default: return <Badge variant="secondary">{status}</Badge>;
        }
    }
  return (
    <Card>
        <CardHeader>
            <CardTitle>Transaction History</CardTitle>
            <CardDescription>A log of all completed and rejected financial transactions.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Transaction ID</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {mockTransactionHistory.map(tx => (
                        <TableRow key={tx.id}>
                            <TableCell className="font-mono text-xs">{tx.transactionCode}</TableCell>
                            <TableCell>{format(tx.date, 'MMM d, yyyy')}</TableCell>
                            <TableCell>{tx.package}</TableCell>
                            <TableCell>{tx.price}</TableCell>
                            <TableCell>{getStatusBadge(tx.status)}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
  )
}

function UserManagementCard() {
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = React.useState('');

    const handleAction = (user: User, action: 'suspend' | 'ban') => {
        toast({
            title: `User ${action === 'suspend' ? 'Suspended' : 'Banned'}`,
            description: `@${user.username} has been ${action === 'suspend' ? 'suspended' : 'banned'}.`,
            variant: 'destructive'
        });
    }

    const filteredUsers = mockUsers.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Search, view, and manage all users on the platform.</CardDescription>
            </CardHeader>
            <CardContent>
                 <div className="relative mb-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search by name or username..." 
                        className="pl-9"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Followers</TableHead>
                            <TableHead>Joined</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {filteredUsers.map(user => (
                            <TableRow key={user.id}>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        <UserAvatar user={user} className="h-8 w-8" />
                                        <div>
                                            <p className="font-medium">{user.name}</p>
                                            <p className="text-xs text-muted-foreground">@{user.username}</p>
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell>{formatNumber(user.followers)}</TableCell>
                                <TableCell>{format(user.createdAt, 'MMM d, yyyy')}</TableCell>
                                <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="h-8 w-8">
                                                <MoreHorizontal className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent>
                                            <DropdownMenuItem>View Details</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => handleAction(user, 'suspend')}>
                                                <AlertTriangle className="mr-2 h-4 w-4"/> Suspend User
                                            </DropdownMenuItem>
                                            <DropdownMenuItem className="text-destructive" onClick={() => handleAction(user, 'ban')}>
                                                <XCircle className="mr-2 h-4 w-4"/> Ban User
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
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

function DateRangePicker({ className, date, onDateChange }: { className?: string, date?: DateRange, onDateChange: (date?: DateRange) => void }) {
  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button
            id="date"
            variant={"outline"}
            className={cn(
              "w-[300px] justify-start text-left font-normal",
              !date && "text-muted-foreground"
            )}
          >
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (
              date.to ? (
                <>
                  {format(date.from, "LLL dd, y")} -{" "}
                  {format(date.to, "LLL dd, y")}
                </>
              ) : (
                format(date.from, "LLL dd, y")
              )
            ) : (
              <span>Pick a date</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            initialFocus
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={onDateChange}
            numberOfMonths={2}
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}

    