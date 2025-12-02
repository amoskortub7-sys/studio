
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
            <p>Our mission is to foster a positive and supportive community. These guidelines help us create a safe environment for everyone on VIMore. Violating these guidelines may result in removed content, disabled accounts, or other restrictions.</p>
            
            <h3>1. Share Only Authentic Content</h3>
            <p>Share photos and videos that you’ve taken or have the right to share. We want to foster genuine connection, not misleading content. Do not impersonate others or create accounts for the purpose of violating our guidelines.</p>

            <h3>2. Be Respectful to Other Members</h3>
            <p>We want to foster a positive, diverse community. We remove content that contains credible threats or hate speech, content that targets private individuals to degrade or shame them, personal information meant to blackmail or harass someone, and repeated unwanted messages. We do not tolerate bullying or harassment.</p>
            
            <h3>3. Promote Safety and Avoid Harmful Content</h3>
            <p>Do not encourage violence or attack anyone based on their race, ethnicity, national origin, sex, gender, gender identity, sexual orientation, religious affiliation, disabilities, or diseases. Content that glorifies self-harm, including suicide and eating disorders, will be removed. We also remove content that promotes or depicts sexual exploitation of minors or non-consensual sexual content.</p>

            <h3>4. Follow the Law</h3>
            <p>VIMore is not a place to support or praise terrorism, organized crime, or hate groups. Offering sexual services, and buying or selling firearms, alcohol, and tobacco products between private individuals are not allowed. We also remove content that attempts to trade or sell regulated goods, such as pharmaceutical drugs.</p>

            <h3>5. Respect Intellectual Property</h3>
            <p>Make sure you have the rights to the content you post. This includes music, video clips, and images. Accounts that repeatedly violate intellectual property rights may be disabled.</p>

             <h3>What to Do If You See Something That Violates Our Guidelines</h3>
            <p>If you see something that you think may violate our guidelines, please help us by using our built-in reporting option. We have a global team that reviews these reports and works as quickly as possible to remove content that doesn’t meet our guidelines.</p>
        </div>
      </main>
    </div>
  );
}
