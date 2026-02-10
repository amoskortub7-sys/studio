
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { AppContext } from '@/context/app-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutDashboard, Users, ShieldCheck, Banknote, Signal, Loader2, Pencil } from 'lucide-react';
import { type User } from '@/lib/data';
import { getUsers, updateUser } from '@/services/userService';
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

// New component for User Management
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
        setUsers(fetchedUsers.sort((a, b) => (a.isSuperAdmin ? -1 : 1))); // Show super admin first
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

  const handleRoleChange = async (newRole: 'moderator' | 'financial' | 'none') => {
    if (!selectedUser) return;

    const roleToSet = newRole === 'none' ? null : newRole;

    try {
      // @ts-ignore
      await updateUser(selectedUser.id, { adminRole: roleToSet });
      setUsers(prevUsers => 
        prevUsers.map(u => 
          u.id === selectedUser.id ? { ...u, adminRole: roleToSet || undefined } : u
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
                </SelectContent>
              </Select>
            </div>
          </DialogContent>
        </Dialog>

      </CardContent>
    </Card>
  );
}


export default function AdminDashboardPage() {
    const router = useRouter();
    const appContext = React.useContext(AppContext);

    if (!appContext || !appContext.currentUser) {
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }
    
    const { currentUser } = appContext;
    const isSuperAdmin = currentUser.isSuperAdmin;
    const adminRole = currentUser.adminRole;

    if (!isSuperAdmin && !adminRole) {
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
    
    const getDefaultTab = () => {
      if (isSuperAdmin) return 'overview';
      if (adminRole === 'moderator') return 'content';
      if (adminRole === 'financial') return 'financials';
      return 'overview';
    }


    return (
        <div className="container mx-auto max-w-6xl py-4 sm:py-6">
            <header className="mb-6">
                <h1 className="font-headline text-3xl font-bold">Admin Dashboard</h1>
                <p className="text-muted-foreground">Manage your platform and users.</p>
            </header>
            <Tabs defaultValue={getDefaultTab()} className="w-full">
                <TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 md:grid-cols-5">
                    {isSuperAdmin && <TabsTrigger value="overview"><LayoutDashboard className="mr-2 h-4 w-4" />Overview</TabsTrigger>}
                    {isSuperAdmin && <TabsTrigger value="users"><Users className="mr-2 h-4 w-4" />User Management</TabsTrigger>}
                    {(isSuperAdmin || adminRole === 'moderator') && <TabsTrigger value="content"><ShieldCheck className="mr-2 h-4 w-4" />Content Moderation</TabsTrigger>}
                    {(isSuperAdmin || adminRole === 'financial') && <TabsTrigger value="financials"><Banknote className="mr-2 h-4 w-4" />Financials</TabsTrigger>}
                    {isSuperAdmin && <TabsTrigger value="costs"><Signal className="mr-2 h-4 w-4" />API Costs</TabsTrigger>}
                </TabsList>
                
                {isSuperAdmin && (
                  <TabsContent value="overview" className="mt-6">
                    <Card>
                      <CardHeader><CardTitle>Overview</CardTitle></CardHeader>
                      <CardContent><p>Overview dashboard coming soon.</p></CardContent>
                    </Card>
                  </TabsContent>
                )}

                {isSuperAdmin && (
                  <TabsContent value="users" className="mt-6">
                     <UserManagementTab />
                  </TabsContent>
                )}
                
                {(isSuperAdmin || adminRole === 'moderator') && (
                  <TabsContent value="content" className="mt-6">
                     <Card>
                      <CardHeader><CardTitle>Content Moderation</CardTitle></CardHeader>
                      <CardContent><p>Content moderation queue coming soon.</p></CardContent>
                    </Card>
                  </TabsContent>
                )}

                {(isSuperAdmin || adminRole === 'financial') && (
                  <TabsContent value="financials" className="mt-6">
                     <Card>
                      <CardHeader><CardTitle>Financials</CardTitle></CardHeader>
                      <CardContent><p>Financial management interface coming soon.</p></CardContent>
                    </Card>
                  </TabsContent>
                )}
                
                {isSuperAdmin && (
                   <TabsContent value="costs" className="mt-6">
                     <Card>
                      <CardHeader><CardTitle>API Costs</CardTitle></CardHeader>
                      <CardContent><p>API cost monitoring interface coming soon.</p></CardContent>
                    </Card>
                  </TabsContent>
                )}
            </Tabs>
        </div>
    );
}
