
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';

export function VerificationStep({ email }: { email: string }) {
  return (
    <div className="space-y-6 text-center">
      <div className="mx-auto bg-green-100 rounded-full p-3 w-fit">
          <CheckCircle className="h-10 w-10 text-green-600" />
      </div>
      <div className="space-y-2">
        <h1 className="text-3xl font-bold pt-2">Account Created!</h1>
        <p className="text-muted-foreground">
          We've sent a verification link to <strong>{email}</strong>. Please check your inbox and click the link to complete your registration.
        </p>
      </div>
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          Didn't receive an email? Check your spam folder or try resending.
        </p>
      </div>
      <div className="flex flex-col gap-4 pt-2">
        <Button variant="outline" className="w-full" disabled>Resend Email (Coming Soon)</Button>
        <Link href="/login" className="w-full">
            <Button className="w-full">Back to Login</Button>
        </Link>
      </div>
    </div>
  );
}
