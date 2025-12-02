
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User, Wallet, Shield, Bell, Lock, Eye, Download, Info, HelpCircle, ChevronRight, Camera, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { mockUsers } from '@/lib/data';
import type { User as UserType } from '@/lib/data';
import { formatNumber } from '@/lib/utils';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useToast } from '@/hooks/use-toast';
import { EditProfileWrapper } from '@/app/profile/[username]/page';

export default function SettingsPage() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = React.useState(mockUsers[0]);
  const { toast } = useToast();
  
  const [notificationSwitches, setNotificationSwitches] = React.useState({
    push: true,
    likes: true,
    comments: true,
    newFollowers: true,
    email: false,
    weeklySummary: false,
    securityAlerts: true,
  });

  const [privacySwitches, setPrivacySwitches] = React.useState({
    privateAccount: false,
  });

  const handleSwitchChange = (category: 'notifications' | 'privacy', key: string, checked: boolean) => {
    const setter = category === 'notifications' ? setNotificationSwitches : setPrivacySwitches;
    const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, (str) => str.toUpperCase());
    
    setter((prev: any) => ({ ...prev, [key]: checked }));
    toast({
        title: `${label}`,
        description: `Successfully turned ${checked ? 'on' : 'off'}.`
    });
  }

  const handleComingSoon = (e: React.MouseEvent) => {
    e.preventDefault();
    toast({
        title: "Feature Coming Soon!",
        description: "This functionality is currently under development."
    });
  }
  
  const handleAction = (title: string, description: string) => {
    toast({ title, description });
  }

  const handleProfileUpdate = (updatedData: Partial<UserType>) => {
    const updatedUser = { ...currentUser, ...updatedData };
    setCurrentUser(updatedUser);
    
    const userIndex = mockUsers.findIndex(u => u.id === updatedUser.id);
    if (userIndex !== -1) {
        mockUsers[userIndex] = updatedUser;
    }
    toast({ title: 'Profile Updated', description: 'Your changes have been saved.' });
  };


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
                <EditProfileWrapper user={currentUser} onProfileUpdate={handleProfileUpdate}>
                  <SettingsLink href="#" onClick={(e) => e.preventDefault()}>Edit Profile</SettingsLink>
                </EditProfileWrapper>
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
                <SettingsSwitch 
                  label="Two-Factor Authentication" 
                  checked={false} 
                  onCheckedChange={(checked) => handleAction('Two-Factor Authentication', `2FA has been ${checked ? 'enabled' : 'disabled'}.`)}
                />
                <SettingsLink href="#" onClick={handleComingSoon}>Login Activity</SettingsLink>
                <div className="p-2">
                  <Button variant="outline" className="w-full" onClick={() => handleAction('Logged Out Everywhere', 'You have been logged out of all other sessions.')}>Log Out Everywhere</Button>
                </div>
            </SettingsAccordionItem>
            
            <SettingsAccordionItem value="notifications" title="Notifications" icon={Bell}>
                <SettingsSwitch 
                    label="Push Notifications" 
                    checked={notificationSwitches.push} 
                    onCheckedChange={(checked) => handleSwitchChange('notifications', 'push', checked)}
                />
                <SettingsSwitch 
                    label="Likes" 
                    checked={notificationSwitches.likes} 
                    onCheckedChange={(checked) => handleSwitchChange('notifications', 'likes', checked)} 
                    className="ml-8" 
                />
                <SettingsSwitch 
                    label="Comments" 
                    checked={notificationSwitches.comments} 
                    onCheckedChange={(checked) => handleSwitchChange('notifications', 'comments', checked)} 
                    className="ml-8" 
                />
                <SettingsSwitch 
                    label="New Followers" 
                    checked={notificationSwitches.newFollowers} 
                    onCheckedChange={(checked) => handleSwitchChange('notifications', 'newFollowers', checked)} 
                    className="ml-8" 
                />
                <Separator className="my-2" />
                <SettingsSwitch 
                    label="Email Notifications" 
                    checked={notificationSwitches.email} 
                    onCheckedChange={(checked) => handleSwitchChange('notifications', 'email', checked)} 
                />
                <SettingsSwitch 
                    label="Weekly Summary" 
                    checked={notificationSwitches.weeklySummary} 
                    onCheckedChange={(checked) => handleSwitchChange('notifications', 'weeklySummary', checked)} 
                    className="ml-8" 
                />
                <SettingsSwitch 
                    label="Security Alerts" 
                    checked={notificationSwitches.securityAlerts} 
                    onCheckedChange={(checked) => handleSwitchChange('notifications', 'securityAlerts', checked)} 
                    className="ml-8" 
                />
            </SettingsAccordionItem>

             <SettingsAccordionItem value="privacy" title="Privacy & Safety" icon={Lock}>
                <SettingsSwitch 
                  label="Private Account" 
                  checked={privacySwitches.privateAccount}
                  onCheckedChange={(checked) => handleSwitchChange('privacy', 'privateAccount', checked)}
                />
                <SettingsLink href="#" onClick={handleComingSoon}>Who can comment on your posts</SettingsLink>
                <SettingsLink href="#" onClick={handleComingSoon}>Who can tag you</SettingsLink>
                <SettingsLink href="#" onClick={handleComingSoon}>Blocked Accounts</SettingsLink>
            </SettingsAccordionItem>
            
             <SettingsAccordionItem value="display" title="Display" icon={Eye}>
                <SettingsLink href="#" onClick={handleComingSoon}>Theme (Light/Dark)</SettingsLink>
            </SettingsAccordionItem>

            <SettingsAccordionItem value="data" title="Content & Data Management" icon={Download}>
                 <SettingsLink href="#" onClick={() => handleAction('Download Request Sent', 'You will receive an email with your data soon.')}>Download Your Data</SettingsLink>
                 <div className="p-2">
                    <Button variant="outline" className="w-full" onClick={() => handleAction('Cache Cleared', 'The local application cache has been cleared.')}>Clear Cache</Button>
                </div>
            </SettingsAccordionItem>
            
            <SettingsAccordionItem value="help" title="Help & Support" icon={HelpCircle}>
                 <SettingsLink href="#" onClick={handleComingSoon}>Help Center</SettingsLink>
                 <SettingsLink href="#" onClick={handleComingSoon}>Contact Support</SettingsLink>
            </SettingsAccordionItem>

             <SettingsAccordionItem value="about" title="About" icon={Info}>
                 <SettingsLink href="#" onClick={handleComingSoon}>Privacy Policy</SettingsLink>
                 <SettingsLink href="#" onClick={handleComingSoon}>Terms of Service</SettingsLink>
                 <SettingsLink href="#" onClick={handleComingSoon}>Community Guidelines</SettingsLink>
                 <div className="p-2">
                    <Button variant="destructive" className="w-full" onClick={() => handleAction('Logged Out', 'You have been successfully logged out.')}>Log Out</Button>
                 </div>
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

function SettingsLink({ href, children, ...props }: { href: string, children: React.ReactNode } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
    return (
        <button className="flex items-center justify-between p-4 -m-2 rounded-lg hover:bg-accent w-full text-left" {...props}>
            <span className="font-medium">{children}</span>
            <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </button>
    )
}


function SettingsSwitch({ label, checked, onCheckedChange, className }: { label: string; checked: boolean; onCheckedChange: (checked: boolean) => void; className?: string }) {
    const id = `switch-${label.replace(/\s+/g, '-')}`;

    return (
        <div className={`flex items-center justify-between p-4 -m-2 rounded-lg hover:bg-accent ${className}`}>
            <label htmlFor={id} className="font-medium pr-4 cursor-pointer">{label}</label>
            <Switch
                id={id}
                checked={checked}
                onCheckedChange={onCheckedChange}
            />
        </div>
    );
}
