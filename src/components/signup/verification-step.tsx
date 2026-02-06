'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle } from 'lucide-react';

export function VerificationStep({ email }: { email: string }) {
  return (
    <Card className="text-center">
      <CardHeader>
        <div className="mx-auto bg-green-100 rounded-full p-3 w-fit">
            <CheckCircle className="h-10 w-10 text-green-600" />
        </div>
        <CardTitle className="pt-2">Account Created!</CardTitle>
        <CardDescription>
          We've sent a verification link to <strong>{email}</strong>. Please check your inbox and click the link to complete your registration.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Didn't receive an email? Check your spam folder or try resending.
        </p>
      </CardContent>
      <CardFooter className="flex-col gap-4">
        <Button variant="outline" className="w-full" disabled>Resend Email (Coming Soon)</Button>
        <Link href="/login" className="w-full">
            <Button className="w-full">Back to Login</Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
