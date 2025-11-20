"use client";

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, MessageCircle, User, PenSquare } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { UserAvatar } from './user-avatar';
import { mockUsers } from '@/lib/data';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/profile', label: 'Profile', icon: User },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div>
        <main className="pb-20">{children}</main>
        <footer className="fixed bottom-0 left-0 right-0 z-10 border-t bg-background/95 backdrop-blur-sm">
          <nav className="flex items-center justify-around p-2">
            {navItems.map((item) => (
              <MobileNavItem key={item.href} {...item} />
            ))}
          </nav>
        </footer>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full">
      <aside className="sticky top-0 h-screen w-64 flex-col border-r bg-background">
        <div className="flex h-full flex-col p-4">
          <header className="mb-8 flex items-center gap-2">
            <PenSquare className="h-8 w-8 text-primary" />
            <h1 className="font-headline text-2xl font-bold tracking-tighter">VIMore</h1>
          </header>
          <nav className="flex-1 space-y-2">
            {navItems.map((item) => (
              <DesktopNavItem key={item.href} {...item} />
            ))}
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

function MobileNavItem({ href, label, icon: Icon }: (typeof navItems)[0]) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link href={href}>
      <div className="flex flex-col items-center gap-1">
        <Icon className={cn('h-6 w-6', isActive ? 'text-primary' : 'text-muted-foreground')} />
        <span className={cn('text-xs', isActive ? 'font-bold text-primary' : 'text-muted-foreground')}>
          {label}
        </span>
      </div>
    </Link>
  );
}

function DesktopNavItem({ href, label, icon: Icon }: (typeof navItems)[0]) {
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
