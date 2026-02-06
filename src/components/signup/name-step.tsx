
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { SignupFormData } from '@/app/signup/page';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

interface StepProps {
  data: Partial<SignupFormData>;
  updateData: (data: Partial<SignupFormData>) => void;
  nextStep: () => void;
}

export function NameStep({ data, updateData, nextStep }: StepProps) {
  const [name, setName] = React.useState(data.name || '');
  const [username, setUsername] = React.useState(data.username || '');
  const { toast } = useToast();

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      toast({ variant: 'destructive', title: 'Please enter your full name.' });
      return;
    }
    if (username.trim().length < 3) {
      toast({ variant: 'destructive', title: 'Username must be at least 3 characters.' });
      return;
    }
    updateData({ name, username });
    nextStep();
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Welcome to VIMore!</h1>
        <p className="text-muted-foreground">Let's start with your name and a unique username.</p>
      </div>
      <form onSubmit={handleNext} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Full Name</Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
        </div>
        <div className="space-y-2">
          <Label htmlFor="username">Username</Label>
          <Input id="username" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} required />
        </div>
        <div className="flex flex-col gap-4 pt-2">
          <Button type="submit" className="w-full">Next</Button>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </form>
    </div>
  );
}
