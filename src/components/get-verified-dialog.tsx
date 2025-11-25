'use client';

import * as React from 'react';
import Link from 'next/link';
import { Diamond } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
  DialogDescription,
} from '@/components/ui/dialog';
import { User, mockUsers } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';

export function GetVerifiedDialog({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const [user, setUser] = React.useState(mockUsers[0]);
  const [isOpen, setIsOpen] = React.useState(false);
  const isAlreadyVerified = user.isVerified;

  const handlePurchase = () => {
    const cost = user.lastVerified ? 5 : 2;

    if (user.diamonds < cost) {
      toast({
        variant: 'destructive',
        title: 'Insufficient Diamonds',
        description: `You need ${cost} 💎 to get verified.`,
        action: <Link href="/buy-currency"><Button variant="secondary">Buy</Button></Link>
      });
      setIsOpen(false);
      return;
    }
    
    // Simulate transaction
    const updatedUser: User = { 
        ...user, 
        diamonds: user.diamonds - cost,
        isVerified: true,
        lastVerified: new Date(),
    };

    // This would be a backend call in a real app
    const userIndex = mockUsers.findIndex(u => u.id === user.id);
    if(userIndex > -1) {
        mockUsers[userIndex] = updatedUser;
    }
    setUser(updatedUser);
    
    toast({
      title: 'Verification Successful!',
      description: `You are now verified for one month. ${cost} 💎 has been deducted from your balance.`,
    });
    setIsOpen(false);
  };
  
  if (isAlreadyVerified) {
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                 <DialogHeader>
                    <DialogTitle>You Are Verified</DialogTitle>
                    <DialogDescription>
                        Your verification badge is active. Your next renewal will be in approximately one month for 5 💎.
                    </DialogDescription>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Get Verified</DialogTitle>
          <DialogDescription>
            Get the purple badge and show your authenticity to the community.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
            <div className="p-4 rounded-lg border bg-secondary">
                <p className="font-bold text-lg">First-Time Verification</p>
                <p className="text-sm text-muted-foreground">Get your first month for a special price.</p>
                <p className="text-3xl font-bold mt-2">2 💎</p>
            </div>
             <div className="p-4 rounded-lg border">
                <p className="font-bold text-lg">Monthly Renewal</p>
                <p className="text-sm text-muted-foreground">After your first month, verification renews automatically.</p>
                <p className="text-3xl font-bold mt-2">5 💎</p>
            </div>
             <Separator />
             <div className="text-sm text-muted-foreground">
                Your current balance: <span className="font-bold">{user.diamonds} 💎</span>
            </div>
        </div>
        <DialogFooter>
          <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
          <Button onClick={handlePurchase}>Agree & Purchase</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
