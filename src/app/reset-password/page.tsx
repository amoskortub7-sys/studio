
'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { account } from '@/lib/appwrite';

export default function ResetPasswordPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');
  const secret = searchParams.get('secret');
  const { toast } = useToast();

  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId || !secret) return;
    if (password !== confirmPassword) {
      toast({ variant: 'destructive', title: 'Passwords do not match.' });
      return;
    }
    if (password.length < 8) {
      toast({ variant: 'destructive', title: 'Password must be at least 8 characters.' });
      return;
    }
    setIsLoading(true);
    
    try {
      await account.updateRecovery(userId, secret, password, confirmPassword);
      toast({ title: "Password Reset Successful", description: "You can now log in with your new password." });
      router.push('/login');
    } catch (error: any) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } finally {
      setIsLoading(false);
    }
  };
  
  if (!userId || !secret) {
      return (
          <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
              <Card className="w-full max-w-sm">
                  <CardHeader>
                      <CardTitle>Invalid Link</CardTitle>
                      <CardDescription>
                        This password reset link is invalid or has expired. Please request a new one.
                      </CardDescription>
                  </CardHeader>
              </Card>
          </div>
      );
  }

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <form onSubmit={handleResetPassword}>
            <CardHeader>
            <CardTitle>Reset Your Password</CardTitle>
            <CardDescription>
                Enter a new password for your account.
            </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="password">New Password</Label>
                    <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required />
                </div>
            </CardContent>
            <CardFooter>
                 <Button type="submit" className="w-full" disabled={isLoading || !password || !confirmPassword}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Reset Password
                </Button>
            </CardFooter>
        </form>
      </Card>
    </div>
  );
}
