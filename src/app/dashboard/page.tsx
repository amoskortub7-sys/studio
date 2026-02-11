
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Banknote, BarChart3, TrendingUp, Users, Wallet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import Link from 'next/link';

export default function DashboardPage() {
  const router = useRouter();

  const dashboardItems = [
    {
      title: "Request Payout",
      description: "Transfer your earnings to your mobile money account.",
      icon: Banknote,
      href: "/dashboard/cash-out"
    },
    {
      title: "Analytics",
      description: "Track your post performance and audience growth.",
      icon: BarChart3,
      href: "#"
    },
    {
      title: "Boost Management",
      description: "View and manage your active post boosts.",
      icon: TrendingUp,
      href: "#"
    },
     {
      title: "Audience",
      description: "See insights about your followers.",
      icon: Users,
      href: "#"
    }
  ];

  return (
    <div className="container mx-auto max-w-4xl py-6">
       <header className="mb-6 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <h1 className="font-headline text-3xl font-bold">Creator Dashboard</h1>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {dashboardItems.map(item => (
          <Link href={item.href} key={item.title}>
            <Card className="hover:bg-accent hover:border-primary transition-colors h-full">
              <CardHeader className="flex-row items-start gap-4">
                <div className="p-3 bg-primary/10 rounded-lg text-primary">
                  <item.icon className="h-6 w-6"/>
                </div>
                <div>
                  <CardTitle>{item.title}</CardTitle>
                  <CardDescription>{item.description}</CardDescription>
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
