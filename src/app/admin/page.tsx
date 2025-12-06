

'use client';

import * as React from 'react';
import {
  Users,
  BarChart3,
  FileText,
  Banknote,
  MoreHorizontal,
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
  Award,
  Sparkles,
  UserPlus,
  Landmark,
  Edit,
  LifeBuoy,
  Send,
  ShieldAlert,
  ShieldCheck,
  UserCog,
  Trash2,
  Megaphone,
  Coins,
  Settings,
  Diamond,
  UploadCloud,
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
import { type SupportTicket, Post } from '@/lib/data';
import type { User, Transaction, Badge as BadgeType, LinkPreview, PurchaseRequest, PayoutRequest, MobileMoneyAccount, CurrencyPackage } from '@/lib/data';
import { formatNumber, cn } from '@/lib/utils';
import { format, subDays, differenceInDays } from 'date-fns';
import { UserAvatar } from '@/components/user-avatar';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { DateRange } from 'react-day-picker';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { analyzePaymentScreenshot, AnalyzePaymentScreenshotOutput } from '@/ai/flows/analyze-payment-screenshot';
import { moderatePost, ModeratePostOutput } from '@/ai/flows/moderate-post-flow';
import { Alert, AlertTitle } from '@/components/ui/alert';
import { PostCard } from '@/components/post-card';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { getUsers, updateUser } from '@/services/userService';
import { getPosts, createPost } from '@/services/postService';
import { getMonetizationConfig, updateMonetizationConfig, getPaymentDetails, updatePaymentDetails, getPurchaseRequests, updatePurchaseRequestStatus, getPayoutRequests, updatePayoutRequestStatus, getTransactions } from '@/services/monetizationService';
import { getSupportTickets, resolveSupportTicket } from '@/services/supportService';
import { AppContext } from '@/components/app-shell';


export default function AdminDashboardPage() {
    const appContext = React.useContext(AppContext);
    const [allUsers, setAllUsers] = React.useState<User[]>([]);
    const [allPosts, setAllPosts] = React.useState<Post[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    
    // Monetization States
    const [conversionRates, setConversionRates] = React.useState({ diamond: { USD: 0, LD: 0 }, gold: { USD: 0, LD: 0 }});
    const [goldPackages, setGoldPackages] = React.useState<CurrencyPackage[]>([]);
    const [diamondPackages, setDiamondPackages] = React.useState<CurrencyPackage[]>([]);
    const [paymentDetails, setPaymentDetails] = React.useState<{ orange: MobileMoneyAccount, mtn: MobileMoneyAccount }>({ orange: { name: '', number: '' }, mtn: { name: '', number: '' }});
    const [purchaseRequests, setPurchaseRequests] = React.useState<PurchaseRequest[]>([]);
    const [payoutRequests, setPayoutRequests] = React.useState<PayoutRequest[]>([]);
    const [transactions, setTransactions] = React.useState<Transaction[]>([]);
    const [supportTickets, setSupportTickets] = React.useState<SupportTicket[]>([]);


    React.useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            const [users, posts, config, payments, purchases, payouts, txs, tickets] = await Promise.all([
                getUsers(), 
                getPosts(),
                getMonetizationConfig(),
                getPaymentDetails(),
                getPurchaseRequests('all'),
                getPayoutRequests('all'),
                getTransactions(),
                getSupportTickets('all'),
            ]);
            setAllUsers(users);
            setAllPosts(posts);
            setConversionRates(config.conversionRates);
            setGoldPackages(config.goldPackages);
            setDiamondPackages(config.diamondPackages);
            setPaymentDetails(payments);
            setPurchaseRequests(purchases);
            setPayoutRequests(payouts);
            setTransactions(txs);
            setSupportTickets(tickets);
            setIsLoading(false);
        }
        fetchData();
    }, []);

    const [dateRange, setDateRange] = React.useState<DateRange | undefined>({
        from: subDays(new Date(), 29),
        to: new Date(),
    });
    
    const superAdmin = React.useMemo(() => {
        if (allUsers.length === 0) return null;
        return allUsers.find(u => u.id === 'user-1');
    }, [allUsers]);
    
    const loggedInAdmin = allUsers.find(u => u.id === appContext?.currentUser?.id);
    const isAdminSuper = loggedInAdmin?.id === superAdmin?.id;
    const adminRole = isAdminSuper ? undefined : loggedInAdmin?.adminRole;

    const days = dateRange?.from && dateRange?.to 
            ? Math.max(differenceInDays(dateRange.to, dateRange.from) + 1, 1)
            : 30;
    
    const kpiData = React.useMemo(() => {
        const factor = days / 30;
        const totalRevenue = transactions.filter(t => t.price).reduce((sum, tx) => sum + parseFloat(tx.price?.replace('$', '').replace(' USD', '').replace(' LD', '') || '0'), 0);
        const newSubscriptions = allUsers.filter(u => u.subscriptions && u.subscriptions.length > 0).length;
        
        return {
            dailyActiveUsers: { value: Math.round(allUsers.filter(u => u.isOnline).length * factor), change: (Math.random() - 0.3) * 10 * (30/days) },
            newUsers: { value: Math.round(allUsers.length * factor), change: (Math.random() - 0.2) * 15 * (30/days) },
            totalPosts: { value: Math.round(allPosts.length * factor), change: (Math.random() - 0.5) * 5 * (30/days) },
            totalRevenue: { value: Math.round(totalRevenue * factor), change: (Math.random() - 0.4) * 20 * (30/days) },
            newSubscriptions: { value: Math.round(newSubscriptions * factor), change: (Math.random() - 0.4) * 18 * (30/days) },
        }
    }, [days, allUsers, allPosts, transactions]);
    
    const userGrowthData = React.useMemo(() => {
        return Array.from({ length: days }, (_, i) => ({
            date: format(subDays(new Date(), days - 1 - i), 'MMM d'),
            users: 100 + i * (allUsers.length / days) + Math.random() * (50 / days),
        }));
    }, [days, allUsers.length]);
    
    const periodLabel = `vs previous ${days} day${days > 1 ? 's' : ''}`;
    
    const platformLiability = React.useMemo(() => {
        const totalGold = allUsers.reduce((sum, user) => sum + (user.creatorBalance?.gold || 0), 0);
        const totalDiamonds = allUsers.reduce((sum, user) => sum + (user.creatorBalance?.diamonds || 0), 0);
        const goldValue = totalGold * (conversionRates?.gold?.USD || 0);
        const diamondValue = totalDiamonds * (conversionRates?.diamond?.USD || 0);
        return goldValue + diamondValue;
    }, [allUsers, conversionRates]);
    
    const tabs = [
        { value: 'overview', label: 'Overview', role: undefined },
        { value: 'monetization', label: 'Monetization', role: 'financial' },
        { value: 'moderation', label: 'Moderation', role: 'moderator' },
        { value: 'users', label: 'Users', role: undefined },
        { value: 'roles', label: 'Admin Roles', role: 'super' },
        { value: 'support', label: 'Support', role: undefined },
    ];
    
    const visibleTabs = tabs.filter(tab => {
        if (isAdminSuper) return true; // Super admin sees all
        if (tab.role === 'super') return false; // Hide super-only tabs from non-super
        if (!adminRole) return !tab.role; // Default view for users without a specific role (non-super)
        return tab.role === adminRole || !tab.role; // Role-specific view
    });
    
    const defaultTab = visibleTabs[0].value;
    
    if (isLoading || !superAdmin) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }


  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="bg-background border-b p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold">Platform Analyst Dashboard</h1>
        {(!adminRole || adminRole === undefined) && <DateRangePicker date={dateRange} onDateChange={setDateRange} />}
      </header>
      <main className="p-4 sm:p-6 space-y-6">
        <Tabs defaultValue={defaultTab}>
            <ScrollArea className="w-full whitespace-nowrap">
                <TabsList className="inline-flex">
                    {visibleTabs.map(tab => (
                       <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>
                    ))}
                </TabsList>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
          
            {(!adminRole || adminRole === undefined) && (
                <TabsContent value="overview" className="mt-6 space-y-6">
                    <KpiGrid data={kpiData} periodLabel={periodLabel} platformLiability={platformLiability} />
                    <UserGrowthChart data={userGrowthData}/>
                </TabsContent>
            )}

            {(!adminRole || adminRole === 'financial') && (
                <TabsContent value="monetization" className="mt-6 space-y-6">
                    {(!adminRole) && (
                        <div className="grid gap-4 md:grid-cols-2">
                            <KpiCard title="Total Revenue" value={`$${formatNumber(kpiData.totalRevenue.value)}`} change={kpiData.totalRevenue.change} icon={Banknote} periodLabel={periodLabel}/>
                            <KpiCard title="New Subscribers" value={formatNumber(kpiData.newSubscriptions.value)} change={kpiData.newSubscriptions.change} icon={UserPlus} periodLabel={periodLabel}/>
                        </div>
                    )}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <PendingPurchasesCard requests={purchaseRequests} setRequests={setPurchaseRequests} />
                      <PendingPayoutsCard requests={payoutRequests} setRequests={setPayoutRequests} />
                    </div>
                     {(!adminRole) && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <TransactionHistoryCard transactions={transactions} dateRange={dateRange}/>
                          <PaymentDetailsCard paymentDetails={paymentDetails} setPaymentDetails={setPaymentDetails} />
                        </div>
                     )}
                     {isAdminSuper && <MonetizationSettingsCard 
                        conversionRates={conversionRates} 
                        setConversionRates={setConversionRates} 
                        goldPackages={goldPackages}
                        setGoldPackages={setGoldPackages}
                        diamondPackages={diamondPackages}
                        setDiamondPackages={setDiamondPackages}
                      />}
                </TabsContent>
            )}

            {(!adminRole || adminRole === 'moderator') && (
                 <TabsContent value="moderation" className="mt-6 space-y-6">
                    <div className="flex justify-end">
                       <CreateSponsoredPostDialog />
                    </div>
                    <ContentModerationCard allPosts={allPosts} />
                </TabsContent>
            )}
            
            {(!adminRole || adminRole === undefined) && (
                <TabsContent value="users" className="mt-6 space-y-6">
                    <UserManagementCard allUsers={allUsers}/>
                </TabsContent>
            )}

            {isAdminSuper && (
                <TabsContent value="roles" className="mt-6 space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <AdminRoleManager 
                            title="Financial Admins" 
                            description="These users can only view and manage monetization tasks."
                            role="financial"
                            users={allUsers}
                            setUsers={setAllUsers}
                            superAdminId={superAdmin.id}
                        />
                        <AdminRoleManager 
                            title="Moderation Admins"
                            description="These users can only view and manage content moderation tasks."
                            role="moderator"
                            users={allUsers}
                            setUsers={setAllUsers}
                            superAdminId={superAdmin.id}
                        />
                    </div>
                    <AnnouncementCard />
                </TabsContent>
            )}
            
             {(!adminRole || adminRole === undefined) && (
                <TabsContent value="support" className="mt-6 space-y-6">
                    <SupportTicketsCard tickets={supportTickets} setTickets={setSupportTickets} />
                </TabsContent>
             )}
        </Tabs>
      </main>
    </div>
  );
}

function KpiCard({ title, value, change, icon: Icon, periodLabel, description }: { title: string, value: string | number, change?: number, icon: React.ElementType, periodLabel?: string, description?: string }) {
    const isPositive = change !== undefined ? change >= 0 : undefined;
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                {change !== undefined && periodLabel && (
                    <p className={cn("text-xs", isPositive ? "text-green-600" : "text-red-600")}>
                        <span className="flex items-center">
                            {isPositive ? <ArrowUp className="h-3 w-3 mr-1"/> : <ArrowDown className="h-3 w-3 mr-1"/>} {Math.abs(change).toFixed(1)}%
                        </span>
                        <span className="text-muted-foreground"> {periodLabel}</span>
                    </p>
                )}
                {description && <p className="text-xs text-muted-foreground">{description}</p>}
            </CardContent>
        </Card>
    )
}

function KpiGrid({ data, periodLabel, platformLiability }: { data: any, periodLabel: string, platformLiability: number }) {
    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
            <KpiCard title="Active Users" value={formatNumber(data.dailyActiveUsers.value)} change={data.dailyActiveUsers.change} icon={Users} periodLabel={periodLabel} />
            <KpiCard title="New Users" value={formatNumber(data.newUsers.value)} change={data.newUsers.change} icon={UserPlus} periodLabel={periodLabel}/>
            <KpiCard title="Total Posts" value={formatNumber(data.totalPosts.value)} change={data.totalPosts.change} icon={FileText} periodLabel={periodLabel}/>
            <KpiCard title="Revenue" value={`$${formatNumber(data.totalRevenue.value)}`} change={data.totalRevenue.change} icon={Banknote} periodLabel={periodLabel}/>
            <KpiCard title="Platform Liability" value={`$${formatNumber(platformLiability)}`} icon={Landmark} description="Total value of user balances"/>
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

function PendingPurchasesCard({ requests, setRequests }: { requests: PurchaseRequest[], setRequests: React.Dispatch<React.SetStateAction<PurchaseRequest[]>> }) {
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = React.useState('');

    const handleAction = async (requestId: string, action: 'approved' | 'rejected') => {
        try {
            await updatePurchaseRequestStatus(requestId, action);
            setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: action } : r));
            const request = requests.find(r => r.id === requestId);
            toast({
                title: `Purchase ${action === 'approved' ? 'Approved' : 'Rejected'}`,
                description: `Request from @${request?.user.username} has been processed.`,
            });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not process the request.' });
        }
    }

    const filteredRequests = requests.filter(req => 
        (req.user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        req.user.username.toLowerCase().includes(searchTerm.toLowerCase())) &&
        req.status === 'pending'
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>Pending Currency Purchases</CardTitle>
                <CardDescription>Review and process manual currency purchases submitted by users.</CardDescription>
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
                            <TableHead>Payment Proof</TableHead>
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

function PendingPayoutsCard({ requests, setRequests }: { requests: PayoutRequest[], setRequests: React.Dispatch<React.SetStateAction<PayoutRequest[]>> }) {
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = React.useState('');

    const handleAction = async (requestId: string, action: 'completed' | 'rejected') => {
        try {
            await updatePayoutRequestStatus(requestId, action);
            setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: action } : r));
            const request = requests.find(r => r.id === requestId);
            toast({
                title: `Payout ${action === 'completed' ? 'Approved' : 'Rejected'}`,
                description: `Payout for @${request?.user.username} has been processed.`,
            });
        } catch (error) {
             toast({ variant: 'destructive', title: 'Error', description: 'Could not process the request.' });
        }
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
                <CardTitle>Pending Payouts</CardTitle>
                <CardDescription>Review and process creator cash-out requests.</CardDescription>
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

function TransactionHistoryCard({ transactions, dateRange }: { transactions: Transaction[], dateRange?: DateRange }) {
    const [searchTerm, setSearchTerm] = React.useState('');

    const history = React.useMemo(() => {
        if (!transactions) return [];
        return transactions.filter(tx => {
            const txDate = new Date(tx.date);
            const isInDateRange = !dateRange?.from || !dateRange?.to || (txDate >= dateRange.from && txDate <= dateRange.to);
            const matchesSearch = !searchTerm || tx.transactionCode?.toLowerCase().includes(searchTerm.toLowerCase());
            return isInDateRange && matchesSearch;
        })
    }, [dateRange, searchTerm, transactions]);

  const getStatusBadge = (status: Transaction['status']) => {
        switch (status) {
            case 'Completed': return <Badge variant="success">Completed</Badge>;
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
             <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search by transaction ID..." 
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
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
                    {history.map(tx => (
                        <TableRow key={tx.id}>
                            <TableCell className="font-mono text-xs">{tx.transactionCode}</TableCell>
                            <TableCell>{format(tx.date, 'MMM d, yyyy')}</TableCell>
                            <TableCell>{tx.package}</TableCell>
                            <TableCell>{tx.price}</TableCell>
                            <TableCell>{getStatusBadge(tx.status)}</TableCell>
                        </TableRow>
                    ))}
                     {history.length === 0 && (
                        <TableRow>
                            <TableCell colSpan={5} className="text-center h-24">No transactions found.</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
  )
}

function UserManagementCard({ allUsers }: { allUsers: User[] }) {
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = React.useState('');
    const totalUsers = allUsers.length;

    const handleAction = (user: User, action: 'suspend' | 'ban') => {
        toast({
            title: `User ${action === 'suspend' ? 'Suspended' : 'Banned'}`,
            description: `@${user.username} has been ${action === 'suspend' ? 'suspended' : 'banned'}.`,
            variant: 'destructive'
        });
    }

    const filteredUsers = allUsers.filter(user => 
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <Card>
            <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Search, view, and manage all {formatNumber(totalUsers)} users on the platform.</CardDescription>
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
                                            <UserDetailsDialog user={user}>
                                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>View Details</DropdownMenuItem>
                                            </UserDetailsDialog>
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

function ScreenshotDialog({ children, screenshotUrl, transactionCode }: { children: React.ReactNode, screenshotUrl: string, transactionCode?: string }) {
    const [analysisResult, setAnalysisResult] = React.useState<AnalyzePaymentScreenshotOutput | null>(null);
    const [isAnalyzing, setIsAnalyzing] = React.useState(false);

    const handleOpen = async (open: boolean) => {
        if(open && !analysisResult) {
            setIsAnalyzing(true);
            try {
                const result = await analyzePaymentScreenshot({ photoDataUri: screenshotUrl });
                setAnalysisResult(result);
            } catch (e) {
                console.error("AI analysis failed", e);
                setAnalysisResult({ isPaymentScreenshot: false, reason: "AI analysis could not be completed." });
            } finally {
                setIsAnalyzing(false);
            }
        }
    };


    return (
        <Dialog onOpenChange={handleOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Payment Screenshot Verification</DialogTitle>
                </DialogHeader>
                
                {isAnalyzing ? (
                    <div className="flex flex-col items-center justify-center h-48 gap-2">
                        <Loader2 className="h-8 w-8 animate-spin text-primary"/>
                        <p className="text-muted-foreground">AI is analyzing the screenshot...</p>
                    </div>
                ) : (
                    analysisResult && (
                        <Alert variant={analysisResult.isPaymentScreenshot && analysisResult.transactionCode === transactionCode ? 'success' : 'destructive'} className="bg-secondary">
                             <Sparkles className="h-4 w-4" />
                            <CardTitle className="text-base">AI Analysis</CardTitle>
                            <div className="text-sm mt-2 space-y-1">
                                <p><strong>Payment Match:</strong> {analysisResult.isPaymentScreenshot ? '✅ Likely' : '❌ Unlikely'}</p>
                                <p><strong>Detected Method:</strong> {analysisResult.paymentMethod || 'N/A'}</p>
                                <p><strong>Detected Amount:</strong> {analysisResult.amountSent || 'N/A'}</p>
                                <div><strong>Detected Code:</strong> <Badge variant="outline">{analysisResult.transactionCode || 'N/A'}</Badge></div>
                                {!analysisResult.isPaymentScreenshot && <p><strong>Reason:</strong> {analysisResult.reason}</p>}
                            </div>
                        </Alert>
                    )
                )}

                <div className="text-sm">
                    Required Transaction Code: <Badge variant="secondary">{transactionCode}</Badge>
                </div>

                <div className="mt-4 rounded-lg overflow-hidden border">
                    <Image src={screenshotUrl} alt="Payment Screenshot" width={600} height={800} className="w-full h-auto" />
                </div>
            </DialogContent>
        </Dialog>
    )
}

function UserDetailsDialog({ user }: { user: User }) {
    const [topPosts, setTopPosts] = React.useState<Post[]>([]);

    React.useEffect(() => {
        const fetchPosts = async () => {
            const allPosts = await getPosts();
            const userPosts = allPosts.filter(p => p.author.id === user.id)
                .sort((a, b) => ((b.reactions?.length || 0) + b.comments.length) - ((a.reactions?.length || 0) + a.comments.length))
                .slice(0, 3);
            setTopPosts(userPosts);
        };
        fetchPosts();
    }, [user.id]);
    
    return (
        <Dialog>
            <DialogTrigger asChild><div/></DialogTrigger> {/* This is a placeholder; trigger is in parent */}
            <DialogContent className="max-w-2xl">
                 <DialogHeader>
                    <DialogTitle>User Details</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                    <div>
                        <div className="flex items-center gap-4">
                            <UserAvatar user={user} className="h-16 w-16" />
                            <div>
                                <h3 className="text-xl font-bold">{user.name}</h3>
                                <p className="text-muted-foreground">@{user.username}</p>
                            </div>
                        </div>
                        <Separator className="my-4"/>
                        <div className="space-y-2 text-sm">
                            <p><strong>Followers:</strong> {formatNumber(user.followers)}</p>
                            <p><strong>Following:</strong> {formatNumber(user.following)}</p>
                            <p><strong>Joined:</strong> {format(user.createdAt, 'MMM d, yyyy')}</p>
                             <p><strong>Bio:</strong> {user.bio}</p>
                        </div>
                         <Separator className="my-4"/>
                         <h4 className="font-semibold mb-2">Badges</h4>
                         {/*<div className="flex flex-wrap gap-2">
                            {mockBadges.filter(b => b.progress === 100).slice(0, 5).map(badge => (
                                <Badge key={badge.id} variant="secondary" className="gap-1">
                                    <badge.icon className="h-3 w-3 text-amber-500" />
                                    {badge.title}
                                </Badge>
                            ))}
                         </div>*/}
                    </div>
                    <div>
                         <h4 className="font-semibold mb-2">Top Posts</h4>
                         <div className="space-y-2">
                            {topPosts.map(post => (
                                <Card key={post.id} className="p-2">
                                    <p className="text-xs truncate">{post.content}</p>
                                    <div className="flex justify-end gap-2 text-xs text-muted-foreground mt-1">
                                        <span>❤️ {formatNumber(post.reactions?.length || 0)}</span>
                                        <span>💬 {formatNumber(post.comments.length)}</span>
                                    </div>
                                </Card>
                            ))}
                         </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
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

function PaymentDetailsCard({ paymentDetails, setPaymentDetails }: { paymentDetails: { orange: MobileMoneyAccount, mtn: MobileMoneyAccount }, setPaymentDetails: React.Dispatch<React.SetStateAction<{ orange: MobileMoneyAccount, mtn: MobileMoneyAccount }>> }) {
  const { toast } = useToast();
  
  const handleSave = async (updatedDetails: { orange: MobileMoneyAccount, mtn: MobileMoneyAccount }) => {
    try {
        await updatePaymentDetails(updatedDetails);
        setPaymentDetails(updatedDetails);
        toast({ title: "Payment details updated successfully!"});
    } catch (e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not update payment details.'});
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payout Account Details</CardTitle>
        <CardDescription>Manage the mobile money accounts used for currency purchases.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between p-3 rounded-md bg-secondary">
          <div>
            <p className="font-semibold text-orange-500">Orange Money</p>
            <p className="text-sm">{paymentDetails.orange.name} - {paymentDetails.orange.number}</p>
          </div>
          <EditPaymentDialog provider="orange" details={paymentDetails} onSave={handleSave}>
            <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
          </EditPaymentDialog>
        </div>
        <div className="flex items-center justify-between p-3 rounded-md bg-secondary">
          <div>
            <p className="font-semibold text-yellow-500">MTN Momo</p>
            <p className="text-sm">{paymentDetails.mtn.name} - {paymentDetails.mtn.number}</p>
          </div>
          <EditPaymentDialog provider="mtn" details={paymentDetails} onSave={handleSave}>
            <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
          </EditPaymentDialog>
        </div>
      </CardContent>
    </Card>
  )
}

function EditPaymentDialog({ children, provider, details, onSave }: { children: React.ReactNode, provider: 'orange' | 'mtn', details: { orange: MobileMoneyAccount, mtn: MobileMoneyAccount }, onSave: (details: { orange: MobileMoneyAccount, mtn: MobileMoneyAccount }) => void }) {
  const [name, setName] = React.useState(details[provider].name);
  const [number, setNumber] = React.useState(details[provider].number);
  const [isOpen, setIsOpen] = React.useState(false);

  const handleSave = () => {
    const updatedDetails = {
      ...details,
      [provider]: { name, number }
    };
    onSave(updatedDetails);
    setIsOpen(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit {provider === 'orange' ? 'Orange Money' : 'MTN Momo'} Details</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="accountName">Account Name</Label>
            <Input id="accountName" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="accountNumber">Account Number</Label>
            <Input id="accountNumber" value={number} onChange={e => setNumber(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
          <Button onClick={handleSave}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function SupportTicketsCard({ tickets, setTickets }: { tickets: SupportTicket[], setTickets: React.Dispatch<React.SetStateAction<SupportTicket[]>> }) {
  const { toast } = useToast();

  const openTickets = tickets.filter(t => t.status === 'open');
  const resolvedTickets = tickets.filter(t => t.status === 'resolved');

  const handleResolve = async (ticketId: string, response: string) => {
    try {
        await resolveSupportTicket(ticketId, response);
        setTickets(prev => prev.map(t => t.id === ticketId ? { ...t, status: 'resolved', response, resolvedAt: new Date() } : t));
        const ticket = tickets.find(t => t.id === ticketId);
        toast({ title: "Response Sent", description: `Your response has been sent to @${ticket?.user.username}`});
    } catch(e) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not resolve ticket.'});
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Support Tickets</CardTitle>
        <CardDescription>Respond to user-submitted help requests.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="open">
          <TabsList>
            <TabsTrigger value="open">Open ({openTickets.length})</TabsTrigger>
            <TabsTrigger value="resolved">Resolved ({resolvedTickets.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="open" className="mt-4">
            {openTickets.length > 0 ? (
              openTickets.map(ticket => <SupportTicketItem key={ticket.id} ticket={ticket} onResolve={handleResolve} />)
            ) : (
              <p className="text-center text-muted-foreground py-8">No open tickets.</p>
            )}
          </TabsContent>
          <TabsContent value="resolved" className="mt-4">
            {resolvedTickets.length > 0 ? (
              resolvedTickets.map(ticket => <SupportTicketItem key={ticket.id} ticket={ticket} onResolve={handleResolve} />)
            ) : (
              <p className="text-center text-muted-foreground py-8">No resolved tickets.</p>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}

function SupportTicketItem({ ticket, onResolve }: { ticket: SupportTicket, onResolve: (id: string, response: string) => void }) {
  const [response, setResponse] = React.useState('');

  return (
    <Card className="mb-4">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-lg">{ticket.subject}</CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <UserAvatar user={ticket.user} className="h-6 w-6"/>
              <span>@{ticket.user.username}</span>
              <span>•</span>
              <span>{format(ticket.timestamp, 'PPp')}</span>
            </div>
          </div>
           <Badge variant={ticket.status === 'open' ? 'destructive' : 'secondary'}>{ticket.status}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="whitespace-pre-wrap p-3 bg-secondary rounded-md">{ticket.message}</p>
        {ticket.status === 'open' ? (
          <div className="mt-4 space-y-2">
            <Label htmlFor={`response-${ticket.id}`}>Your Response</Label>
            <Textarea
              id={`response-${ticket.id}`}
              placeholder="Type your response here..."
              value={response}
              onChange={e => setResponse(e.target.value)}
            />
            <Button onClick={() => onResolve(ticket.id, response)} disabled={!response.trim()} size="sm">
              <Send className="mr-2 h-4 w-4"/> Send & Resolve
            </Button>
          </div>
        ) : (
          <div className="mt-4 border-l-2 pl-4">
            <p className="text-sm font-semibold">Your response:</p>
            <p className="text-sm text-muted-foreground italic whitespace-pre-wrap">"{ticket.response}"</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}


function ContentModerationCard({ allPosts }: { allPosts: Post[] }) {
    const [flaggedPosts, setFlaggedPosts] = React.useState<(Post & { moderationResult: ModeratePostOutput })[]>([]);
    const [isLoading, setIsLoading] = React.useState(false);
    
    const scanPosts = async () => {
        setIsLoading(true);
        const results: (Post & { moderationResult: ModeratePostOutput })[] = [];
        for (const post of allPosts) {
            if (!post.content) continue;
            try {
                const result = await moderatePost({ postContent: post.content });
                if (result.isFlagged) {
                    results.push({ ...post, moderationResult: result });
                }
            } catch (error) {
                console.error(`Failed to moderate post ${post.id}`, error);
            }
        }
        setFlaggedPosts(results);
        setIsLoading(false);
    };

    const handleAction = (postId: string, action: 'ignore' | 'remove') => {
        setFlaggedPosts(prev => prev.filter(p => p.id !== postId));
        const post = flaggedPosts.find(p => p.id === postId);
        useToast().toast({
            title: `Post ${action === 'ignore' ? 'Ignored' : 'Removed'}`,
            description: `Post by @${post?.author.username} has been processed.`,
        });
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>AI Content Moderation</CardTitle>
                <CardDescription>Review posts automatically flagged by AI for potential community guideline violations.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="flex flex-wrap gap-2 mb-4">
                    <Button onClick={scanPosts} disabled={isLoading}>
                        {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <ShieldAlert className="mr-2 h-4 w-4"/>}
                        {isLoading ? 'Scanning...' : 'Scan All Posts'}
                    </Button>
                </div>
                
                 {isLoading ? (
                    <div className="text-center p-8"><Loader2 className="h-8 w-8 animate-spin mx-auto"/></div>
                ) : flaggedPosts.length > 0 ? (
                    <div className="space-y-4">
                        {flaggedPosts.map(post => (
                             <Card key={post.id} className="bg-secondary">
                                <CardHeader>
                                    <AlertTitle className="flex items-center gap-2 text-destructive"><AlertTriangle/> Potential Violation: {post.moderationResult.reason}</AlertTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-xs text-muted-foreground">Post by @{post.author.username}</p>
                                    <p className="italic border-l-4 pl-3 mt-2">"{post.content}"</p>
                                </CardContent>
                                <CardContent className="flex justify-end gap-2">
                                     <Button variant="ghost" size="sm" onClick={() => handleAction(post.id, 'ignore')}>Ignore</Button>
                                     <Button variant="destructive" size="sm" onClick={() => handleAction(post.id, 'remove')}>Remove Post</Button>
                                </CardContent>
                             </Card>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-muted-foreground py-8">No flagged posts to review. Run a scan to check for violations.</p>
                )}
            </CardContent>
        </Card>
    )
}

function AdminRoleManager({ title, description, role, users, setUsers, superAdminId }: { title: string, description: string, role: 'financial' | 'moderator', users: User[], setUsers: React.Dispatch<React.SetStateAction<User[]>>, superAdminId: string }) {
    const { toast } = useToast();
    const currentAdmins = users.filter(u => u.adminRole === role);

    const handleRemoveAdmin = async (userId: string) => {
        try {
            await updateUser(userId, { adminRole: undefined });
            setUsers(prevUsers => prevUsers.map(u => u.id === userId ? { ...u, adminRole: undefined } : u));
            const user = users.find(u => u.id === userId);
            toast({ title: "Admin Removed", description: `${user?.name} is no longer a ${role} admin.` });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not remove admin role.' });
        }
    };

    const handleAddAdmins = async (newAdmins: User[]) => {
        try {
            await Promise.all(newAdmins.map(admin => updateUser(admin.id, { adminRole: role })));
            setUsers(prevUsers => prevUsers.map(u => newAdmins.find(na => na.id === u.id) ? { ...u, adminRole: role } : u));
            toast({ title: "Admin(s) Added", description: `${newAdmins.length} user(s) have been granted ${role} privileges.` });
        } catch (error) {
             toast({ variant: 'destructive', title: 'Error', description: 'Could not add admin roles.' });
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    {role === 'financial' ? <Banknote/> : <ShieldCheck />}
                    {title}
                </CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-4">
                    {currentAdmins.map(admin => (
                        <div key={admin.id} className="flex items-center p-3 rounded-md bg-secondary">
                            <UserAvatar user={admin} className="h-8 w-8 mr-3"/>
                            <div className="flex-1">
                                <p className="font-semibold">{admin.name}</p>
                                <p className="text-xs text-muted-foreground">@{admin.username}</p>
                            </div>
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveAdmin(admin.id)}>
                                <Trash2 className="h-4 w-4 text-destructive"/>
                            </Button>
                        </div>
                    ))}
                     {currentAdmins.length === 0 && (
                        <p className="text-center text-sm text-muted-foreground py-4">No {role} admins assigned.</p>
                     )}
                     <AddAdminDialog 
                        role={role}
                        onAddAdmins={handleAddAdmins}
                        allUsers={users}
                        currentAdmins={currentAdmins}
                        superAdminId={superAdminId}
                     >
                        <Button variant="outline" className="w-full">
                            <UserPlus className="mr-2 h-4 w-4"/> Add {role.charAt(0).toUpperCase() + role.slice(1)} Admin
                        </Button>
                    </AddAdminDialog>
                </div>
            </CardContent>
        </Card>
    );
}

function AddAdminDialog({ children, role, onAddAdmins, allUsers, currentAdmins, superAdminId }: { children: React.ReactNode, role: 'financial' | 'moderator', onAddAdmins: (newAdmins: User[]) => void, allUsers: User[], currentAdmins: User[], superAdminId: string }) {
    const [isOpen, setIsOpen] = React.useState(false);
    const [selectedUsers, setSelectedUsers] = React.useState<User[]>([]);
    const [searchQuery, setSearchQuery] = React.useState('');
    const { toast } = useToast();
    
    const MAX_ADMINS = 5;

    // Users who are not the super admin and not already an admin of any type
    const eligibleUsers = allUsers.filter(u => u.id !== superAdminId && !u.adminRole);
    
    const filteredUsers = eligibleUsers.filter(u => 
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        u.username.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleSelectUser = (user: User) => {
        const isSelected = selectedUsers.some(su => su.id === user.id);
        if (isSelected) {
            setSelectedUsers(prev => prev.filter(su => su.id !== user.id));
        } else {
            if (currentAdmins.length + selectedUsers.length >= MAX_ADMINS) {
                toast({ variant: 'destructive', title: `You can only have up to ${MAX_ADMINS} ${role} admins.` });
                return;
            }
            setSelectedUsers(prev => [...prev, user]);
        }
    };
    
    const handleSave = () => {
        onAddAdmins(selectedUsers);
        setIsOpen(false);
        setSelectedUsers([]);
        setSearchQuery('');
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add {role.charAt(0).toUpperCase() + role.slice(1)} Admins</DialogTitle>
                    <DialogDescription>Select users to grant administrative privileges.</DialogDescription>
                </DialogHeader>
                <div className="relative my-2">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search for users..." 
                        className="pl-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
                <ScrollArea className="h-72">
                    <div className="space-y-2 pr-4">
                        {filteredUsers.map(user => (
                            <div key={user.id} className="flex items-center p-2 rounded-md hover:bg-accent" onClick={() => handleSelectUser(user)}>
                                <Checkbox 
                                    id={`user-select-${user.id}`}
                                    checked={selectedUsers.some(su => su.id === user.id)}
                                    className="mr-3"
                                />
                                <label htmlFor={`user-select-${user.id}`} className="flex items-center gap-3 cursor-pointer flex-1">
                                    <UserAvatar user={user} />
                                    <div>
                                        <p className="font-semibold">{user.name}</p>
                                        <p className="text-xs text-muted-foreground">@{user.username}</p>
                                    </div>
                                </label>
                            </div>
                        ))}
                        {filteredUsers.length === 0 && <p className="text-center text-sm text-muted-foreground py-8">No eligible users found.</p>}
                    </div>
                </ScrollArea>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button onClick={handleSave} disabled={selectedUsers.length === 0}>
                        Add {selectedUsers.length > 0 ? selectedUsers.length : ''} Admin(s)
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

// --- Monetization Settings ---

function MonetizationSettingsCard({ conversionRates, setConversionRates, goldPackages, setGoldPackages, diamondPackages, setDiamondPackages }: { conversionRates: any, setConversionRates: Function, goldPackages: CurrencyPackage[], setGoldPackages: Function, diamondPackages: CurrencyPackage[], setDiamondPackages: Function }) {
  const { toast } = useToast();
  
  const handleConfigSave = async (data: any) => {
    try {
        await updateMonetizationConfig(data);
        if(data.conversionRates) setConversionRates(data.conversionRates);
        if(data.goldPackages) setGoldPackages(data.goldPackages);
        if(data.diamondPackages) setDiamondPackages(data.diamondPackages);
        toast({ title: 'Settings saved successfully!'});
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error saving settings' });
    }
  }

  return (
    <Card className="col-span-full">
        <CardHeader>
            <CardTitle className="flex items-center gap-2"><Settings/> Monetization Settings</CardTitle>
            <CardDescription>Manage platform-wide currency conversion rates and package pricing.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <Card>
                <CardHeader className="flex-row items-center justify-between">
                    <CardTitle className="text-base">Conversion Rates</CardTitle>
                     <EditConversionRatesDialog onSave={(newRates) => handleConfigSave({ conversionRates: newRates })} rates={conversionRates}>
                         <Button variant="outline" size="sm"><Edit className="mr-2 h-4 w-4"/>Edit</Button>
                    </EditConversionRatesDialog>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                    <p>1 💎 = <strong>${conversionRates.diamond.USD.toFixed(2)} USD</strong> / <strong>{conversionRates.diamond.LD} LD</strong></p>
                    <p>1 🪙 = <strong>${conversionRates.gold.USD.toFixed(2)} USD</strong> / <strong>{conversionRates.gold.LD} LD</strong></p>
                </CardContent>
           </Card>
           <Card>
                <CardHeader>
                    <CardTitle className="text-base">Currency Packages</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                   {goldPackages.map(p => <PackagePriceItem key={p.id} pkg={p} onSave={(pkg) => handleConfigSave({ goldPackages: goldPackages.map(gp => gp.id === pkg.id ? pkg : gp) })} />)}
                   {diamondPackages.map(p => <PackagePriceItem key={p.id} pkg={p} onSave={(pkg) => handleConfigSave({ diamondPackages: diamondPackages.map(dp => dp.id === pkg.id ? pkg : dp) })} />)}
                </CardContent>
           </Card>
        </CardContent>
    </Card>
  )
}

function PackagePriceItem({ pkg, onSave }: { pkg: CurrencyPackage, onSave: (p: CurrencyPackage) => void }) {
    return (
        <div className="flex items-center justify-between p-2 rounded-md bg-secondary">
          <div className="flex items-center gap-2">
            {pkg.id.startsWith('gold') ? <Coins/> : <Diamond/>}
            <p className="font-semibold">{pkg.name} ({pkg.amount})</p>
          </div>
          <div className="flex items-center gap-2">
            <p className="text-sm text-muted-foreground">{pkg.prices.map(p => p.display).join(' / ')}</p>
            <EditPackageDialog pkg={pkg} onSave={onSave}>
                <Button variant="ghost" size="icon"><Edit className="h-4 w-4" /></Button>
            </EditPackageDialog>
          </div>
        </div>
    )
}

function EditConversionRatesDialog({ children, rates, onSave }: { children: React.ReactNode, rates: any, onSave: (r: any) => void }) {
    const [diamondUsd, setDiamondUsd] = React.useState(rates.diamond.USD);
    const [diamondLd, setDiamondLd] = React.useState(rates.diamond.LD);
    const [goldUsd, setGoldUsd] = React.useState(rates.gold.USD);
    const [goldLd, setGoldLd] = React.useState(rates.gold.LD);
    const [isOpen, setIsOpen] = React.useState(false);

    const handleSave = () => {
        const newRates = {
            diamond: { USD: diamondUsd, LD: diamondLd },
            gold: { USD: goldUsd, LD: goldLd },
        };
        onSave(newRates);
        setIsOpen(false);
    }
    
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader><DialogTitle>Edit Conversion Rates</DialogTitle></DialogHeader>
                <div className="py-4 space-y-4">
                    <fieldset className="border p-4 rounded-lg">
                        <legend className="px-2 font-semibold">Diamond (💎)</legend>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="diamondUsd">USD Value</Label>
                                <Input id="diamondUsd" type="number" value={diamondUsd} onChange={e => setDiamondUsd(parseFloat(e.target.value))} step="0.01"/>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="diamondLd">LD Value</Label>
                                <Input id="diamondLd" type="number" value={diamondLd} onChange={e => setDiamondLd(parseFloat(e.target.value))} step="1"/>
                            </div>
                        </div>
                    </fieldset>
                    <fieldset className="border p-4 rounded-lg">
                        <legend className="px-2 font-semibold">Gold (🪙)</legend>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="goldUsd">USD Value</Label>
                                <Input id="goldUsd" type="number" value={goldUsd} onChange={e => setGoldUsd(parseFloat(e.target.value))} step="0.01"/>
                            </div>
                             <div className="space-y-2">
                                <Label htmlFor="goldLd">LD Value</Label>
                                <Input id="goldLd" type="number" value={goldLd} onChange={e => setGoldLd(parseFloat(e.target.value))} step="0.1"/>
                            </div>
                        </div>
                    </fieldset>
                </div>
                 <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button onClick={handleSave}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function EditPackageDialog({ children, pkg, onSave }: { children: React.ReactNode, pkg: CurrencyPackage, onSave: (p: CurrencyPackage) => void }) {
    const [prices, setPrices] = React.useState(pkg.prices);
    const [isOpen, setIsOpen] = React.useState(false);
    
    const handlePriceChange = (currency: 'USD' | 'LD', value: string) => {
        const newPrices = [...prices];
        const priceIndex = newPrices.findIndex(p => p.currency === currency);
        if (priceIndex > -1) {
            newPrices[priceIndex].value = parseFloat(value);
            newPrices[priceIndex].display = `${currency === 'USD' ? '$' : ''}${parseFloat(value).toLocaleString()}${currency === 'USD' ? ' USD' : ' LD'}`;
        }
        setPrices(newPrices);
    }
    
    const handleSave = () => {
        onSave({ ...pkg, prices });
        setIsOpen(false);
    }

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                 <DialogHeader>
                    <DialogTitle>Edit {pkg.name} Package</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    {prices.map(price => (
                         <div key={price.currency} className="space-y-2">
                            <Label htmlFor={`price-${price.currency}`}>Price in {price.currency}</Label>
                            <Input id={`price-${price.currency}`} type="number" value={price.value} onChange={e => handlePriceChange(price.currency, e.target.value)} />
                        </div>
                    ))}
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button onClick={handleSave}>Save Changes</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

function AnnouncementCard() {
    const { toast } = useToast();
    const [message, setMessage] = React.useState('');
    const [target, setTarget] = React.useState('all');

    const handleSend = () => {
        if (!message.trim()) {
            toast({ variant: 'destructive', title: 'Message cannot be empty.' });
            return;
        }
        // In a real app, this would trigger a backend function.
        // For now, we just show a toast.
        toast({
            title: 'Announcement Sent!',
            description: `Your message has been sent to: ${target}`,
        });
        setMessage('');
        setTarget('all');
    }

    return (
        <Card className="col-span-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><Megaphone/> Announcement Center</CardTitle>
                <CardDescription>Send notifications to a targeted group of users.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="announcement-message">Message</Label>
                    <Textarea 
                        id="announcement-message"
                        placeholder="Type your notification message here..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={4}
                    />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="announcement-target">Target Audience</Label>
                     <Select value={target} onValueChange={setTarget}>
                        <SelectTrigger id="announcement-target">
                            <SelectValue placeholder="Select audience..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Users</SelectItem>
                            <SelectItem value="creators_top">Top Creators (>50k followers)</SelectItem>
                            <SelectItem value="creators_growing">Growing Creators (1k-50k followers)</SelectItem>
                            <SelectItem value="users_new">New Users (<1k followers)</SelectItem>
                            <SelectItem value="admins">Admins Only</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <Button onClick={handleSend} disabled={!message.trim()}>
                    <Send className="mr-2 h-4 w-4" /> Send Announcement
                </Button>
            </CardContent>
        </Card>
    );
}

function CreateSponsoredPostDialog() {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = React.useState(false);
  const [brandName, setBrandName] = React.useState('');
  const [postText, setPostText] = React.useState('');
  const [ctaLink, setCtaLink] = React.useState('');
  const [image, setImage] = React.useState<File | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handlePublish = async () => {
    if (!brandName || !postText || !ctaLink || !image) {
      toast({ variant: 'destructive', title: 'All fields are required.' });
      return;
    }
    
    // In a real app, you'd upload the image to storage. For now, we use the preview.
    const virtualAuthor = {
      id: `sponsored-${Date.now()}`,
      name: brandName,
      username: brandName.toLowerCase().replace(/\s/g, ''),
      avatar: { imageUrl: imagePreview!, id: `ava-${Date.now()}`, imageHint: 'logo', description: 'brand logo' },
    };

    try {
      await createPost({
        author: virtualAuthor as User,
        content: postText,
        linkPreview: {
          url: ctaLink,
          title: `Visit ${brandName}`,
          description: 'Click the link to learn more.',
          image: { imageUrl: imagePreview!, id: `lp-${Date.now()}`, imageHint: 'ad', description: 'ad' },
        },
        isSponsored: true,
        isBoosted: true, // Automatically boost sponsored posts
      });

      toast({ title: 'Sponsored post published successfully!' });
      setIsOpen(false);
      // Reset form
      setBrandName(''); setPostText(''); setCtaLink(''); setImage(null); setImagePreview(null);

    } catch(e) {
      toast({ variant: 'destructive', title: 'Failed to publish post.' });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <Sparkles className="mr-2 h-4 w-4" />
          Create Sponsored Post
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Sponsored Post</DialogTitle>
          <DialogDescription>
            This post will appear in user feeds as "Sponsored" content and will be automatically boosted for maximum reach.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="brandName">Brand Name</Label>
            <Input id="brandName" value={brandName} onChange={e => setBrandName(e.target.value)} placeholder="e.g., VIMore Official" />
          </div>
          <div className="space-y-2">
            <Label>Promotional Photo</Label>
            {imagePreview ? (
              <div className="relative">
                <Image src={imagePreview} width={400} height={200} alt="preview" className="rounded-md w-full object-cover aspect-video" />
                <Button variant="destructive" size="icon" className="absolute top-2 right-2 h-6 w-6" onClick={() => {setImage(null); setImagePreview(null)}}>
                    <X className="h-4 w-4"/>
                </Button>
              </div>
            ) : (
               <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-accent">
                 <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                    <p className="mb-2 text-sm text-muted-foreground">Click to upload image</p>
                 </div>
                 <input type="file" className="hidden" onChange={handleImageChange} accept="image/*" />
               </label>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="postText">Post Text</Label>
            <Textarea id="postText" value={postText} onChange={e => setPostText(e.target.value)} placeholder="Write your ad copy here..."/>
          </div>
          <div className="space-y-2">
            <Label htmlFor="ctaLink">Call-to-Action Link</Label>
            <Input id="ctaLink" value={ctaLink} onChange={e => setCtaLink(e.target.value)} placeholder="https://example.com" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancel</Button>
          <Button onClick={handlePublish}>Publish Post</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

```
</change>
<change>
<file>src/components/post-card.tsx</file>
<content><![CDATA[

'use client';

import Image from 'next/image';
import Link from 'next/link';
import * as React from 'react';
import { Heart, MessageCircle, MoreHorizontal, Share2, Pin, Lock, Unlock, Gift, BarChart3, AlertTriangle, ShieldX, TrendingUp, Megaphone, Bookmark, Image as ImageIcon, Video, FileText, Loader2 } from 'lucide-react';
import type { Post, Poll, LinkPreview, ImagePlaceholder, User, PostReaction } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { UserAvatar } from './user-avatar';
import { cn, formatNumber } from '@/lib/utils';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { ImageLightbox } from './image-lightbox';
import { ShareDialog } from './share-dialog';
import { ReactionsDialog } from './reactions-dialog';
import { CommentsSheet } from './comments-sheet';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { isSuperAdmin, isUserVerified } from '@/lib/data';
import { GiftingDialog } from './gifting-dialog';
import { PostAnalyticsDialog } from './post-analytics-dialog';
import { BoostPostDialog } from './boost-post-dialog';
import { VerifiedBadge } from './verified-badge';
import { AppContext } from './app-shell';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { summarizePost } from '@/ai/flows/summarize-post';
import { Alert, AlertDescription } from './ui/alert';

const CONTENT_LENGTH_THRESHOLD = 250;

const renderContent = (content: string, isExpanded: boolean, onSummarize: () => void) => {
    const isLongPost = content.length > CONTENT_LENGTH_THRESHOLD;
    const textToRender = isExpanded || !isLongPost
        ? content
        : `${content.substring(0, CONTENT_LENGTH_THRESHOLD)}...`;
    
    const regex = /([#@][\w_]+)/g;
    const parts = textToRender.split(regex);

    return (
         <p className="mb-4 whitespace-pre-wrap">
            {parts.map((part, index) => {
                if (part.match(regex)) {
                    const isHashtag = part.startsWith('#');
                    const url = isHashtag ? `/search?q=${part.substring(1)}` : `/profile/${part.substring(1)}`;
                    return (
                        <Link key={index} href={url} className="text-primary hover:underline">
                            {part}
                        </Link>
                    );
                }
                return part;
            })}
             {isLongPost && !isExpanded && (
                <button 
                    onClick={() => onSummarize()} 
                    className="text-primary font-semibold ml-1 hover:underline"
                >
                    Summarize...
                </button>
            )}
        </p>
    );
};

const reactionOptions: { type: PostReaction['type']; emoji: string }[] = [
  { type: 'like', emoji: '❤️' },
  { type: 'funny', emoji: '😂' },
  { type: 'wow', emoji: '😮' },
  { type: 'sad', emoji: '😢' },
  { type: 'angry', emoji: '😠' },
];

export function PostCard({ post: initialPost, onBoostPost }: { post: Post, onBoostPost: () => void; }) {
  const [post, setPost] = React.useState(initialPost);
  const [isExpanded, setIsExpanded] = React.useState(false);
  const appContext = React.useContext(AppContext);
  const currentUser = appContext?.currentUser;

  const [summary, setSummary] = React.useState<string | null>(null);
  const [isSummarizing, setIsSummarizing] = React.useState(false);
  
  React.useEffect(() => {
    const postRef = doc(db, 'posts', initialPost.id);
    const unsubscribe = onSnapshot(postRef, (doc) => {
      if (doc.exists()) {
        const postData = { ...doc.data(), id: doc.id } as Post;
        setPost(postData);
      }
    });
    return () => unsubscribe();
  }, [initialPost.id]);

  const [userReaction, setUserReaction] = React.useState<PostReaction['type'] | null>(() => {
    if (!currentUser) return null;
    const reaction = (post.reactions || []).find(r => r.user.id === currentUser.id);
    return reaction ? reaction.type : null;
  });


  const [lightboxImages, setLightboxImages] = React.useState<string[]>([]);
  const [lightboxStartIndex, setLightboxStartIndex] = React.useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = React.useState(false);

  const [isUnlocked, setIsUnlocked] = React.useState(false);
  const [showUnlockDialog, setShowUnlockDialog] = React.useState(false);
  
  const longPressTimer = React.useRef<NodeJS.Timeout>();
  const isLongPress = React.useRef(false);
  const [isPopoverOpen, setIsPopoverOpen] = React.useState(false);
  
  const { toast } = useToast();
  
  if (!currentUser || !appContext) {
    return null; // Or a loading/error state
  }
  const { isFreeMode } = appContext;

  const isOwnPost = post.author.id === currentUser.id;
  const isLocked = post.unlockPrice && !isUnlocked && !isOwnPost;
  const hasBackground = post.background && post.background !== 'bg-white';
  const postUrl = typeof window !== 'undefined' ? `${window.location.origin}/post/${post.id}` : '';
  
  const [isSaved, setIsSaved] = React.useState(() => currentUser.savedPostIds?.includes(post.id) ?? false);

  const handleReaction = async (type: PostReaction['type']) => {
    const postRef = doc(db, 'posts', post.id);
    const existingReaction = (post.reactions || []).find(r => r.user.id === currentUser.id);

    // If toggling off the current reaction
    if (existingReaction && existingReaction.type === type) {
        await updateDoc(postRef, { reactions: arrayRemove(existingReaction) });
        setUserReaction(null);
    } else {
        const newReaction = { user: currentUser, type };
        // If changing reaction, first remove the old one
        if (existingReaction) {
            await updateDoc(postRef, { reactions: arrayRemove(existingReaction) });
        }
        await updateDoc(postRef, { reactions: arrayUnion(newReaction) });
        setUserReaction(type);
    }
    setIsPopoverOpen(false);
  };
  
  const handleLikeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLongPress.current) {
        isLongPress.current = false;
        return;
    }
    handleReaction('like');
  };
  
  const handleLongPress = React.useCallback(() => {
    isLongPress.current = true;
    setIsPopoverOpen(true);
  }, []);

  const handlePointerDown = () => {
    isLongPress.current = false;
    longPressTimer.current = setTimeout(handleLongPress, 1000);
  };

  const handlePointerUp = () => {
    clearTimeout(longPressTimer.current);
  };

  const handleUnlock = () => {
    if (!post.unlockPrice) return;

    if (currentUser.gold >= post.unlockPrice) {
      const newBalance = currentUser.gold - post.unlockPrice;
      // In a real app, this would be a backend call
      appContext.setCurrentUser({ ...currentUser, gold: newBalance });
      // In a real app, creator balance would be updated via a cloud function for security
      
      setIsUnlocked(true);
      setShowUnlockDialog(false);
      toast({ title: 'Post Unlocked!', description: `${post.unlockPrice} 🪙 has been deducted from your balance.` });
    } else {
      toast({
        variant: 'destructive',
        title: 'Insufficient Gold',
        description: `You need ${post.unlockPrice} 🪙 to unlock this post.`,
        action: <Link href="/buy-currency"><Button variant="secondary">Buy Gold</Button></Link>
      });
      setShowUnlockDialog(false);
    }
  };

  const openLightbox = (images: ImagePlaceholder[], startIndex: number) => {
    setLightboxImages(images.map(img => img.imageUrl));
    setLightboxStartIndex(startIndex);
    setIsLightboxOpen(true);
  };
  const closeLightbox = () => setIsLightboxOpen(false);
  
  const postType = post.postType || 'standard';
  
  const reactions = post.reactions || [];
  
  const handleSavePost = () => {
    const wasSaved = isSaved;
    setIsSaved(!wasSaved);

    if (wasSaved) {
        currentUser.savedPostIds = currentUser.savedPostIds?.filter(id => id !== post.id);
        toast({ title: "Post removed from saved." });
    } else {
        currentUser.savedPostIds = [...(currentUser.savedPostIds || []), post.id];
        toast({ title: "Post saved!" });
    }
  }

  const handleSummarize = async () => {
      if (summary) {
          setIsExpanded(true);
          return;
      }
      setIsSummarizing(true);
      try {
          const result = await summarizePost({ postContent: post.content });
          setSummary(result.summary);
      } catch (error) {
          toast({ variant: 'destructive', title: 'Could not summarize post.' });
      } finally {
          setIsSummarizing(false);
      }
  };


  return (
    <>
      <ImageLightbox 
        isOpen={isLightboxOpen}
        images={lightboxImages}
        startIndex={lightboxStartIndex}
        onClose={closeLightbox}
        likeCount={reactions.filter(r => r.type === 'like').length}
        commentCount={post.comments.length}
        isLiked={userReaction === 'like'}
        onLike={() => handleReaction('like')}
        post={post}
        postUrl={postUrl}
      />
       <Dialog open={showUnlockDialog} onOpenChange={setShowUnlockDialog}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Unlock This Post</DialogTitle>
                    <DialogDescription>
                        This post is locked. To view the content, you need to unlock it for <strong>{post.unlockPrice} 🪙</strong>.
                        This amount will be deducted from your Gold balance.
                    </DialogDescription>
                </DialogHeader>
                <div className="text-sm text-muted-foreground">Your current balance: <span className="font-bold">{currentUser.gold} 🪙</span></div>
                <DialogFooter>
                    <Button variant="ghost" onClick={() => setShowUnlockDialog(false)}>Cancel</Button>
                    <Button onClick={handleUnlock}>Confirm & Unlock</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>

       <Card className={cn(
        "rounded-none border-x-0 border-t-0 shadow-none sm:rounded-xl sm:border relative",
        postType !== 'standard' && 'bg-transparent border-0 sm:border-0 sm:bg-card sm:border sm:rounded-xl',
      )}>
        {postType === 'profile_update' && post.images?.[0] ? (
             <div className="p-4">
                <CardHeader className="flex-row items-center gap-3 p-0 mb-4">
                    <Link href={`/profile/${post.author.username}`}>
                        <UserAvatar user={post.author} />
                    </Link>
                    <div className="flex-1">
                        <Link href={`/profile/${post.author.username}`} className="hover:underline">
                            <p className="font-semibold inline-flex items-center">
                                {post.author.name}
                                <VerifiedBadge user={post.author} />
                            </p>
                        </Link>
                        <p className="text-sm text-muted-foreground">updated their profile picture.</p>
                    </div>
                </CardHeader>

                <div className="-mx-4 sm:mx-0 sm:rounded-lg overflow-hidden border-y sm:border">
                     <div className="relative aspect-square w-full">
                        <Image
                            src={post.images[0].imageUrl}
                            alt="New profile picture"
                            fill
                            className="object-cover"
                            data-ai-hint={post.images[0].imageHint}
                        />
                    </div>
                </div>
                 <PostFooter post={post} reactions={reactions} onReaction={handleReaction} userReaction={userReaction} onLikeClick={handleLikeClick} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} postUrl={postUrl} isOwnPost={isOwnPost} onBoost={onBoostPost} onSave={handleSavePost} isSaved={isSaved} isPopoverOpen={isPopoverOpen} setIsPopoverOpen={setIsPopoverOpen} />
            </div>
        ) : postType === 'cover_update' && post.images?.[0] ? (
             <div className="p-4">
                <div className="flex items-center gap-3 text-sm text-muted-foreground mb-4">
                    <UserAvatar user={post.author}/>
                    <p>
                        <Link href={`/profile/${post.author.username}`} className="font-bold text-foreground hover:underline inline-flex items-center">
                            {post.author.name}
                            <VerifiedBadge user={post.author} />
                        </Link>
                        {' '}updated their cover photo.
                    </p>
                </div>
                <div className="relative aspect-video w-full rounded-lg overflow-hidden border">
                    {!isFreeMode ? (
                        <Image
                            src={post.images[0].imageUrl}
                            alt="New cover photo"
                            fill
                            className="object-cover"
                            data-ai-hint={post.images[0].imageHint}
                        />
                    ) : (
                         <div className="w-full h-full bg-muted flex items-center justify-center">
                            <ImageIcon className="w-16 h-16 text-muted-foreground"/>
                        </div>
                    )}
                </div>
                 <PostFooter post={post} reactions={reactions} onReaction={handleReaction} userReaction={userReaction} onLikeClick={handleLikeClick} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} postUrl={postUrl} isOwnPost={isOwnPost} onBoost={onBoostPost} onSave={handleSavePost} isSaved={isSaved} isPopoverOpen={isPopoverOpen} setIsPopoverOpen={setIsPopoverOpen} />
            </div>
        ) : hasBackground ? (
            <div
              className={cn(
                  'relative w-full flex flex-col justify-between p-4 sm:rounded-lg overflow-hidden min-h-[350px]',
                  post.background?.startsWith('bg-gradient') ? post.background : '',
              )}
              style={{ backgroundImage: post.background?.startsWith('https') ? `url(${post.background})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}
            >
              <div className="absolute inset-0 bg-black/20" />
              <header className="relative flex-row items-center gap-3 flex z-10">
                  <Link href={`/profile/${post.author.username}`}>
                      <UserAvatar user={post.author} />
                  </Link>
                  <div className="flex-1">
                    <Link href={`/profile/${post.author.username}`} className="hover:underline">
                      <p className={cn("font-semibold inline-flex items-center text-white/90")}>
                          {post.author.name}
                          <VerifiedBadge user={post.author} />
                          {post.coAuthors && post.coAuthors.length > 0 && (
                              <span className={cn("ml-1 font-normal text-white/70")}>
                                  with {post.coAuthors.map(author => author.name).join(', ')}
                              </span>
                          )}
                      </p>
                    </Link>
                    <p className={cn("text-xs text-white/70")}>{post.createdAt}</p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className={cn("h-9 w-9 text-white/90 hover:bg-white/20 hover:text-white")}>
                          <MoreHorizontal className="h-5 w-5" />
                      </Button>
                    </DropdownMenuTrigger>
                     <DropdownMenuContent>
                        {isOwnPost ? (
                            <BoostPostDialog post={post} onBoost={onBoostPost} user={currentUser}>
                                <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Boost Post</DropdownMenuItem>
                            </BoostPostDialog>
                        ) : (
                            <>
                                <DropdownMenuItem>Follow {post.author.name}</DropdownMenuItem>
                                <DropdownMenuItem>Mute post</DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem><ShieldX className="mr-2 h-4 w-4" /> Block user</DropdownMenuItem>
                                <DropdownMenuItem><AlertTriangle className="mr-2 h-4 w-4" /> Report post</DropdownMenuItem>
                            </>
                        )}
                    </DropdownMenuContent>
                  </DropdownMenu>
              </header>
              <div className="relative flex-1 flex items-center justify-center">
                <p className={cn("text-center text-2xl font-bold p-6 text-white drop-shadow-md")}>{post.content}</p>
              </div>
               <div className="relative z-10">
                <PostFooter post={post} reactions={reactions} onReaction={handleReaction} userReaction={userReaction} onLikeClick={handleLikeClick} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} postUrl={postUrl} isOwnPost={isOwnPost} isBackgroundPost onBoost={onBoostPost} onSave={handleSavePost} isSaved={isSaved} isPopoverOpen={isPopoverOpen} setIsPopoverOpen={setIsPopoverOpen} />
               </div>
            </div>
        ) : (
          <>
            <CardHeader className="flex-row items-center gap-3 p-4">
              <Link href={`/profile/${post.author.username}`}>
                  <UserAvatar user={post.author} />
              </Link>
              <div className="flex-1">
                <Link href={`/profile/${post.author.username}`} className="hover:underline">
                    <p className="font-semibold inline-flex items-center">
                      {post.author.name}
                      <VerifiedBadge user={post.author} />
                      {post.coAuthors && post.coAuthors.length > 0 && (
                          <span className="ml-1 font-normal text-muted-foreground">
                              with {post.coAuthors.map(author => author.name).join(', ')}
                          </span>
                      )}
                    </p>
                </Link>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <p>{post.createdAt}</p>
                  {post.isPinned && <Pin className="w-3 h-3" />}
                  {isOwnPost && post.isBoosted && <span className="text-primary font-bold flex items-center gap-1"><TrendingUp className="h-3 w-3"/>Boosted</span>}
                  {post.isSponsored && <Badge variant="secondary" className="gap-1 text-purple-600 border-purple-200"><Megaphone className="h-3 w-3"/>Sponsored</Badge>}
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                      <MoreHorizontal className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    {isOwnPost ? (
                        <BoostPostDialog post={post} onBoost={onBoostPost} user={currentUser}>
                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Boost Post</DropdownMenuItem>
                        </BoostPostDialog>
                    ) : (
                        <>
                            <DropdownMenuItem>Follow {post.author.name}</DropdownMenuItem>
                            <DropdownMenuItem>Mute post</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem><ShieldX className="mr-2 h-4 w-4" /> Block user</DropdownMenuItem>
                            <DropdownMenuItem><AlertTriangle className="mr-2 h-4 w-4" /> Report post</DropdownMenuItem>
                        </>
                    )}
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            
            <CardContent className="px-4 pb-2 pt-0">
               {renderContent(post.content, isExpanded, handleSummarize)}

              {isSummarizing && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground my-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>AI is summarizing...</span>
                </div>
              )}

              {summary && !isExpanded && (
                  <Alert className="my-2">
                      <FileText className="h-4 w-4" />
                      <AlertDescription>
                          {summary}
                          <button onClick={() => setIsExpanded(true)} className="font-bold hover:underline ml-1">Read full post</button>
                      </AlertDescription>
                  </Alert>
              )}

              {post.video && (
                  <div className="relative -mx-4 sm:mx-0 sm:rounded-lg overflow-hidden border-y sm:border">
                      {isFreeMode ? (
                          <div className="aspect-video w-full bg-muted flex flex-col items-center justify-center text-center p-4">
                              <Video className="w-12 h-12 text-muted-foreground mb-2"/>
                              <p className="font-semibold">Turn off Free mode to see video</p>
                          </div>
                      ) : (
                          <video src={post.video} className="w-full" controls playsInline />
                      )}
                  </div>
              )}

              {post.images && post.images.length > 0 && (
                <div className="-mx-4 sm:mx-0 sm:rounded-lg overflow-hidden border-y sm:border">
                  {isFreeMode ? (
                      <div className="aspect-video w-full bg-muted flex flex-col items-center justify-center text-center p-4">
                          <ImageIcon className="w-12 h-12 text-muted-foreground mb-2"/>
                           <p className="font-semibold">Turn off Free mode to see photo</p>
                      </div>
                  ) : (
                    <ImageGrid images={post.images} onImageClick={(index) => openLightbox(post.images || [], index)} />
                  )}
                </div>
              )}

              {post.poll && (
                  <PollDisplay poll={post.poll} postId={post.id} />
              )}
              
              {post.linkPreview && (
                  isFreeMode ? (
                      <a href={post.linkPreview.url} target="_blank" rel="noopener noreferrer" className="mt-4 block rounded-lg border p-4 hover:bg-accent">
                          <p className="font-semibold">{post.linkPreview.title}</p>
                          <p className="text-sm text-primary hover:underline">{post.linkPreview.url}</p>
                      </a>
                  ) : (
                    <LinkPreviewCard preview={post.linkPreview} />
                  )
              )}
            </CardContent>

            <PostFooter post={post} reactions={reactions} onReaction={handleReaction} userReaction={userReaction} onLikeClick={handleLikeClick} onPointerDown={handlePointerDown} onPointerUp={handlePointerUp} postUrl={postUrl} isOwnPost={isOwnPost} onBoost={onBoostPost} onSave={handleSavePost} isSaved={isSaved} isPopoverOpen={isPopoverOpen} setIsPopoverOpen={setIsPopoverOpen} />
          </>
        )}
        {isLocked && !isFreeMode && (
            <div className="absolute inset-0 bg-background/80 backdrop-blur-md flex flex-col items-center justify-center text-center p-8">
                <Lock className="h-16 w-16 text-muted-foreground mb-4"/>
                <h3 className="text-xl font-bold">This post is locked</h3>
                <p className="text-muted-foreground">Unlock this post to view its content.</p>
                <Button className="mt-6" onClick={() => setShowUnlockDialog(true)}>
                    <Unlock className="mr-2 h-4 w-4"/>
                    Unlock for {post.unlockPrice} 🪙
                </Button>
            </div>
        )}
      </Card>
    </>
  );
}

function PostFooter({ post, reactions, onReaction, userReaction, onLikeClick, onPointerDown, onPointerUp, postUrl, isOwnPost, isBackgroundPost, onBoost, onSave, isSaved, isPopoverOpen, setIsPopoverOpen }: { post: Post, reactions: PostReaction[], onReaction: (type: PostReaction['type']) => void; userReaction: PostReaction['type'] | null, onLikeClick: (e: React.MouseEvent) => void; onPointerDown: () => void; onPointerUp: () => void; postUrl: string, isOwnPost: boolean, isBackgroundPost?: boolean, onBoost: () => void; onSave: () => void, isSaved: boolean; isPopoverOpen: boolean; setIsPopoverOpen: (open: boolean) => void; }) {
    const appContext = React.useContext(AppContext);
    if (!appContext) return null;
    const { currentUser } = appContext;
    
    const canGift = post.author.followers > 1000 && !isOwnPost;
    
    let gridCols = 'grid-cols-4';
    if (canGift && isOwnPost) gridCols = 'grid-cols-5';
    if (canGift && !isOwnPost) gridCols = 'grid-cols-5';
    if (!canGift && isOwnPost) gridCols = 'grid-cols-4';
    if (!canGift && !isOwnPost) gridCols = 'grid-cols-4';


    const getEmojiForReaction = (type: PostReaction['type']) => {
        return reactionOptions.find(r => r.type === type)?.emoji || '❤️';
    }

    const mainReaction = userReaction ? getEmojiForReaction(userReaction) : '❤️';
    const mainReactionComponent = userReaction ? <span className="text-lg">{mainReaction}</span> : <Heart className={cn("h-5 w-5", userReaction === 'like' && "fill-current text-red-500")} />;

    return (
        <CardFooter className="flex-col items-start gap-2 p-4 pt-2">
            <div className={cn("flex w-full items-center justify-between text-sm", isBackgroundPost ? "text-white/80" : "text-muted-foreground")}>
                <div className="flex items-center gap-1">
                    <ReactionsDialog post={post} reactions={reactions}>
                          <button className="flex items-center gap-1 hover:underline">
                              {reactions.length > 0 && (
                                <div className={cn("flex items-center -space-x-1")}>
                                    {[...new Set(reactions.map(r => r.type))].slice(0,3).map(type => (
                                        <div key={type} className={cn("p-0.5 rounded-full text-sm", isBackgroundPost ? 'bg-black/50' : 'bg-background')}>
                                            {getEmojiForReaction(type)}
                                        </div>
                                    ))}
                                </div>
                              )}
                              <span>{formatNumber(reactions.length)}</span>
                          </button>
                    </ReactionsDialog>
                </div>
                 <div className="flex items-center gap-4">
                    <CommentsSheet post={post}>
                      <button className="hover:underline">{formatNumber(post.comments.length)} comments</button>
                    </CommentsSheet>
                    <ShareDialog post={post} postUrl={postUrl}>
                      <button className="hover:underline">{formatNumber(post.shares)} shares</button>
                    </ShareDialog>
                </div>
            </div>
            <Separator className={cn(isBackgroundPost ? "bg-white/20" : "")}/>
            <div className={cn("grid w-full", gridCols)}>
                  <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                    <PopoverTrigger asChild>
                        <div 
                          className="w-full"
                          onPointerDown={onPointerDown} 
                          onPointerUp={onPointerUp} 
                          onContextMenu={(e) => e.preventDefault()}
                        >
                            <ActionButton onClick={onLikeClick} className={cn(userReaction && `text-primary`)}>
                               {mainReactionComponent}
                            </ActionButton>
                        </div>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-1 rounded-full">
                        <div className="flex gap-1">
                            {reactionOptions.map(r => (
                                <button key={r.type} onClick={() => onReaction(r.type)} className="text-2xl p-2 rounded-full hover:bg-accent transition-transform hover:scale-125">
                                    {r.emoji}
                                </button>
                            ))}
                        </div>
                    </PopoverContent>
                  </Popover>
                  <CommentsSheet post={post}>
                    <div role="button" className="w-full">
                       <ActionButton icon={MessageCircle} />
                    </div>
                  </CommentsSheet>
                  {canGift && !isOwnPost && (
                     <GiftingDialog currentUser={currentUser!} creator={post.author}>
                        <div role="button" className="w-full">
                           <ActionButton icon={Gift} />
                        </div>
                    </GiftingDialog>
                  )}
                  {isOwnPost && (
                    <BoostPostDialog post={post} onBoost={onBoost} user={currentUser!}>
                        <div role="button" className="w-full">
                           <ActionButton icon={TrendingUp} />
                        </div>
                    </BoostPostDialog>
                  )}
                  <ShareDialog post={post} postUrl={postUrl}>
                    <div role="button" className="w-full">
                      <ActionButton icon={Share2} />
                    </div>
                  </ShareDialog>
                  <ActionButton icon={Bookmark} onClick={onSave} isSaved={isSaved} />
              </div>
        </CardFooter>
    );
}

function ImageGrid({ images, onImageClick }: { images: ImagePlaceholder[]; onImageClick: (index: number) => void; }) {
  const count = images.length;

  const renderImage = (image: ImagePlaceholder, index: number, className?: string) => (
    <button key={image.id} className={cn("relative w-full h-full", className)} onClick={() => onImageClick(index)}>
      <Image
        src={image.imageUrl}
        alt={image.description}
        fill
        className="object-cover hover:opacity-90 transition-opacity"
        data-ai-hint={image.imageHint}
      />
    </button>
  );

  if (count === 1) {
    return renderImage(images[0], 0, "aspect-video");
  }

  if (count === 2) {
    return (
      <div className="grid grid-cols-2 gap-0.5" style={{aspectRatio: '16/9'}}>
        {images.map((img, i) => renderImage(img, i))}
      </div>
    );
  }

  if (count === 3) {
    return (
       <div className="grid grid-rows-2 grid-cols-2 gap-0.5" style={{aspectRatio: '4/3'}}>
        {renderImage(images[0], 0, "row-span-2 col-span-1")}
        {renderImage(images[1], 1, "col-span-1 row-span-1")}
        {renderImage(images[2], 2, "col-span-1 row-span-1")}
      </div>
    );
  }

  if (count === 4) {
    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-0.5" style={{aspectRatio: '1/1'}}>
        {images.slice(0, 4).map((img, i) => renderImage(img, i))}
      </div>
    );
  }

  // Layout for 5+ images
  if (count >= 5) {
      return (
        <div className="grid grid-cols-2 grid-rows-2 gap-0.5" style={{ aspectRatio: '1/1' }}>
            {renderImage(images[0], 0)}
            {renderImage(images[1], 1)}
            {renderImage(images[2], 2)}
            <div className="relative">
                {renderImage(images[3], 3)}
                <button className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-2xl font-bold cursor-pointer" onClick={() => onImageClick(3)}>
                    +{count - 4}
                </button>
            </div>
        </div>
      )
  }

  return null;
}


function PollDisplay({ poll, postId }: { poll: Poll; postId: string }) {
  const [selectedOption, setSelectedOption] = React.useState<string | null>(null);
  const [voted, setVoted] = React.useState(false);
  const totalVotes = poll.totalVotes + (voted ? 1 : 0);

  const handleVote = () => {
    if (selectedOption) {
      setVoted(true);
    }
  };

  const handleOptionChange = (value: string) => {
    setSelectedOption(value);
  };

  return (
    <div className="mt-4 rounded-lg border p-4">
      <h3 className="font-semibold">{poll.question}</h3>
      <RadioGroup
        value={selectedOption || undefined}
        onValueChange={handleOptionChange}
        className="mt-3 space-y-2"
        disabled={voted}
      >
        {poll.options.map((option, index) => {
          const isSelected = selectedOption === option.text;
          const voteCount = option.votes + (voted && isSelected ? 1 : 0);
          const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          
          return (
            <div key={index}>
              {voted ? (
                <div className="flex items-center justify-between text-sm">
                  <p className={cn(isSelected && 'font-bold')}>{option.text}</p>
                  <p className={cn(isSelected && 'font-bold')}>{percentage}%</p>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value={option.text} id={`poll-option-${postId}-${index}`} />
                  <Label htmlFor={`poll-option-${postId}-${index}`} className="flex-1 cursor-pointer">{option.text}</Label>
                </div>
              )}
              {voted && (
                <div className="relative mt-1 h-2 rounded-full bg-secondary">
                  <div
                    className="absolute h-2 rounded-full bg-primary"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </RadioGroup>
      <div className="mt-4 text-xs text-muted-foreground">
        <p>{totalVotes} votes</p>
      </div>
       {!voted && (
        <Button onClick={handleVote} className="mt-3 w-full" disabled={!selectedOption}>
          Vote
        </Button>
      )}
       {voted && (
        <Button variant="outline" onClick={() => {setVoted(false); setSelectedOption(null);}} className="mt-3 w-full" >
          Change Vote
        </Button>
      )}
    </div>
  );
}


function ActionButton({ icon: Icon, isSaved, children, ...props }: { icon?: React.ElementType, children?: React.ReactNode, isSaved?: boolean } & React.ComponentProps<typeof Button>) {
  const isToggled = isSaved !== undefined ? isSaved : false;
  return (
    <Button 
      variant="ghost" 
      className={cn(
        "w-full text-muted-foreground hover:text-foreground",
        (props.className || '').includes('text-primary') && 'text-primary font-bold',
         isToggled && "text-primary font-bold"
      )}
      {...props}
    >
      {Icon && <Icon className={cn("h-5 w-5", isToggled && "fill-current")} />}
      {children}
    </Button>
  );
}

function LinkPreviewCard({ preview }: { preview: LinkPreview }) {
  return (
    <a href={preview.url} target="_blank" rel="noopener noreferrer" className="mt-4 block rounded-lg border overflow-hidden hover:bg-accent transition-colors">
      <div className="flex flex-col sm:flex-row">
        <div className="relative w-full sm:w-1/3 aspect-video sm:aspect-square">
           <Image
            src={preview.image.imageUrl}
            alt={preview.title}
            fill
            className="object-cover"
            data-ai-hint={preview.image.imageHint}
          />
        </div>
        <div className="p-4 flex-1">
          <p className="text-sm font-semibold">{preview.title}</p>
          <p className="text-xs text-muted-foreground line-clamp-2">{preview.description}</p>
          <p className="text-xs text-muted-foreground mt-2 uppercase">{new URL(preview.url).hostname}</p>
        </div>
      </div>
    </a>
  );
}

