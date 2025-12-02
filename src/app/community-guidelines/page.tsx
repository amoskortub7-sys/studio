
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function CommunityGuidelinesPage() {
  const router = useRouter();

  return (
    <div className="bg-background min-h-screen">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background px-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <h1 className="text-xl font-bold">Community Guidelines</h1>
      </header>
      <main className="container mx-auto max-w-2xl py-6">
        <div className="prose dark:prose-invert">
            <h2>Community Guidelines</h2>
            <p>This is a placeholder for your Community Guidelines. A strong set of guidelines is essential for fostering a positive and safe environment for all users.</p>
            
            <h3>1. Be Respectful</h3>
            <p>Treat others as you would like to be treated. Harassment, bullying, hate speech, and any form of discrimination will not be tolerated.</p>

            <h3>2. Keep It Authentic</h3>
            <p>Share your own photos and videos. Do not post content that you do not have the right to share.</p>
            
            <h3>3. Safety First</h3>
            <p>Do not promote dangerous activities, self-harm, or illegal acts. Content that glorifies violence or attacks anyone based on their race, ethnicity, national origin, sex, gender, gender identity, sexual orientation, religious affiliation, disabilities, or diseases is strictly prohibited.</p>

            <h3>4. No Spam</h3>
            <p>Do not post repetitive comments or content, or repeatedly contact people for commercial purposes without their consent.</p>
        </div>
      </main>
    </div>
  );
}
