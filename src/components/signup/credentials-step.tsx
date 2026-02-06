'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import type { SignupFormData } from '@/app/signup/page';
import { useToast } from '@/hooks/use-toast';

interface StepProps {
  data: Partial<SignupFormData>;
  updateData: (data: Partial<SignupFormData>) => void;
  nextStep: () => void;
  prevStep: () => void;
}

export function CredentialsStep({ data, updateData, nextStep, prevStep }: StepProps) {
  const [email, setEmail] = React.useState(data.email || '');
  const [password, setPassword] = React.useState(data.password || '');
  const { toast } = useToast();

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes('@')) {
      toast({ variant: 'destructive', title: 'Please enter a valid email address.' });
      return;
    }
    if (password.length < 6) {
      toast({ variant: 'destructive', title: 'Password must be at least 6 characters.' });
      return;
    }
    updateData({ email, password });
    nextStep();
  };

  return (
    <Card>
      <form onSubmit={handleNext}>
        <CardHeader>
          <CardTitle>Account Security</CardTitle>
          <CardDescription>Set up your email and password for logging in.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
        </CardContent>
        <CardFooter className="grid grid-cols-2 gap-4">
          <Button type="button" variant="outline" onClick={prevStep}>Back</Button>
          <Button type="submit">Next</Button>
        </CardFooter>
      </form>
    </Card>
  );
}
