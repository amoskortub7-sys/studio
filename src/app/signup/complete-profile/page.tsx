'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';
import { Loader2 } from 'lucide-react';

export default function CompleteProfilePage() {
  const router = useRouter();

  React.useEffect(() => {
    // This page is now part of the main signup flow.
    // Redirect users to the beginning of the signup process.
    router.replace('/signup');
  }, [router]);

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 text-center">
      <Loader2 className="h-16 w-16 animate-spin text-primary" />
      <h1 className="text-2xl font-bold mt-4">Redirecting...</h1>
    </div>
  );
}
