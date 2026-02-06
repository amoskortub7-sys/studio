
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { PhoneOff, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function CallPage() {
  const router = useRouter();

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background p-4">
      <Alert variant="destructive" className="max-w-md">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Video &amp; Audio Calls Unavailable</AlertTitle>
        <AlertDescription>
          This feature is temporarily disabled due to a backend migration. We are working on bringing it back soon with a new and improved experience.
        </AlertDescription>
      </Alert>
      <Button onClick={() => router.back()} className="mt-4 gap-2">
        <PhoneOff className="h-4 w-4" /> Go Back
      </Button>
    </div>
  );
}
