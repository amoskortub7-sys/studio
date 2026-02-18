
'use client';

import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ArrowLeft, MailCheck } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { VIMoreLogo } from '@/components/icons/logo';
import Link from 'next/link';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { account } from '@/lib/appwrite';

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [isSent, setIsSent] = React.useState(false);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const resetUrl = `${window.location.origin}/reset-password`;
      await account.createRecovery(email, resetUrl);
      setIsSent(true);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <div className="absolute top-8 flex items-center gap-2">
        <VIMoreLogo className="h-8 w-8" />
        <h1 className="font-headline text-2xl font-bold tracking-tighter text-primary">VIMore</h1>
      </div>
      <Card className="w-full max-w-md">
        {isSent ? (
          <>
            <CardHeader className="text-center">
              <div className="mx-auto bg-green-100 rounded-full p-3 w-fit mb-4">
                  <MailCheck className="h-10 w-10 text-green-600" />
              </div>
              <CardTitle>Check Your Email</CardTitle>
              <CardDescription>
                We've sent a password reset link to <strong>{email}</strong>. Please click the link in the email to create a new password.
              </CardDescription>
            </CardHeader>
            <CardContent>
                <Alert variant="default" className="text-left">
                    <AlertDescription>
                        If you don't see the email in your inbox, please check your spam or junk folder. The link is time-sensitive and will expire for your security.
                    </AlertDescription>
                </Alert>
            </CardContent>
            <CardFooter className="flex-col gap-2">
              <Link href="/login" className="w-full">
                <Button className="w-full">
                  <ArrowLeft className="mr-2 h-4 w-4" /> Back to Login
                </Button>
              </Link>
               <Button variant="link" size="sm" onClick={handleResetPassword} disabled={isLoading}>
                 {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                 Resend Email
               </Button>
            </CardFooter>
          </>
        ) : (
          <form onSubmit={handleResetPassword}>
            <CardHeader>
              <CardTitle>Forgot Your Password?</CardTitle>
              <CardDescription>
                It happens! Enter the email address associated with your account, and we'll send you a link to reset your password.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </CardContent>
            <CardFooter className="flex-col gap-4">
              <Button type="submit" className="w-full" disabled={isLoading || !email}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Send Reset Instructions
              </Button>
               <Link href="/login" passHref>
                  <Button variant="link" size="sm">
                    <ArrowLeft className="mr-2 h-4 w-4"/> I remember my password
                  </Button>
               </Link>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  );
}
