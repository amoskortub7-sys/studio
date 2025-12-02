
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User, Wallet, Shield, Bell, Lock, Eye, Download, Info, HelpCircle, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { mockUsers } from '@/lib/data';
import { formatNumber } from '@/lib/utils';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useToast } from '@/hooks/use-toast';

export default function SettingsPage() {
  const router = useRouter();
  const currentUser = mockUsers[0];
  const { toast } = useToast();

  const handleComingSoon = (e: React.MouseEvent) => {
    e.preventDefault();
    toast({
        title: "Feature Coming Soon!",
        description: "This functionality is currently under development."
    });
  }

  return (
    <div className="bg-background min-h-screen">
       <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <h1 className="text-xl font-bold">Settings</h1>
      </header>
      <main className="container mx-auto max-w-2xl py-6">
        <Accordion type="multiple" defaultValue={['account', 'security']} className="w-full">
            <SettingsAccordionItem value="account" title="Account" icon={User}>
                <SettingsLink href="#" onClick={handleComingSoon}>Edit Profile</SettingsLink>
                <SettingsLink href="#" onClick={handleComingSoon}>Change Username</SettingsLink>
                <SettingsLink href="#" onClick={handleComingSoon}>Manage Subscriptions</SettingsLink>
                 <SettingsLink href="#" onClick={handleComingSoon}>Language & Region</SettingsLink>
            </SettingsAccordionItem>

            <SettingsAccordionItem value="wallet" title="Wallet & Payments" icon={Wallet}>
                <div className="p-4 space-y-2">
                    <div className="flex justify-between items-center">
                        <span className="font-semibold">Gold Balance</span>
                        <span className="font-bold text-lg flex items-center gap-1">🪙 {formatNumber(currentUser.gold)}</span>
                    </div>
                     <div className="flex justify-between items-center">
                        <span className="font-semibold">Diamond Balance</span>
                        <span className="font-bold text-lg flex items-center gap-1">💎 {formatNumber(currentUser.diamonds)}</span>
                    </div>
                </div>
                <SettingsLink href="/dashboard/cash-out">Transaction History</SettingsLink>
                <SettingsLink href="#" onClick={handleComingSoon}>Manage Payment Methods</SettingsLink>
            </SettingsAccordionItem>

            <SettingsAccordionItem value="security" title="Security & Login" icon={Shield}>
                <SettingsLink href="#" onClick={handleComingSoon}>Change Password</SettingsLink>
                <SettingsSwitch label="Two-Factor Authentication" />
                <SettingsLink href="#" onClick={handleComingSoon}>Login Activity</SettingsLink>
                <SettingsLink href="#" onClick={handleComingSoon}>Log Out Everywhere</SettingsLink>
            </SettingsAccordionItem>
            
            <SettingsAccordionItem value="notifications" title="Notifications" icon={Bell}>
                <SettingsSwitch label="Push Notifications" defaultChecked />
                <SettingsSwitch label="Likes" defaultChecked className="ml-8" />
                <SettingsSwitch label="Comments" defaultChecked className="ml-8" />
                <SettingsSwitch label="New Followers" defaultChecked className="ml-8" />
                <Separator className="my-2" />
                <SettingsSwitch label="Email Notifications" />
                <SettingsSwitch label="Weekly Summary" className="ml-8" />
                <SettingsSwitch label="Security Alerts" defaultChecked className="ml-8" />
            </SettingsAccordionItem>

             <SettingsAccordionItem value="privacy" title="Privacy & Safety" icon={Lock}>
                <SettingsSwitch label="Private Account" />
                <SettingsLink href="#" onClick={handleComingSoon}>Who can comment on your posts</SettingsLink>
                <SettingsLink href="#" onClick={handleComingSoon}>Who can tag you</SettingsLink>
                <SettingsLink href="#" onClick={handleComingSoon}>Blocked Accounts</SettingsLink>
            </SettingsAccordionItem>
            
             <SettingsAccordionItem value="display" title="Display" icon={Eye}>
                <SettingsLink href="#" onClick={handleComingSoon}>Theme (Light/Dark)</SettingsLink>
            </SettingsAccordionItem>

            <SettingsAccordionItem value="data" title="Content & Data Management" icon={Download}>
                 <SettingsLink href="#" onClick={handleComingSoon}>Download Your Data</SettingsLink>
                 <SettingsLink href="#" onClick={handleComingSoon}>Clear Cache</SettingsLink>
            </SettingsAccordionItem>
            
            <SettingsAccordionItem value="help" title="Help & Support" icon={HelpCircle}>
                 <SettingsLink href="#" onClick={handleComingSoon}>Help Center</SettingsLink>
                 <SettingsLink href="#" onClick={handleComingSoon}>Contact Support</SettingsLink>
            </SettingsAccordionItem>

             <SettingsAccordionItem value="about" title="About" icon={Info}>
                 <SettingsLink href="#" onClick={handleComingSoon}>Privacy Policy</SettingsLink>
                 <SettingsLink href="#" onClick={handleComingSoon}>Terms of Service</SettingsLink>
                 <SettingsLink href="#" onClick={handleComingSoon}>Community Guidelines</SettingsLink>
            </SettingsAccordionItem>

        </Accordion>
      </main>
    </div>
  );
}

function SettingsAccordionItem({ value, title, icon: Icon, children }: { value: string, title: string, icon: React.ElementType, children: React.ReactNode }) {
    return (
        <AccordionItem value={value}>
            <AccordionTrigger className="text-lg">
                <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5" />
                    <span>{title}</span>
                </div>
            </AccordionTrigger>
            <AccordionContent>
                <div className="flex flex-col">
                    {children}
                </div>
            </AccordionContent>
        </AccordionItem>
    )
}

function SettingsLink({ href, children, ...props }: { href: string, children: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
    return (
        <a href={href} className="flex items-center justify-between p-4 -m-2 rounded-lg hover:bg-accent" {...props}>
            <span className="font-medium">{children}</span>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </a>
    )
}


function SettingsSwitch({ label, defaultChecked, className }: { label: string; defaultChecked?: boolean, className?: string }) {
    const { toast } = useToast();
    const id = `switch-${label.replace(/\s+/g, '-')}`;
    const [isChecked, setIsChecked] = React.useState(defaultChecked || false);
    
    const handleChange = (checked: boolean) => {
        setIsChecked(checked);
        toast({
            title: `${label}`,
            description: `Successfully turned ${checked ? 'on' : 'off'}.`
        });
    }

    return (
        <div className="flex items-center justify-between p-4 -m-2 rounded-lg hover:bg-accent">
            <label htmlFor={id} className="font-medium pr-4 cursor-pointer">{label}</label>
            <Switch
                id={id}
                checked={isChecked}
                onCheckedChange={handleChange}
            />
        </div>
    );
}
