
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PrivacyPolicyPage() {
  const router = useRouter();

  return (
    <div className="bg-background min-h-screen">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <h1 className="text-xl font-bold">Privacy Policy</h1>
      </header>
      <main className="container mx-auto max-w-2xl py-6">
        <div className="prose dark:prose-invert">
            <h2>Privacy Policy</h2>
            <p><em>Last updated: [Date]</em></p>
            <p>This is a placeholder for your Privacy Policy. In a real application, this page would detail how you collect, use, and protect your users' data.</p>
            
            <h3>1. Information We Collect</h3>
            <p>We collect information you provide directly to us, such as when you create an account, post content, or communicate with us.</p>

            <h3>2. How We Use Your Information</h3>
            <p>We use the information we collect to provide, maintain, and improve our services, including to personalize your experience.</p>
            
            <h3>3. Sharing of Information</h3>
            <p>We do not share your personal information with third parties except as described in this policy or with your consent.</p>

            <h3>4. Your Choices</h3>
            <p>You have choices regarding your information. You may update, correct, or delete information you have provided to us by editing your profile or account settings.</p>
        </div>
      </main>
    </div>
  );
}
