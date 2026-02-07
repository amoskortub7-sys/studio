'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { SignupFormData } from '@/app/signup/page';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { isUsernameAvailable } from '@/services/userService';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StepProps {
  data: Partial<SignupFormData>;
  updateData: (data: Partial<SignupFormData>) => void;
  nextStep: () => void;
}

export function NameStep({ data, updateData, nextStep }: StepProps) {
  const [name, setName] = React.useState(data.name || '');
  const [username, setUsername] = React.useState(data.username || '');
  const [validationStatus, setValidationStatus] = React.useState<'idle' | 'checking' | 'valid' | 'invalid' | 'taken'>('idle');
  const [validationMessage, setValidationMessage] = React.useState('');

  const { toast } = useToast();

  // Debounce effect for username validation
  React.useEffect(() => {
    const handler = setTimeout(async () => {
      if (!username) {
        setValidationStatus('idle');
        setValidationMessage('');
        return;
      }
      
      // Client-side validation for format and length
      const usernameRegex = /^[a-z0-9._]{8}$/;
      if (!usernameRegex.test(username)) {
        setValidationStatus('invalid');
        setValidationMessage('Username must be exactly 8 characters long and contain only lowercase letters, numbers, dots, or underscores.');
        return;
      }

      // Server-side validation for uniqueness
      setValidationStatus('checking');
      const isAvailable = await isUsernameAvailable(username);
      
      if (isAvailable) {
        setValidationStatus('valid');
        setValidationMessage('Username is available!');
      } else {
        setValidationStatus('taken');
        setValidationMessage('This username is already taken.');
      }

    }, 500); // 500ms debounce

    return () => {
      clearTimeout(handler);
    };
  }, [username]);

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 3) {
      toast({ variant: 'destructive', title: 'Please enter your full name.' });
      return;
    }
    if (validationStatus !== 'valid') {
      toast({ variant: 'destructive', title: 'Please choose a valid and available username.' });
      return;
    }
    updateData({ name, username });
    nextStep();
  };
  
  const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const lowerCaseUsername = e.target.value.toLowerCase().replace(/\s/g, '');
    setUsername(lowerCaseUsername);
    setValidationStatus('checking'); // Set to checking immediately on change
    setValidationMessage('');
  };

  const getValidationIcon = () => {
    switch (validationStatus) {
      case 'checking':
        return <Loader2 className="h-4 w-4 animate-spin" />;
      case 'valid':
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case 'invalid':
      case 'taken':
        return <XCircle className="h-4 w-4 text-destructive" />;
      default:
        return null;
    }
  };

  const isNextDisabled = validationStatus !== 'valid' || name.trim().length < 3;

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
          <div className="relative">
            <Input id="username" value={username} onChange={handleUsernameChange} required />
            <div className="absolute inset-y-0 right-3 flex items-center">
              {getValidationIcon()}
            </div>
          </div>
          {validationMessage && (
            <p className={cn(
              "text-xs pt-1",
              validationStatus === 'valid' ? 'text-green-500' : 'text-destructive'
            )}>
              {validationMessage}
            </p>
          )}
        </div>
        <div className="flex flex-col gap-4 pt-2">
          <Button type="submit" className="w-full" disabled={isNextDisabled}>Next</Button>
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
