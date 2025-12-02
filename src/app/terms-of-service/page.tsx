
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function TermsOfServicePage() {
  const router = useRouter();

  return (
    <div className="bg-background min-h-screen">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <h1 className="text-xl font-bold">Terms of Service</h1>
      </header>
      <main className="container mx-auto max-w-2xl py-6">
        <div className="prose dark:prose-invert">
            <h2>Terms of Service</h2>
            <p><em>Last updated: [Date]</em></p>
            <p>This is a placeholder for your Terms of Service. In a real application, this page would outline the rules and regulations for the use of your application.</p>
            
            <h3>1. Acceptance of Terms</h3>
            <p>By accessing and using our service, you accept and agree to be bound by the terms and provision of this agreement.</p>

            <h3>2. User Conduct</h3>
            <p>You agree not to use the service to post or transmit any content that is unlawful, harmful, threatening, abusive, or otherwise objectionable.</p>
            
            <h3>3. Termination</h3>
            <p>We may terminate or suspend your access to our service immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.</p>

            <h3>4. Limitation of Liability</h3>
            <p>In no event shall the application owner be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses.</p>
        </div>
      </main>
    </div>
  );
}
