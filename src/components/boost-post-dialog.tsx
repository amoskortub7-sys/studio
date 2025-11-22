
'use client';

import * as React from 'react';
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
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';
import { User, Post } from '@/lib/data';
import { Diamond, TrendingUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { formatNumber } from '@/lib/utils';
import Link from 'next/link';

interface BoostPostDialogProps {
  children: React.ReactNode;
  user: User;
  onBoost: () => void;
}

export function BoostPostDialog({ children, user, onBoost }: BoostPostDialogProps) {
  const { toast } = useToast();
  const [budget, setBudget] = React.useState(5);
  const [duration, setDuration] = React.useState(4);
  const [open, setOpen] = React.useState(false);
  
  const [localUser, setLocalUser] = React.useState(user);


  const calculateReach = (currentBudget: number, currentDuration: number) => {
    const baseReach = 8000;
    const maxReach = 140000;
    const budgetFactor = (currentBudget - 5) / (50 - 5);
    const durationFactor = (currentDuration - 4) / (20 - 4);
    const reach = baseReach + (maxReach - baseReach) * (budgetFactor * 0.7 + durationFactor * 0.3);
    return Math.round(reach / 100) * 100;
  };

  const estimatedReach = calculateReach(budget, duration);
  
  const handleBoost = () => {
    if (localUser.diamonds < budget) {
      toast({
        variant: 'destructive',
        title: 'Insufficient Diamonds',
        description: `You need ${budget} 💎 to boost this post.`,
        action: <Link href="/buy-currency"><Button variant="secondary">Buy</Button></Link>
      });
      return;
    }
    
    // Simulate deduction
    setLocalUser(prev => ({...prev, diamonds: prev.diamonds - budget}));

    toast({
      title: 'Post Boosted!',
      description: `Your post will be shown to an estimated ${formatNumber(estimatedReach)} more people over ${duration} days.`,
    });
    onBoost();
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Boost Post</DialogTitle>
          <DialogDescription>
            Reach a wider audience by promoting your post. Adjust your budget and duration to see the estimated reach.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
            <div className="text-center bg-secondary rounded-lg p-4">
                <p className="text-sm text-muted-foreground">Potential Reach</p>
                <p className="text-4xl font-bold text-primary flex items-center justify-center gap-2">
                    <TrendingUp />
                    {formatNumber(estimatedReach)}
                </p>
            </div>
            <div className="space-y-4">
                <Label>Budget: {budget} <Diamond className="inline h-4 w-4 text-primary" /></Label>
                <Slider
                    value={[budget]}
                    onValueChange={(value) => setBudget(value[0])}
                    min={5}
                    max={50}
                    step={1}
                />
            </div>
             <div className="space-y-4">
                <Label>Duration: {duration} days</Label>
                <Slider
                    value={[duration]}
                    onValueChange={(value) => setDuration(value[0])}
                    min={4}
                    max={20}
                    step={1}
                />
            </div>
        </div>
        <DialogFooter className="sm:justify-between items-center">
            <div className="text-sm">
                Your balance: <span className="font-bold">{localUser.diamonds} 💎</span>
            </div>
            <div className="flex gap-2">
                <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
                <Button onClick={handleBoost}>
                    Boost for {budget} 💎
                </Button>
            </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
