
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { AppContext } from '@/context/app-context';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutDashboard, Users, ShieldCheck, Banknote, Signal, Loader2, Pencil, Check, X, AlertTriangle, TrendingUp, Bot, Bug, ShieldAlert, Headset, KeyRound, Mail, ShieldQuestion, FileText } from 'lucide-react';
import { type User, type Post, type PurchaseRequest, type PayoutRequest, type SupportTicket } from '@/lib/data';
import { getUsers, updateUser } from '@/services/userService';
import { getPostsForModeration, updatePost } from '@/services/postService';
import { getPurchaseRequests, approvePurchaseRequest, rejectPurchaseRequest, getPayoutRequests, approvePayoutRequest, rejectPayoutRequest } from '@/services/monetizationService';
import { useToast } from '@/hooks/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { UserAvatar } from '@/components/user-avatar';
import { VerifiedBadge } from '@/components/verified-badge';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { formatDistanceToNow } from 'date-fns';
import Image from 'next/image';
import { getApiCostSummary, type ApiCostSummary } from '@/ai/flows/get-api-costs';
import { databases, Query, DATABASE_ID, ADMIN_ALERTS_COLLECTION_ID, ERROR_LOGS_COLLECTION_ID, SUPPORT_TICKETS_COLLECTION_ID, USERS_COLLECTION_ID, POSTS_COLLECTION_ID, TRANSACTIONS_COLLECTION_ID } from '@/lib/appwrite';
import { cn, formatNumber } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { auditTransactions } from '@/ai/flows/audit-transactions-flow';
import { diagnoseError } from '@/ai/flows/diagnose-error-flow';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { updateTicket } from '@/services/supportService';
import { saveAdminId, requestAdminOtp, verifyAdminOtp } from '@/services/adminAuthService';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';

// --- Overview Component ---
function StatCard({ title, value, icon: Icon }: { title: string, value: string, icon: React.ElementType }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
            </CardContent>
        </Card>
    );
}

function OverviewTab() {
  const [stats, setStats] = React.useState({ totalUsers: 0, totalPosts: 0, totalTransactions: 0 });
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    const fetchStats = async () => {
      try {
        const [users, posts, transactions] = await Promise.all([
            databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID, [Query.limit(0)]),
            databases.listDocuments(DATABASE_ID, POSTS_COLLECTION_ID, [Query.limit(0)]),
            databases.listDocuments(DATABASE_ID, TRANSACTIONS_COLLECTION_ID, [Query.limit(0)])
        ]);
        
        setStats({
          totalUsers: users.total,
          totalPosts: posts.total,
          totalTransactions: transactions.total,
        });
      } catch (error) {
        console.error("Failed to fetch overview stats", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }
  
  // Mock some data for demonstration
  const activeUsers = Math.floor(stats.totalUsers * 0.15); 
  const totalRevenue = (stats.totalTransactions * 0.5).toFixed(2);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <StatCard title="Total Users" value={formatNumber(stats.totalUsers)} icon={Users} />
      <StatCard title="Total Posts" value={formatNumber(stats.totalPosts)} icon={FileText} />
      <StatCard title="Total Revenue (Est.)" value={`$${formatNumber(parseFloat(totalRevenue))}`} icon={Banknote} />
      <StatCard title="Active Users (24h)" value={formatNumber(activeUsers)} icon={TrendingUp} />
    </div>
  );
}


// --- User Management Component ---
function UserManagementTab() {
  const [users, setUsers] = React.useState<User[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [selectedUser, setSelectedUser] = React.useState<User | null>(null);
  const [isEditRoleOpen, setIsEditRoleOpen] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    setIsLoading(true);
    getUsers()
      .then(fetchedUsers => {
        setUsers(fetchedUsers.sort((a, b) => (a.isSuperAdmin ? -1 : 1)));
      })
      .catch(() => {
        toast({ variant: 'destructive', title: 'Failed to load users.' });
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [toast]);

  const handleOpenEditRole = (user: User) => {
    setSelectedUser(user);
    setIsEditRoleOpen(true);
  };

  const handleRoleChange = async (newRole: 'moderator' | 'financial' | 'support' | 'none') => {
    if (!selectedUser) return;

    const roleToSet = newRole === 'none' ? null : newRole;

    try {
      // An admin role automatically grants verification.
      await updateUser(selectedUser.id, { adminRole: roleToSet || undefined, isVerified: !!roleToSet });
      setUsers(prevUsers => 
        prevUsers.map(u => 
          u.id === selectedUser.id ? { ...u, adminRole: roleToSet || undefined, isVerified: !!roleToSet } : u
        )
      );
      toast({ title: 'User role updated successfully!' });
      setIsEditRoleOpen(false);
      setSelectedUser(null);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Failed to update role.' });
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>User Management</CardTitle>
        <CardDescription>View, manage, and assign roles to users.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>User</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {users.map(user => (
              <TableRow key={user.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <UserAvatar user={user} className="h-10 w-10" />
                    <div>
                      <p className="font-medium flex items-center">{user.name} <VerifiedBadge user={user} /></p>
                      <p className="text-sm text-muted-foreground">@{user.username}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>
                  {user.isSuperAdmin ? (
                    <Badge variant="destructive">Super Admin</Badge>
                  ) : user.adminRole ? (
                    <Badge variant="secondary" className="capitalize">{user.adminRole}</Badge>
                  ) : (
                    <span className="text-muted-foreground">User</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  {!user.isSuperAdmin && (
                    <Button variant="ghost" size="sm" onClick={() => handleOpenEditRole(user)}>
                      <Pencil className="h-4 w-4 mr-2" /> Edit Role
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Dialog open={isEditRoleOpen} onOpenChange={setIsEditRoleOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Role for {selectedUser?.name}</DialogTitle>
              <DialogDescription>Assign an administrative role to grant special permissions.</DialogDescription>
            </DialogHeader>
            <div className="py-4">
              <Select
                defaultValue={selectedUser?.adminRole || 'none'}
                onValueChange={(value) => handleRoleChange(value as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">User (No Role)</SelectItem>
                  <SelectItem value="moderator">Moderator</SelectItem>
                  <SelectItem value="financial">Financial</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}

// --- Content Moderation Component ---
function ContentModerationTab() {
  const [posts, setPosts] = React.useState<Post[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();

  React.useEffect(() => {
    setIsLoading(true);
    getPostsForModeration()
      .then(setPosts)
      .catch(() => {
        toast({ variant: 'destructive', title: 'Failed to load posts for review.' });
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [toast]);
  
  const handleReview = async (postId: string, status: 'published' | 'rejected') => {
      try {
        await updatePost(postId, { status });
        setPosts(prev => prev.filter(p => p.id !== postId));
        toast({ title: `Post has been ${status === 'published' ? 'approved' : 'rejected'}.`});
      } catch (error) {
        toast({ variant: 'destructive', title: 'Failed to update post status.' });
      }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }
  
  return (
    <Card>
        <CardHeader>
            <CardTitle>Content Moderation</CardTitle>
            <CardDescription>Review posts that have been flagged as potentially violating community guidelines.</CardDescription>
        </CardHeader>
        <CardContent>
            {posts.length > 0 ? (
                <div className="space-y-4">
                    {posts.map(post => (
                        <Card key={post.id} className="p-4">
                            <div className="flex items-start gap-4">
                                <UserAvatar user={post.author} />
                                <div className="flex-1">
                                    <div className="flex items-center gap-2">
                                       <p className="font-semibold">{post.author.name}</p>
                                       <p className="text-sm text-muted-foreground">@{post.author.username} · {formatDistanceToNow(post.createdAt, { addSuffix: true })}</p>
                                    </div>
                                    <Alert variant="destructive" className="my-2">
                                        <AlertTriangle className="h-4 w-4" />
                                        <AlertTitle>Post Flagged for Review</AlertTitle>
                                        <AlertDescription>This content may violate community guidelines. Please review and take action.</AlertDescription>
                                    </Alert>
                                    <p className="mt-2 whitespace-pre-wrap">{post.content}</p>
                                    {post.images && post.images.length > 0 && (
                                        <div className="mt-2">
                                            <Image src={post.images[0].imageUrl} alt="Post image" width={200} height={200} className="rounded-lg object-cover" />
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-4">
                                <Button variant="destructive" onClick={() => handleReview(post.id, 'rejected')}>
                                    <X className="mr-2 h-4 w-4"/> Reject
                                </Button>
                                <Button variant="secondary" onClick={() => handleReview(post.id, 'published')}>
                                    <Check className="mr-2 h-4 w-4"/> Approve
                                </Button>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                <div className="text-center p-8 border-2 border-dashed rounded-lg">
                    <p className="font-semibold">Queue is clear!</p>
                    <p className="text-muted-foreground">There are no posts to review at this time.</p>
                </div>
            )}
        </CardContent>
    </Card>
  )
}

// --- Financial Management Component ---
function FinancialsTab() {
  return (
    <Tabs defaultValue="purchases" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="purchases">Purchase Requests</TabsTrigger>
        <TabsTrigger value="payouts">Payout Requests</TabsTrigger>
      </TabsList>
      <TabsContent value="purchases" className="mt-6">
        <PurchaseRequestsList />
      </TabsContent>
      <TabsContent value="payouts" className="mt-6">
        <PayoutRequestsList />
      </TabsContent>
    </Tabs>
  );
}

function PurchaseRequestsList() {
    const [requests, setRequests] = React.useState<PurchaseRequest[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
    const { toast } = useToast();

    const fetchRequests = React.useCallback(() => {
        setIsLoading(true);
        getPurchaseRequests()
        .then(setRequests)
        .catch(() => toast({ variant: 'destructive', title: 'Failed to load purchase requests.'}))
        .finally(() => setIsLoading(false));
    }, [toast]);

    React.useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleApprove = async (req: PurchaseRequest) => {
        try {
        await approvePurchaseRequest(req.id, req.user.id, req.transaction.currency!, req.transaction.amount!, req.transaction.transactionCode);
        toast({ title: 'Purchase Approved', description: `${req.user.name} has received ${req.transaction.amount} ${req.transaction.currency}.`});
        fetchRequests(); // Refresh list
        } catch (e) {
        toast({ variant: 'destructive', title: 'Approval Failed'});
        }
    };

    const handleReject = async (req: PurchaseRequest) => {
        try {
        await rejectPurchaseRequest(req.id, req.user.id, req.transaction.transactionCode);
        toast({ variant: 'destructive', title: 'Purchase Rejected' });
        fetchRequests(); // Refresh list
        } catch(e) {
        toast({ variant: 'destructive', title: 'Rejection Failed' });
        }
    };
  
  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Purchase Requests</CardTitle>
        <CardDescription>Review and approve/reject user currency purchases.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Package</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {requests.map(req => (
                    <TableRow key={req.id}>
                        <TableCell>
                            <div className="flex items-center gap-3">
                                <UserAvatar user={req.user} className="h-10 w-10" />
                                <div>
                                    <p className="font-medium flex items-center">{req.user.name}</p>
                                    <p className="text-sm text-muted-foreground">@{req.user.username}</p>
                                </div>
                            </div>
                        </TableCell>
                        <TableCell>{req.transaction.package}</TableCell>
                        <TableCell className="font-bold">{req.transaction.amount} {req.transaction.currency === 'gold' ? '🪙' : '💎'}</TableCell>
                        <TableCell>{req.transaction.price}</TableCell>
                        <TableCell>{formatDistanceToNow(new Date(req.timestamp), { addSuffix: true })}</TableCell>
                        <TableCell className="space-x-2">
                             <Button variant="outline" size="sm" onClick={() => setSelectedImage(req.screenshot)}>View Proof</Button>
                             <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleReject(req)}>
                                <X className="h-4 w-4" />
                             </Button>
                             <Button variant="ghost" size="icon" className="text-green-600 hover:bg-green-500/10 hover:text-green-600" onClick={() => handleApprove(req)}>
                                <Check className="h-4 w-4" />
                            </Button>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
        {requests.length === 0 && (
          <div className="text-center p-8 border-2 border-dashed rounded-lg mt-4">
              <p className="font-semibold">All clear!</p>
              <p className="text-muted-foreground">There are no pending purchase requests.</p>
          </div>
        )}

        <Dialog open={!!selectedImage} onOpenChange={(open) => !open && setSelectedImage(null)}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Payment Screenshot</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                    <Image src={selectedImage || ''} alt="Payment proof" width={800} height={800} className="w-full h-auto object-contain rounded-md"/>
                </div>
            </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}

function PayoutRequestsList() {
    const [requests, setRequests] = React.useState<PayoutRequest[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const { toast } = useToast();

    const fetchRequests = React.useCallback(() => {
        setIsLoading(true);
        getPayoutRequests()
        .then(setRequests)
        .catch(() => toast({ variant: 'destructive', title: 'Failed to load payout requests.'}))
        .finally(() => setIsLoading(false));
    }, [toast]);

    React.useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleApprove = async (req: PayoutRequest) => {
        try {
            await approvePayoutRequest(req.id);
            toast({ title: 'Payout Approved', description: `Request for ${req.user.name} has been marked as completed.`});
            fetchRequests();
        } catch (e) {
            toast({ variant: 'destructive', title: 'Approval Failed'});
        }
    };

    const handleReject = async (req: PayoutRequest) => {
        try {
            await rejectPayoutRequest(req.id);
            toast({ variant: 'destructive', title: 'Payout Rejected', description: `Request has been rejected and funds returned to ${req.user.name}.` });
            fetchRequests();
        } catch(e) {
            toast({ variant: 'destructive', title: 'Rejection Failed' });
        }
    };
  
  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Payout Requests</CardTitle>
        <CardDescription>Review and approve/reject creator payout requests.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Account</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {requests.map(req => (
                    <TableRow key={req.id}>
                        <TableCell>
                            <div className="flex items-center gap-3">
                                <UserAvatar user={req.user} className="h-10 w-10" />
                                <div>
                                    <p className="font-medium flex items-center">{req.user.name}</p>
                                    <p className="text-sm text-muted-foreground">@{req.user.username}</p>
                                </div>
                            </div>
                        </TableCell>
                        <TableCell className="font-bold">{req.amount} {req.platformCurrency === 'gold' ? '🪙' : '💎'}</TableCell>
                        <TableCell className="capitalize">{req.provider}</TableCell>
                        <TableCell>
                            <p>{req.accountName}</p>
                            <p className="text-xs text-muted-foreground">{req.accountNumber}</p>
                        </TableCell>
                        <TableCell>{formatDistanceToNow(new Date(req.timestamp), { addSuffix: true })}</TableCell>
                        <TableCell className="text-right space-x-2">
                             <Button variant="destructive" size="sm" onClick={() => handleReject(req)}>
                                <X className="h-4 w-4 mr-2" /> Reject
                             </Button>
                             <Button variant="secondary" size="sm" onClick={() => handleApprove(req)}>
                                <Check className="h-4 w-4 mr-2" /> Approve
                            </Button>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
        {requests.length === 0 && (
          <div className="text-center p-8 border-2 border-dashed rounded-lg mt-4">
              <p className="font-semibold">All clear!</p>
              <p className="text-muted-foreground">There are no pending payout requests.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

// --- API Costs Component ---
function ApiCostsTab() {
  const [summary, setSummary] = React.useState<ApiCostSummary | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();

  React.useEffect(() => {
    getApiCostSummary()
      .then(setSummary)
      .catch(() => toast({ variant: 'destructive', title: 'Failed to load cost summary.' }))
      .finally(() => setIsLoading(false));
  }, [toast]);
  
  const formatCurrency = (value: number) => {
    return `$${value.toFixed(4)}`;
  }

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>API Cost Monitoring</CardTitle>
        <CardDescription>Real-time estimates of your spending across integrated services.</CardDescription>
      </CardHeader>
      <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <CostCard title="Total Spend" today={summary?.today.Total} month={summary?.thisMonth.Total} format={formatCurrency} isTotal />
        <CostCard title="Anthropic" today={summary?.today['Anthropic']} month={summary?.thisMonth['Anthropic']} format={formatCurrency} />
        <CostCard title="Appwrite" today={summary?.today.Appwrite} month={summary?.thisMonth.Appwrite} format={formatCurrency} />
      </CardContent>
    </Card>
  );
}

function CostCard({ title, today, month, format, isTotal }: { title: string, today?: number, month?: number, format: (val: number) => string, isTotal?: boolean }) {
    return (
        <Card className={cn(isTotal && "bg-primary/10 border-primary")}>
            <CardHeader className="pb-2">
                <CardTitle className="text-lg">{title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <div>
                    <p className="text-3xl font-bold">{format(today ?? 0)}</p>
                    <p className="text-sm text-muted-foreground">Today's Estimate</p>
                </div>
                 <div>
                    <p className="text-xl font-semibold">{format(month ?? 0)}</p>
                    <p className="text-xs text-muted-foreground">This Month's Estimate</p>
                </div>
            </CardContent>
        </Card>
    );
}

// --- Security Audit Component ---
function SecurityAuditTab() {
  const [alerts, setAlerts] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isAuditing, setIsAuditing] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    const alertsQuery = [Query.orderDesc('timestamp')];
    const unsubscribe = databases.client.subscribe(`databases.${DATABASE_ID}.collections.${ADMIN_ALERTS_COLLECTION_ID}.documents`, (response) => {
        // Real-time update logic
        const newAlert = { id: response.payload.$id, ...response.payload };
        setAlerts(prev => [newAlert, ...prev]);
    });

    databases.listDocuments(DATABASE_ID, ADMIN_ALERTS_COLLECTION_ID, alertsQuery).then(response => {
        setAlerts(response.documents.map(doc => ({ id: doc.$id, ...doc.data() })));
        setIsLoading(false);
    }).catch(error => {
        console.error("Error fetching admin alerts:", error);
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleRunAudit = async () => {
    setIsAuditing(true);
    toast({ title: 'AI Audit Started', description: 'Analyzing recent transactions for suspicious activity...' });
    try {
      const result = await auditTransactions();
      toast({ title: 'Audit Complete', description: `${result.findings.length} new suspicious patterns found and logged.` });
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Audit Failed', description: error.message });
    } finally {
      setIsAuditing(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Transaction Auditor</CardTitle>
        <CardDescription>Detect suspicious financial activity using AI.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button onClick={handleRunAudit} disabled={isAuditing}>
          {isAuditing ? <Loader2 className="animate-spin mr-2" /> : <Bot className="mr-2" />}
          Run Hourly Transaction Audit
        </Button>
        <Separator className="my-6" />
        <h3 className="font-semibold mb-4">Recent Alerts</h3>
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>
          ) : alerts.length > 0 ? (
            alerts.map(alert => (
              <Alert key={alert.id} variant={alert.severity === 'high' ? 'destructive' : 'default'}>
                <ShieldAlert className="h-4 w-4" />
                <AlertTitle className="font-bold">{alert.pattern}</AlertTitle>
                <AlertDescription>
                  <p>{alert.description}</p>
                  <p className="text-xs mt-2"><strong>Involved Users:</strong> {alert.involvedUserIds.join(', ')}</p>
                </AlertDescription>
              </Alert>
            ))
          ) : (
            <p className="text-sm text-muted-foreground text-center p-4">No suspicious activity detected yet.</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// --- Error Log Component ---
function ErrorLogTab() {
  const [errorLogs, setErrorLogs] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [diagnosingId, setDiagnosingId] = React.useState<string | null>(null);
  const { toast } = useToast();
  
  React.useEffect(() => {
    const errorLogQuery = [Query.orderDesc('timestamp')];
    const unsubscribe = databases.client.subscribe(`databases.${DATABASE_ID}.collections.${ERROR_LOGS_COLLECTION_ID}.documents`, response => {
      const newLog = { id: response.payload.$id, ...response.payload };
      setErrorLogs(prev => [newLog, ...prev]);
    });
    
    databases.listDocuments(DATABASE_ID, ERROR_LOGS_COLLECTION_ID, errorLogQuery).then(response => {
        setErrorLogs(response.documents.map(doc => ({ id: doc.$id, ...doc })));
        setIsLoading(false);
    }).catch(error => {
        console.error("Error fetching error logs:", error);
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleDiagnose = async (logId: string) => {
    setDiagnosingId(logId);
    try {
      await diagnoseError({ errorLogId: logId });
      toast({ title: 'Diagnosis Complete', description: 'AI analysis has been added to the error log.'});
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Diagnosis Failed', description: error.message });
    } finally {
      setDiagnosingId(null);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Application Error Logs</CardTitle>
        <CardDescription>Review and diagnose critical application errors with AI.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>
        ) : (
          <Accordion type="single" collapsible className="w-full">
            {errorLogs.map(log => (
              <AccordionItem key={log.id} value={log.id}>
                <AccordionTrigger>
                  <div className="flex items-center gap-4 text-left">
                    {log.status === 'diagnosed' ? <Check className="h-4 w-4 text-green-500" /> : <Bug className="h-4 w-4 text-destructive" />}
                    <span className="flex-1">{log.errorMessage}</span>
                    <span className="text-xs text-muted-foreground">{log.timestamp ? formatDistanceToNow(new Date(log.timestamp), { addSuffix: true }) : 'just now'}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-4">
                  {log.status === 'diagnosed' ? (
                    <>
                      <Alert variant="success">
                        <Bot className="h-4 w-4" />
                        <AlertTitle>AI Diagnosis</AlertTitle>
                        <AlertDescription>{log.diagnosis}</AlertDescription>
                      </Alert>
                      <Alert>
                        <Pencil className="h-4 w-4" />
                        <AlertTitle>Suggested Fix</AlertTitle>
                        <AlertDescription>{log.suggestedFix}</AlertDescription>
                      </Alert>
                    </>
                  ) : (
                    <Button onClick={() => handleDiagnose(log.id)} disabled={diagnosingId === log.id}>
                      {diagnosingId === log.id ? <Loader2 className="animate-spin mr-2" /> : <Bot className="mr-2" />}
                      Diagnose with AI
                    </Button>
                  )}
                  <pre className="text-xs bg-muted p-2 rounded-md max-h-48 overflow-auto">
                    <code>{log.stackTrace}</code>
                  </pre>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        )}
        {errorLogs.length === 0 && !isLoading && (
          <p className="text-sm text-muted-foreground text-center p-4">No errors logged yet. The system is healthy!</p>
        )}
      </CardContent>
    </Card>
  );
}

// --- Support Tickets Component ---
function SupportTicketsTab() {
  const [tickets, setTickets] = React.useState<SupportTicket[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [replyMessages, setReplyMessages] = React.useState<{[key: string]: string}>({});
  const { toast } = useToast();

  const fetchTickets = React.useCallback(() => {
    setIsLoading(true);
    const q = [Query.orderDesc('timestamp')];
    
    const unsubscribe = databases.client.subscribe(`databases.${DATABASE_ID}.collections.${SUPPORT_TICKETS_COLLECTION_ID}.documents`, (response) => {
        // This is a simplified real-time update. A robust solution would handle create, update, delete events.
        fetchTickets();
    });

    databases.listDocuments(DATABASE_ID, SUPPORT_TICKETS_COLLECTION_ID, q).then(response => {
        setTickets(response.documents.map(doc => ({
            id: doc.$id,
            ...doc,
            timestamp: new Date(doc.timestamp as string),
        } as SupportTicket)));
        setIsLoading(false);
    }).catch((error) => {
        console.error("Error fetching support tickets:", error);
        toast({ variant: 'destructive', title: 'Failed to load support tickets.' });
        setIsLoading(false);
    });

    return unsubscribe;
  }, [toast]);

  React.useEffect(() => {
    const unsubscribe = fetchTickets();
    return () => unsubscribe();
  }, [fetchTickets]);

  const handleReply = async (ticketId: string) => {
    const reply = replyMessages[ticketId];
    if (!reply || !reply.trim()) {
        toast({ variant: 'destructive', title: 'Reply cannot be empty.' });
        return;
    }
    try {
        await updateTicket(ticketId, { response: reply, status: 'resolved' });
        toast({ title: 'Reply sent and ticket resolved!' });
        setReplyMessages(prev => ({...prev, [ticketId]: ''}));
    } catch (error) {
        toast({ variant: 'destructive', title: 'Failed to send reply.' });
    }
  };

  const getStatusBadge = (status: SupportTicket['status']) => {
    switch (status) {
        case 'open': return <Badge variant="destructive">Open</Badge>;
        case 'in_progress': return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">In Progress</Badge>;
        case 'resolved': return <Badge variant="success">Resolved</Badge>;
        default: return <Badge>{status}</Badge>;
    }
  }

  if (isLoading) {
    return <div className="flex items-center justify-center p-8"><Loader2 className="animate-spin" /></div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Support Tickets</CardTitle>
        <CardDescription>View and respond to user support requests.</CardDescription>
      </CardHeader>
      <CardContent>
         {tickets.length > 0 ? (
          <Accordion type="single" collapsible className="w-full">
            {tickets.map(ticket => (
              <AccordionItem key={ticket.id} value={ticket.id}>
                <AccordionTrigger>
                  <div className="flex items-center gap-4 text-left w-full">
                    <div className="flex-1">
                        <p className="font-semibold">{ticket.subject}</p>
                        <p className="text-sm text-muted-foreground">{ticket.user.name} · {formatDistanceToNow(ticket.timestamp, { addSuffix: true })}</p>
                    </div>
                    {getStatusBadge(ticket.status)}
                  </div>
                </AccordionTrigger>
                <AccordionContent className="space-y-4">
                  <Card className="bg-secondary">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-base">User's Message</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="whitespace-pre-wrap">{ticket.message}</p>
                    </CardContent>
                  </Card>
                  {ticket.status === 'resolved' && ticket.response ? (
                    <Card>
                         <CardHeader className="pb-2">
                            <CardTitle className="text-base">Your Reply</CardTitle>
                        </CardHeader>
                        <CardContent>
                             <p className="whitespace-pre-wrap">{ticket.response}</p>
                        </CardContent>
                    </Card>
                  ) : (
                    <div className="space-y-2">
                        <Label htmlFor={`reply-${ticket.id}`}>Your Reply</Label>
                        <Textarea 
                            id={`reply-${ticket.id}`}
                            placeholder="Type your response here..."
                            value={replyMessages[ticket.id] || ''}
                            onChange={(e) => setReplyMessages(prev => ({...prev, [ticket.id]: e.target.value}))}
                        />
                        <Button onClick={() => handleReply(ticket.id)}>Send Reply & Resolve</Button>
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        ) : (
             <div className="text-center p-8 border-2 border-dashed rounded-lg">
                <p className="font-semibold">All clear!</p>
                <p className="text-muted-foreground">There are no open support tickets.</p>
            </div>
        )}
      </CardContent>
    </Card>
  );
}

function AdminAuthEnrollment({ user, onEnrolled }: { user: User, onEnrolled: () => void }) {
    const [adminId, setAdminId] = React.useState('');
    const [hasSaved, setHasSaved] = React.useState(false);
    const [isSaving, setIsSaving] = React.useState(false);
    const { toast } = useToast();

    React.useEffect(() => {
        // Generate a unique 10-digit ID formatted as XXXX-XXX-XXX
        const id = Math.random().toString().slice(2, 12);
        const formattedId = `${id.slice(0, 4)}-${id.slice(4, 7)}-${id.slice(7, 10)}`;
        setAdminId(formattedId);
    }, []);

    const handleConfirmSave = async () => {
        if (!hasSaved) {
            toast({ variant: 'destructive', title: 'Please confirm you have saved your ID.' });
            return;
        }
        setIsSaving(true);
        try {
            await saveAdminId(user.id, adminId);
            toast({ title: 'Admin ID Secured!', description: 'You will now be asked to log in.' });
            onEnrolled();
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not save your Admin ID. Please try again.' });
            setIsSaving(false);
        }
    };

    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><ShieldQuestion /> One-Time Security Setup</CardTitle>
                    <CardDescription>
                        This is your unique Admin ID. Save it in a secure place like a password manager. 
                        <strong> You will not be shown this ID again.</strong>
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="p-4 text-center bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground">Your Admin ID</p>
                        <p className="text-2xl font-mono font-bold tracking-widest text-primary">{adminId}</p>
                    </div>
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertTitle>Warning</AlertTitle>
                        <AlertDescription>
                            Losing this ID may result in permanent loss of access to your admin account. Treat it like a master password.
                        </AlertDescription>
                    </Alert>
                    <div className="flex items-center space-x-2">
                        <Checkbox id="confirm-save" checked={hasSaved} onCheckedChange={(checked) => setHasSaved(!!checked)} />
                        <label htmlFor="confirm-save" className="text-sm font-medium leading-none">
                            I have securely saved my Admin ID.
                        </label>
                    </div>
                </CardContent>
                <CardFooter>
                    <Button className="w-full" onClick={handleConfirmSave} disabled={!hasSaved || isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Continue to Admin Login
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}

function AdminAuthLogin({ user, onAuthenticated }: { user: User, onAuthenticated: () => void }) {
    const [step, setStep] = React.useState<'id' | 'otp'>('id');
    const [adminIdInput, setAdminIdInput] = React.useState('');
    const [otpInput, setOtpInput] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(false);
    const { toast } = useToast();

    const handleIdSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (adminIdInput !== user.adminId) {
            toast({ variant: 'destructive', title: 'Invalid Admin ID' });
            return;
        }
        setIsLoading(true);
        try {
            await requestAdminOtp(user.id, user.email);
            toast({ title: 'Verification Code Sent', description: 'Check your email for your one-time code.' });
            setStep('otp');
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not send verification code.' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleOtpSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const isValid = await verifyAdminOtp(user.id, otpInput);
            if (isValid) {
                toast({ title: 'Verification Successful!' });
                onAuthenticated();
            } else {
                toast({ variant: 'destructive', title: 'Invalid or Expired Code', description: 'Please try again.' });
            }
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not verify your code.' });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <Card className="w-full max-w-sm">
                <CardHeader>
                    <CardTitle>Admin Verification Required</CardTitle>
                    <CardDescription>
                        {step === 'id' ? 'Please enter your secret Admin ID to continue.' : 'Enter the 6-digit code sent to your email.'}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {step === 'id' && (
                        <form onSubmit={handleIdSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="admin-id">Admin ID</Label>
                                <Input id="admin-id" placeholder="XXXX-XXX-XXX" value={adminIdInput} onChange={(e) => setAdminIdInput(e.target.value)} required />
                            </div>
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />}
                                Verify ID
                            </Button>
                        </form>
                    )}
                    {step === 'otp' && (
                        <form onSubmit={handleOtpSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="otp">One-Time Code</Label>
                                <Input id="otp" placeholder="123456" value={otpInput} onChange={(e) => setOtpInput(e.target.value)} required />
                            </div>
                            <Button type="submit" className="w-full" disabled={isLoading}>
                                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
                                Sign In
                            </Button>
                        </form>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

export default function AdminDashboardPage() {
    const router = useRouter();
    const appContext = React.useContext(AppContext);
    
    const [adminAuthStatus, setAdminAuthStatus] = React.useState<'LOADING' | 'DENIED' | 'ENROLL' | 'LOGIN' | 'AUTHENTICATED'>('LOADING');

    React.useEffect(() => {
        if (!appContext || !appContext.currentUser) {
            return;
        }
        
        const { currentUser } = appContext;
        const hasAdminRights = currentUser.isSuperAdmin || !!currentUser.adminRole;

        if (!hasAdminRights) {
            setAdminAuthStatus('DENIED');
            return;
        }

        if (!currentUser.adminId) {
            setAdminAuthStatus('ENROLL');
        } else {
            if (sessionStorage.getItem('vim-admin-auth') === 'true') {
                 setAdminAuthStatus('AUTHENTICATED');
            } else {
                 setAdminAuthStatus('LOGIN');
            }
        }
    }, [appContext]);

    const handleAuthenticated = () => {
        sessionStorage.setItem('vim-admin-auth', 'true');
        setAdminAuthStatus('AUTHENTICATED');
    }

    const handleEnrolled = () => {
        router.refresh(); 
        setAdminAuthStatus('LOGIN');
    }

    if (adminAuthStatus === 'LOADING' || !appContext?.currentUser) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    const { currentUser } = appContext;
    
    if (adminAuthStatus === 'DENIED') {
        return (
            <div className="container mx-auto max-w-4xl py-6">
                 <Card>
                    <CardHeader>
                        <CardTitle>Access Denied</CardTitle>
                        <CardDescription>You do not have permission to view this page.</CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    if (adminAuthStatus === 'ENROLL') {
        return <AdminAuthEnrollment user={currentUser} onEnrolled={handleEnrolled} />;
    }

    if (adminAuthStatus === 'LOGIN') {
        return <AdminAuthLogin user={currentUser} onAuthenticated={handleAuthenticated} />;
    }
    
    const isSuperAdmin = currentUser.isSuperAdmin;
    const adminRole = currentUser.adminRole;
    
    const getDefaultTab = () => {
      if (isSuperAdmin) return 'overview';
      if (adminRole === 'moderator') return 'content';
      if (adminRole === 'financial') return 'financials';
      if (adminRole === 'support') return 'support';
      return 'overview';
    }

    return (
        <div className="container mx-auto max-w-6xl py-4 sm:py-6">
            <header className="mb-6">
                <h1 className="font-headline text-3xl font-bold">Admin Dashboard</h1>
                <p className="text-muted-foreground">Manage your platform and users.</p>
            </header>
            <Tabs defaultValue={getDefaultTab()} className="w-full">
                <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 md:grid-cols-8">
                    {isSuperAdmin && <TabsTrigger value="overview"><LayoutDashboard className="mr-2 h-4 w-4" />Overview</TabsTrigger>}
                    {isSuperAdmin && <TabsTrigger value="users"><Users className="mr-2 h-4 w-4" />Users</TabsTrigger>}
                    {(isSuperAdmin || adminRole === 'moderator') && <TabsTrigger value="content"><ShieldCheck className="mr-2 h-4 w-4" />Content</TabsTrigger>}
                    {(isSuperAdmin || adminRole === 'financial') && <TabsTrigger value="financials"><Banknote className="mr-2 h-4 w-4" />Financials</TabsTrigger>}
                    {(isSuperAdmin || adminRole === 'support') && <TabsTrigger value="support"><Headset className="mr-2 h-4 w-4"/>Support</TabsTrigger>}
                    {isSuperAdmin && <TabsTrigger value="security"><ShieldAlert className="mr-2 h-4 w-4"/>Security</TabsTrigger>}
                    {isSuperAdmin && <TabsTrigger value="errors"><Bug className="mr-2 h-4 w-4"/>Error Logs</TabsTrigger>}
                    {isSuperAdmin && <TabsTrigger value="costs"><Signal className="mr-2 h-4 w-4" />API Costs</TabsTrigger>}
                </TabsList>
                
                {isSuperAdmin && (
                  <TabsContent value="overview" className="mt-6">
                    <OverviewTab />
                  </TabsContent>
                )}

                {isSuperAdmin && (
                  <TabsContent value="users" className="mt-6">
                     <UserManagementTab />
                  </TabsContent>
                )}
                
                {(isSuperAdmin || adminRole === 'moderator') && (
                  <TabsContent value="content" className="mt-6">
                     <ContentModerationTab />
                  </TabsContent>
                )}

                {(isSuperAdmin || adminRole === 'financial') && (
                  <TabsContent value="financials" className="mt-6">
                     <FinancialsTab />
                  </TabsContent>
                )}

                {(isSuperAdmin || adminRole === 'support') && (
                  <TabsContent value="support" className="mt-6">
                     <SupportTicketsTab />
                  </TabsContent>
                )}
                
                {isSuperAdmin && (
                   <TabsContent value="security" className="mt-6">
                     <SecurityAuditTab />
                  </TabsContent>
                )}

                {isSuperAdmin && (
                   <TabsContent value="errors" className="mt-6">
                     <ErrorLogTab />
                  </TabsContent>
                )}

                {isSuperAdmin && (
                   <TabsContent value="costs" className="mt-6">
                     <ApiCostsTab />
                  </TabsContent>
                )}
            </Tabs>
        </div>
    );
}
