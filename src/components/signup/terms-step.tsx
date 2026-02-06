'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import type { SignupFormData } from '@/app/signup/page';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { createUserDocument } from '@/services/userService';

interface StepProps {
  data: SignupFormData;
  nextStep: () => void;
  prevStep: () => void;
}

export function TermsStep({ data, nextStep, prevStep }: StepProps) {
  const [agreed, setAgreed] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const handleSignup = async () => {
    if (!auth) {
        toast({ variant: 'destructive', title: 'Authentication service is not available.' });
        return;
    }
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      
      await createUserDocument(userCredential.user, data);

      await sendEmailVerification(userCredential.user);

      nextStep();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Final Step</CardTitle>
        <CardDescription>Please review our terms before creating your account.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-start space-x-3 rounded-md border p-4">
          <Checkbox id="terms" checked={agreed} onCheckedChange={(checked) => setAgreed(!!checked)} />
          <div className="grid gap-1.5 leading-none">
            <Label htmlFor="terms" className="font-medium cursor-pointer">
              Agree to our terms and policies
            </Label>
            <p className="text-sm text-muted-foreground">
              By signing up, you agree to our{' '}
              <Link href="/terms-of-service" className="text-primary hover:underline" target="_blank">
                Terms of Service
              </Link>{' '}
              and{' '}
              <Link href="/privacy-policy" className="text-primary hover:underline" target="_blank">
                Privacy Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </CardContent>
      <CardFooter className="grid grid-cols-2 gap-4">
        <Button type="button" variant="outline" onClick={prevStep} disabled={isLoading}>Back</Button>
        <Button onClick={handleSignup} disabled={!agreed || isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Agree & Sign Up
        </Button>
      </CardFooter>
    </Card>
  );
}
