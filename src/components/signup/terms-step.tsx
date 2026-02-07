
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import type { SignupFormData } from '@/app/signup/page';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { createUserDocument } from '@/services/userService';
import { ScrollArea } from '../ui/scroll-area';

interface StepProps {
  data: SignupFormData;
  nextStep: () => void;
  prevStep: () => void;
}

const termsContent = (
  <>
    <h2>Terms of Service</h2>
    <p><em>Last updated: January 1, 2026</em></p>
    <p>Welcome to VIMore! These Terms of Service ("Terms") govern your access to and use of our services, including our application, websites, APIs, and any other products or services we offer (collectively, the "Service"). By creating an account or using VIMore, you agree to be bound by these Terms.</p>
    <h3>1. The VIMore Service</h3>
    <p>We agree to provide you with the VIMore Service. The Service includes all of the VIMore products, features, applications, services, technologies, and software that we provide to advance VIMore's mission: To bring you closer to the people and things you love.</p>
    <h3>2. Your Commitments</h3>
    <p>In return for our commitment to provide the Service, we require you to make the below commitments to us.</p>
    <ul>
      <li>You must be at least 13 years old.</li>
      <li>You must not be prohibited from receiving any aspect of our Service under applicable laws.</li>
      <li>Your account must not have been previously disabled by us for violation of law or any of our policies.</li>
      <li>You must not do anything unlawful, misleading, or fraudulent.</li>
      <li>You may not post someone else's private or confidential information without permission.</li>
    </ul>
    <h3>3. Content Removal and Termination</h3>
    <p>We can remove any content or information you share on the Service if we believe that it violates these Terms. We can refuse to provide or stop providing all or part of the Service to you (including terminating or disabling your account) immediately if you create risk or legal exposure for us.</p>
  </>
);

const privacyContent = (
  <>
    <h2>Privacy Policy</h2>
    <p><em>Last updated: January 1, 2026</em></p>
    <p>This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our Service.</p>
    <h3>1. Information We Collect</h3>
    <p>We may collect information about you in a variety of ways. This includes:</p>
    <ul>
        <li><strong>Personal Data:</strong> Your name, username, email address, password, and profile information.</li>
        <li><strong>Content You Create:</strong> Photos, videos, comments, messages, and associated metadata.</li>
        <li><strong>Usage Data:</strong> Your IP address, browser type, access times, and pages viewed.</li>
    </ul>
    <h3>2. How We Use Your Information</h3>
    <p>We use your information to create and manage your account, deliver personalized content, enable user-to-user communications, monitor and analyze usage, and prevent fraudulent activity.</p>
    <h3>3. Sharing of Your Information</h3>
    <p>We may share your information with third-party service providers who perform services for us, by law to protect rights, and with other users as part of the public functionality of the app. Your public profile and posts will be visible to everyone.</p>
  </>
);


export function TermsStep({ data, nextStep, prevStep }: StepProps) {
  const [agreed, setAgreed] = React.useState(false);
  const [hasScrolled, setHasScrolled] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    // Check if user has scrolled to the bottom (with a small buffer for different screen sizes)
    if (scrollHeight - scrollTop <= clientHeight + 5) {
      setHasScrolled(true);
    }
  };

  const handleSignup = async () => {
    if (!auth) {
        toast({ variant: 'destructive', title: 'Authentication service is not available.' });
        return;
    }
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      
      await createUserDocument(userCredential.user, data);

      await sendEmailVerification(userCredential.user);

      nextStep();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Review Our Terms</h1>
        <p className="text-muted-foreground">Please scroll through and agree to the terms to continue.</p>
      </div>

      <ScrollArea className="h-64 rounded-md border p-4" onScroll={handleScroll}>
        <div className="prose prose-sm dark:prose-invert max-w-none">
            {termsContent}
            <br/>
            <hr />
            <br/>
            {privacyContent}
        </div>
      </ScrollArea>
      
      <div className="flex items-start space-x-3">
        <Checkbox id="terms" checked={agreed} onCheckedChange={(checked) => setAgreed(!!checked)} disabled={!hasScrolled} />
        <div className="grid gap-1.5 leading-none">
          <Label htmlFor="terms" className={`font-medium ${!hasScrolled ? 'text-muted-foreground cursor-not-allowed' : 'cursor-pointer'}`}>
            I have read and agree to the terms and policies.
          </Label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Button type="button" variant="outline" onClick={prevStep} disabled={isLoading}>Back</Button>
        <Button onClick={handleSignup} disabled={!agreed || !hasScrolled || isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Agree & Sign Up
        </Button>
      </div>
    </div>
  );
}
