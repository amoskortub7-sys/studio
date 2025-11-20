'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  User,
  MessageCircle,
  Bell,
  Plus,
  Search,
  Menu,
  Users,
  Store,
  BarChart3,
  ChevronDown,
} from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { UserAvatar } from './user-avatar';
import { mockUsers } from '@/lib/data';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { CreatePostForm } from './create-post-form';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const desktopNavItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/messages', label: 'Messages', icon: MessageCircle },
  { href: '/profile', label: 'Profile', icon: User },
];

const mobileDropdownNavItems = [
  {
    label: 'Home',
    href: '/',
    icon: Home,
  },
  {
    label: 'Messages',
    href: '/messages',
    icon: MessageCircle,
  },
  {
    label: 'Profile',
    href: '/profile',
    icon: User,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();
  const pathname = usePathname();
  const noNavOnPages = ['/call', '/stories'];
  const showNav = !noNavOnPages.some((p) => pathname.startsWith(p));
  const [isCreatePostOpen, setIsCreatePostOpen] = React.useState(false);

  if (isMobile) {
    if (!showNav) {
      return <main>{children}</main>;
    }
    return (
      <div>
        <header className="fixed top-0 left-0 right-0 z-10 border-b bg-background/95 backdrop-blur-sm">
          <div className="flex h-14 items-center justify-between p-2">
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
                    <CreatePostForm user={mockUsers[0]} onPostCreated={() => setIsCreatePostOpen(false)} />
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
          <div className="flex h-14 items-center justify-around p-2">
            {mobileDropdownNavItems.map((item) => (
              <MobileDropdownNavItem key={item.href} {...item} />
            ))}
          </div>
        </nav>

        <main className="pt-28 pb-4">{children}</main>
      </div>
    );
  }

  if (!showNav) {
    return <main>{children}</main>;
  }

  return (
    <div className="flex min-h-screen w-full">
      <aside className="sticky top-0 flex h-screen w-64 flex-col border-r bg-background">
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
                <Button className="mt-4 w-full">Create Post</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Post</DialogTitle>
                </DialogHeader>
                <div className="pt-4">
                  <CreatePostForm user={mockUsers[0]} onPostCreated={() => setIsCreatePostOpen(false)} />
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

function MobileDropdownNavItem({ href, icon: Icon, label }: (typeof mobileDropdownNavItems)[0]) {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className={cn('flex-1 gap-1', isActive ? 'text-primary' : 'text-muted-foreground')}
        >
          <Icon className="h-6 w-6" />
          <span>{label}</span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem asChild>
          <Link href={href}>{label} Page</Link>
        </DropdownMenuItem>
        <DropdownMenuItem>Sub-item 1</DropdownMenuItem>
        <DropdownMenuItem>Sub-item 2</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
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
