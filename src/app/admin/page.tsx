
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { AppContext } from '@/context/app-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LayoutDashboard, Users, ShieldCheck, Banknote, Signal } from 'lucide-react';
import { Loader2 } from 'lucide-react';

export default function AdminDashboardPage() {
    const router = useRouter();
    const appContext = React.useContext(AppContext);

    // This check is a safeguard. The primary protection is in AppShell.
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
        // This should not be reached if AppShell redirect works, but it's good practice.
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
      // Fallback, though a non-admin user shouldn't see this page at all.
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
                     <Card>
                      <CardHeader><CardTitle>User Management</CardTitle></CardHeader>
                      <CardContent><p>User management interface coming soon.</p></CardContent>
                    </Card>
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
