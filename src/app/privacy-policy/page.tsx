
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
            <p><em>Last updated: July 30, 2024</em></p>
            <p>Welcome to VIMore. Your privacy is important to us. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our application.</p>
            
            <h3>1. Information We Collect</h3>
            <p>We may collect information about you in a variety of ways. The information we may collect on the Service includes:</p>
            <h4>Personal Data</h4>
            <p>Personally identifiable information, such as your name, username, email address, and profile information (like your profile picture and bio) that you voluntarily give to us when you register with the Service or when you choose to participate in various activities related to the Service.</p>
            <h4>Content You Create</h4>
            <p>We collect the content you create, such as posts, photos, videos, comments, messages, and the metadata associated with this content, like when and where it was created.</p>
            <h4>Usage Data</h4>
            <p>Information our servers automatically collect when you access the Service, such as your IP address, your browser type, your operating system, your access times, and the pages you have viewed directly before and after accessing the Service.</p>
            <h4>Device Data</h4>
            <p>Information about your computer or mobile device, such as your device ID, model, and manufacturer, and information about the location of your device, if you grant us permission.</p>

            <h3>2. How We Use Your Information</h3>
            <p>Having accurate information about you permits us to offer you a smooth, efficient, and customized experience. Specifically, we may use information collected about you via the Service to:</p>
            <ul>
                <li>Create and manage your account.</li>
                <li>Personalize your experience and show you content we think you will be most interested in.</li>
                <li>Enable user-to-user communications.</li>
                <li>Monitor and analyze usage and trends to improve your experience with the Service.</li>
                <li>Notify you of updates to the Service.</li>
                <li>Prevent fraudulent transactions, monitor against theft, and protect against criminal activity.</li>
                <li>Respond to product and customer service requests.</li>
            </ul>
            
            <h3>3. Sharing of Information</h3>
            <p>We may share information we have collected about you in certain situations. Your information may be disclosed as follows:</p>
            <h4>By Law or to Protect Rights</h4>
            <p>If we believe the release of information about you is necessary to respond to legal process, to investigate or remedy potential violations of our policies, or to protect the rights, property, and safety of others, we may share your information as permitted or required by any applicable law, rule, or regulation.</p>
            <h4>Third-Party Service Providers</h4>
            <p>We may share your information with third parties that perform services for us or on our behalf, including data analysis, hosting services, customer service, and marketing assistance.</p>
            <h4>Other Users</h4>
            <p>Your public profile, posts, and other content will be visible to other users of the Service. Your followers will be able to see your activity, such as which posts you like or comment on.</p>

            <h3>4. Your Choices About Your Information</h3>
            <p>You have choices regarding your information. You may at any time review or change the information in your account or terminate your account by:</p>
            <ul>
                <li>Logging into your account settings and updating your account</li>
                <li>Contacting us using the contact information provided</li>
            </ul>
        </div>
      </main>
    </div>
  );
}
