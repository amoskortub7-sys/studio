"use client";

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, User, MessageCircle, Bell, Plus, Search, Menu, Users, Store, BarChart3 } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { UserAvatar } from './user-avatar';
import { mockUsers } from '@/lib/data';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { CreatePostForm } from './create-post-form';

const desktopNavItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/profile', label: 'Profile', icon: User },
];

const mobileNavItems = [
    { href: '/', icon: Home },
    { href: '/profile', icon: Users },
    { href: '/messages', icon: MessageCircle, notificationCount: 1 },
    { href: '/profile', icon: Store }, // Using profile as placeholder for Marketplace
    { href: '/profile', icon: Bell, notificationCount: 5 }, // Using profile as placeholder for Notifications
    { href: '/profile', icon: BarChart3 }, // Using profile as placeholder for Analytics
]

export function AppShell({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();
  const pathname = usePathname();
  const noNavOnPages = ['/call', '/stories'];
  const showNav = !noNavOnPages.some(p => pathname.startsWith(p));
  const [isCreatePostOpen, setIsCreatePostOpen] = React.useState(false);


  if (isMobile) {
    if (!showNav) {
        return <main>{children}</main>
    }
    return (
      <div>
        <header className="fixed top-0 left-0 right-0 z-10 bg-background/95 backdrop-blur-sm border-b">
            <div className="flex items-center justify-between p-2 h-14">
                <h1 className="font-headline text-2xl font-bold tracking-tighter text-primary">VIMore</h1>
                <div className="flex items-center gap-1">
                    <Dialog open={isCreatePostOpen} onOpenChange={setIsCreatePostOpen}>
                      <DialogTrigger asChild>
                         <Button variant="ghost" size="icon" className="rounded-full bg-muted hover:bg-muted/80">
                            <Plus className="h-6 w-6" />
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Create Post</DialogTitle>
                        </DialogHeader>
                        <div className="pt-4">
                          <CreatePostForm 
                            user={mockUsers[0]} 
                            onPostCreated={() => setIsCreatePostOpen(false)}
                          />
                        </div>
                      </DialogContent>
                    </Dialog>
                    <Button variant="ghost" size="icon" className="rounded-full bg-muted hover:bg-muted/80">
                        <Search className="h-6 w-6" />
                    </Button>
                    <Button variant="ghost" size="icon" className="rounded-full bg-muted hover:bg-muted/80">
                        <Menu className="h-6 w-6" />
                    </Button>
                </div>
            </div>
        </header>

        <nav className="fixed top-14 left-0 right-0 z-10 border-b bg-background/95 backdrop-blur-sm">
          <div className="flex items-center justify-around p-2 h-14">
            {mobileNavItems.map((item, index) => (
              <MobileNavItem key={item.href + index} {...item} />
            ))}
          </div>
        </nav>

        <main className="pt-28 pb-4">{children}</main>
      </div>
    );
  }

  if (!showNav) {
    return <main>{children}</main>
  }

  return (
    <div className="flex min-h-screen w-full">
      <aside className="sticky top-0 h-screen w-64 flex-col border-r bg-background">
        <div className="flex h-full flex-col p-4">
          <header className="mb-8 flex items-center gap-2">
            <Link href="/" className="flex items-center gap-2">
                <h1 className="font-headline text-2xl font-bold tracking-tighter text-primary">VIMore</h1>
            </Link>
          </header>
          <nav className="flex-1 space-y-2">
            {desktopNavItems.map((item) => (
              <DesktopNavItem key={item.href} {...item} />
            ))}
             <Dialog open={isCreatePostOpen} onOpenChange={setIsCreatePostOpen}>
                <DialogTrigger asChild>
                    <Button className="w-full mt-4">Create Post</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Create Post</DialogTitle>
                    </DialogHeader>
                     <div className="pt-4">
                        <CreatePostForm 
                            user={mockUsers[0]} 
                            onPostCreated={() => setIsCreatePostOpen(false)}
                          />
                     </div>
                </DialogContent>
            </Dialog>
          </nav>
          <div className="mt-auto">
             <UserAvatar user={mockUsers[0]} />
             <p className="mt-2 text-sm font-semibold">{mockUsers[0].name}</p>
             <p className="text-xs text-muted-foreground">@{mockUsers[0].username}</p>
          </div>
        </div>
      </aside>
      <main className="flex-1">{children}</main>
    </div>
  );
}

function MobileNavItem({ href, icon: Icon, notificationCount }: (typeof mobileNavItems)[0]) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link href={href} className="relative flex-1">
      <div className="flex flex-col items-center justify-center gap-1 py-1">
        <Icon className={cn('h-7 w-7', isActive ? 'text-primary' : 'text-muted-foreground')} />
        {isActive && <div className="absolute -bottom-2 h-1 w-full rounded-full bg-primary" />}
        {notificationCount && notificationCount > 0 && (
          <div className="absolute top-0 right-1/2 translate-x-3/4 sm:translate-x-1/2">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
              {notificationCount}
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}

function DesktopNavItem({ href, label, icon: Icon }: (typeof desktopNavItems)[0]) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link href={href}>
      <Button
        variant={isActive ? 'secondary' : 'ghost'}
        className="w-full justify-start gap-3 px-4 py-6 text-base"
      >
        <Icon className="h-5 w-5" />
        <span>{label}</span>
      </Button>
    </Link>
  );
}
