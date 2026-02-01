
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { VIMoreLogo } from '@/components/icons/logo';
import { signInWithEmailAndPassword, sendEmailVerification, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from '@/lib/firebase';
import { createUserDocument } from '@/services/userService';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [showResend, setShowResend] = React.useState(false);
  const [showPassword, setShowPassword] = React.useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setShowResend(false);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      if (!userCredential.user.emailVerified) {
        await auth.signOut();
        setError("Please verify your email before logging in.");
        setShowResend(true);
        setIsLoading(false);
        return;
      }
      
      toast({ title: 'Login Successful', description: 'Welcome back!' });
      // The AppShell will handle redirection for logged-in users.
    } catch (error: any) {
      setError(error.message.replace('Firebase: Error ', '').replace(/ \(.+/, ''));
      setPassword('');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email) {
      setError("Please enter your email address first.");
      return;
    }
    setIsLoading(true);
    try {
      // We need a temporary user object to call sendEmailVerification.
      // A common trick is to try logging in again to get the user object,
      // even if we know it will fail the verification check.
      const userCredential = await signInWithEmailAndPassword(auth, email, password || 'dummy_password_for_user_lookup').catch(() => {
        // If login fails for other reasons, we might not get a user object.
        // A more robust solution might involve a Cloud Function.
        // For client-side, we can ask user to re-enter email on a separate page.
        // But let's try this.
        if (auth.currentUser) return { user: auth.currentUser };
        throw new Error("Could not find user to send verification.");
      });
      
      if (userCredential.user) {
        await sendEmailVerification(userCredential.user);
        await auth.signOut();
        toast({ title: 'Verification Email Sent', description: 'Please check your inbox.' });
        setError("Verification email sent. Please check your inbox (and spam folder).");
      }
    } catch (e: any) {
        setError(e.message || "Failed to resend verification email.");
    } finally {
        setIsLoading(false);
    }
  }
  
  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
        const provider = new GoogleAuthProvider();
        const userCredential = await signInWithPopup(auth, provider);
        const userProfile = await createUserDocument(userCredential.user);

        // If the user is new and doesn't have a DOB, redirect to complete profile
        if (userProfile && !userProfile.dob) {
            router.push('/signup/complete-profile');
        } else {
            toast({ title: 'Sign-in Successful!'});
            // Main AppShell logic will handle redirect to '/'
        }
    } catch (error: any) {
        setError(error.message.replace('Firebase: ', ''));
    } finally {
        setIsLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
       <div className="w-full max-w-sm space-y-6">
            <div className="text-center">
                <VIMoreLogo className="mx-auto h-16 w-16 mb-4" />
                <h1 className="text-3xl font-bold">Log in to VIMore</h1>
            </div>

            <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input 
                        id="email" 
                        type="email" 
                        placeholder="name@example.com" 
                        required 
                        value={email} 
                        onChange={(e) => setEmail(e.target.value)} 
                        autoComplete="username" 
                        disabled={isLoading}
                    />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                        <Input 
                            id="password" 
                            type={showPassword ? "text" : "password"} 
                            required 
                            value={password} 
                            onChange={(e) => setPassword(e.target.value)} 
                            autoComplete="current-password" 
                            disabled={isLoading}
                        />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground">
                            {showPassword ? <EyeOff className="h-5 w-5"/> : <Eye className="h-5 w-5"/>}
                        </button>
                    </div>
                </div>
                {error && (
                    <div className="flex items-center gap-2 text-sm text-destructive">
                        <AlertCircle className="h-4 w-4" />
                        <p>{error}</p>
                    </div>
                )}
                 {showResend && (
                    <Button type="button" variant="link" className="p-0 h-auto" onClick={handleResendVerification}>
                        Resend verification email
                    </Button>
                )}
                <Button type="submit" className="w-full" disabled={isLoading || !email.trim() || !password.trim()}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Log In
                </Button>
                <div className="text-center">
                    <Link href="/forgot-password" className="inline-block text-sm text-primary hover:underline">
                        Forgot Password?
                    </Link>
                </div>
            </form>
            
            <div className="relative">
                <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">
                    OR
                    </span>
                </div>
            </div>

             <Button variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={isLoading}>
                <svg className="mr-2 h-4 w-4" role="img" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
                Continue with Google
            </Button>
        </div>
        <footer className="absolute bottom-4 text-center text-sm w-full max-w-sm">
            <div className="w-full border-t pt-4">
                 Don't have an account?{' '}
                <Link href="/signup" className="font-semibold text-primary hover:underline">
                    Sign up
                </Link>
            </div>
        </footer>
    </div>
  );
}
