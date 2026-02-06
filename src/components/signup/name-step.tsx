'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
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
    <Card>
      <form onSubmit={handleNext}>
        <CardHeader>
          <CardTitle>Welcome to VIMore!</CardTitle>
          <CardDescription>Let's start with your name and a unique username.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required autoFocus />
          </div>
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            <Input id="username" value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} required />
          </div>
        </CardContent>
        <CardFooter className="flex-col gap-4">
          <Button type="submit" className="w-full">Next</Button>
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-primary hover:underline">
              Log in
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  );
}
