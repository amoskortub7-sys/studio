
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import type { SignupFormData } from '@/app/signup/page';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { account, databases, ID, USERS_COLLECTION_ID, DATABASE_ID, MAIL_COLLECTION_ID, Permission, Role } from '@/lib/appwrite';
import { Query } from 'appwrite';
import { createWelcomeNotification } from '@/services/notificationService';
import { PlaceHolderImages } from '@/lib/placeholder-images';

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
        <li><strong>Personal Data:</strong> Your name, email address, password, and profile information.</li>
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
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();

  const handleSignup = async () => {
    setIsLoading(true);
    try {
      // Check if this is the first user
      const existingUsers = await databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID, [Query.limit(1)]);
      const isFirstUser = existingUsers.total === 0;

      // 1. Create Appwrite user account
      const user = await account.create(
        ID.unique(),
        data.email!,
        data.password!,
        data.name
      );

      // 2. Define permissions for the new user document
      // Publicly readable for profiles, but only the user can update it.
      const userPermissions = [
        Permission.read(Role.any()),
        Permission.update(Role.user(user.$id)),
        Permission.delete(Role.user(user.$id)), // Allow user to delete their own account data
      ];

      // 3. Create the user document in the database
      const newUserDoc = {
        name: data.name,
        username: data.email!.split('@')[0] + Math.floor(Math.random() * 10000),
        email: data.email,
        avatarId: PlaceHolderImages.find(p => p.id === 'profile1')?.id,
        coverPhotoId: PlaceHolderImages.find(p => p.id === 'cover1')?.id,
        bio: 'Just joined VIMore!',
        role: 'user',
        isSuperAdmin: isFirstUser,
        isVerified: isFirstUser, // Super Admin is verified by default
        followers: 0,
        following: 0,
        followerIds: [],
        followingIds: [],
        gold: 20,
        diamonds: 0,
        createdAt: new Date().toISOString(),
        dob: data.dob?.toISOString(),
        gender: data.gender,
      };

      await databases.createDocument(
        DATABASE_ID,
        USERS_COLLECTION_ID,
        user.$id,
        newUserDoc,
        userPermissions
      );

      // 4. Trigger email verification
      const verificationUrl = `${window.location.origin}/verify-action`;
      await account.createVerification(verificationUrl);

      // 5. Send Welcome Notification
      await createWelcomeNotification(user.$id);

      // 6. Send Welcome Email (simulated via mail collection)
      try {
        await databases.createDocument(DATABASE_ID, MAIL_COLLECTION_ID, ID.unique(), {
            to: [user.email],
            subject: 'Welcome to VIMore! Your Adventure Begins Now.',
            body: `<!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Welcome to VIMore!</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 0; background-color: #f8f9fa; }
        .container { max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.08); }
        .header { background-color: #6d28d9; color: #ffffff; padding: 40px; text-align: center; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { padding: 30px; line-height: 1.6; color: #343a40; }
        .content h2 { color: #495057; font-size: 20px; }
        .feature-list { list-style: none; padding: 0; }
        .feature-list li { margin-bottom: 15px; display: flex; align-items: flex-start; }
        .feature-list span { font-size: 24px; margin-right: 15px; color: #6d28d9; }
        .button { display: inline-block; background-color: #6d28d9; color: #ffffff; padding: 12px 25px; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 20px; }
        .footer { text-align: center; padding: 20px; font-size: 12px; color: #6c757d; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Welcome to VIMore!</h1>
        </div>
        <div class="content">
          <p>Hi ${data.name},</p>
          <p>We are thrilled to have you join our community of creators and fans. Your adventure on VIMore starts now, and a whole world of content is waiting for you.</p>
          
          <h2>Here's a glimpse of what you can do:</h2>
          <ul class="feature-list">
            <li><span>🎬</span> <strong>Dive into Reels:</strong> Discover an endless stream of short-form videos from creators around the globe.</li>
            <li><span>🎵</span> <strong>Explore Music:</strong> Upload your own tracks, use sounds from other artists, and find your next favorite song.</li>
            <li><span>💎</span> <strong>Support Creators:</strong> Send gifts, unlock exclusive content, and subscribe to show your appreciation.</li>
          </ul>

          <p>To learn more about all the features available, check out our guide:</p>
          <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'https://vimore.com'}/features" class="button">See How It Works</a>
          
          <p>Happy creating,<br>The VIMore Team</p>
        </div>
        <div class="footer">
          <p>&copy; 2024 VIMore from Media Tech Liberia. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>`,
        });
      } catch (e) {
          console.warn("Mail collection not found. This is expected if you haven't set up the 'mail' collection and Appwrite function for sending emails.");
      }

      toast({ title: "Verification Email Sent", description: "Please check your inbox to verify your account." });
      nextStep();
    } catch (error: any) {
      console.error(error);
      toast({ variant: 'destructive', title: 'Sign Up Failed', description: error.message || "An unknown error occurred." });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold">Review Our Terms</h1>
        <p className="text-muted-foreground">Please review and agree to the terms to continue.</p>
      </div>

      <ScrollArea className="h-64 rounded-md border p-4">
        <div className="prose prose-sm dark:prose-invert max-w-none">
            {termsContent}
            <br/>
            <hr />
            <br/>
            {privacyContent}
        </div>
      </ScrollArea>
      
      <div className="flex items-start space-x-3">
        <Checkbox id="terms" checked={agreed} onCheckedChange={(checked) => setAgreed(!!checked)} />
        <div className="grid gap-1.5 leading-none">
          <Label htmlFor="terms" className="font-medium cursor-pointer">
            I have read and agree to the terms and policies.
          </Label>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Button type="button" variant="outline" onClick={prevStep} disabled={isLoading}>Back</Button>
        <Button onClick={handleSignup} disabled={!agreed || isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Agree & Sign Up
        </Button>
      </div>
    </div>
  );
}
