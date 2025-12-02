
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
            <p><em>Last updated: July 30, 2024</em></p>
            <p>Welcome to VIMore! These Terms of Service ("Terms") govern your use of our services, including our application, websites, and any other products or services we offer. By using VIMore, you agree to these terms.</p>
            
            <h3>1. The VIMore Service</h3>
            <p>We agree to provide you with the VIMore Service. The Service includes all of the VIMore products, features, applications, services, technologies, and software that we provide to advance VIMore's mission: To bring you closer to the people and things you love.</p>

            <h3>2. Your Commitments</h3>
            <p>In return for our commitment to provide the Service, we require you to make the below commitments to us.</p>
            <ul>
              <li><strong>Who can use VIMore.</strong> You must be at least 13 years old. You must not be prohibited from receiving any aspect of our Service under applicable laws or engaging in payments related Services if you are on an applicable denied party listing.</li>
              <li><strong>How you can't use VIMore.</strong> You can't do anything unlawful, misleading, or fraudulent or for an illegal or unauthorized purpose. You can't violate (or help or encourage others to violate) these Terms or our policies, including our Community Guidelines.</li>
              <li><strong>Permissions you give to us.</strong> We do not claim ownership of your content, but you grant us a license to use it. When you share, post, or upload content that is covered by intellectual property rights on or in connection with our Service, you grant us a non-exclusive, royalty-free, transferable, sub-licensable, worldwide license to host, use, distribute, modify, run, copy, publicly perform or display, translate, and create derivative works of your content.</li>
            </ul>
            
            <h3>3. Content Removal and Disabling or Terminating Your Account</h3>
            <p>We can remove any content or information you share on the Service if we believe that it violates these Terms of Use, our policies, or we are permitted or required to do so by law. We can refuse to provide or stop providing all or part of the Service to you (including terminating or disabling your account) immediately to protect our community or services, or if you create risk or legal exposure for us, violate these Terms of Use or our policies.</p>

            <h3>4. Limitation of Liability</h3>
            <p>Our Service is provided "as is," and we can't guarantee it will be safe and secure or will work perfectly all the time. TO THE EXTENT PERMITTED BY LAW, WE ALSO DISCLAIM ALL WARRANTIES, WHETHER EXPRESS OR IMPLIED, INCLUDING THE IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT. We do not control what people and others do or say, and we aren’t responsible for their (or your) actions or conduct (whether online or offline) or content (including unlawful or objectionable content).</p>
        </div>
      </main>
    </div>
  );
}
