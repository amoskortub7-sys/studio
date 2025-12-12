
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, Phone, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { VIMoreLogo } from '@/components/icons/logo';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { auth, db } from '@/lib/firebase';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getImage } from '@/lib/data';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [emailOrPhone, setEmailOrPhone] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [showPassword, setShowPassword] = React.useState(false);

  const [otp, setOtp] = React.useState('');
  const [confirmationResult, setConfirmationResult] = React.useState<any>(null);
  const [isOtpSent, setIsOtpSent] = React.useState(false);
  
  const isPhone = /^\+?[1-9]\d{1,14}$/.test(emailOrPhone);

  React.useEffect(() => {
    if (typeof window !== 'undefined' && !(window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': () => {},
      });
    }
  }, []);

  const createUserDocument = async (user: any, additionalData = {}) => {
    const userRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userRef);
    if (!userDoc.exists()) {
        const username = user.email ? user.email.split('@')[0] : `user${Date.now()}`;
        await setDoc(userRef, {
            name: user.displayName || 'New User',
            username: username,
            email: user.email,
            createdAt: new Date(),
            followers: 0,
            following: 0,
            bio: `Welcome to my VIMore profile!`,
            avatar: user.photoURL ? { id: 'user-avatar', imageUrl: user.photoURL, description: 'User avatar', imageHint: 'profile picture' } : getImage('profile1'),
            coverPhoto: getImage('cover1'),
            role: 'user',
            gold: 100,
            diamonds: 5,
            ...additionalData,
        });
        router.push('/signup/complete-profile');
        toast({ title: 'Welcome!', description: "Let's finish setting up your profile." });
    } else {
        router.push('/');
        toast({ title: 'Login Successful', description: 'Welcome back!' });
    }
  }

  const handleEmailLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, emailOrPhone, password);
      // Let the AppShell redirect existing users
    } catch (error: any) {
      setError(error.message);
      setPassword('');
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);
    try {
        const provider = new GoogleAuthProvider();
        const userCredential = await signInWithPopup(auth, provider);
        await createUserDocument(userCredential.user);
    } catch (error: any) {
        setError(error.message);
    } finally {
        setIsLoading(false);
    }
  }

  const handleSendOtp = async () => {
    setIsLoading(true);
    setError(null);
    try {
        const confirmation = await signInWithPhoneNumber(auth, emailOrPhone, (window as any).recaptchaVerifier);
        setConfirmationResult(confirmation);
        setIsOtpSent(true);
        toast({ title: 'Verification code sent!', description: 'Please check your phone for the OTP.' });
    } catch (error: any) {
        setError('Failed to send OTP. Please check the phone number and try again. Make sure to include the country code (e.g., +1).');
    } finally {
        setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
        setError('Please enter the OTP.');
        return;
    }
    setIsLoading(true);
    setError(null);
    try {
        const userCredential = await confirmationResult.confirm(otp);
        await createUserDocument(userCredential.user, { phoneNumber: emailOrPhone });
    } catch (error: any) {
        setError('Invalid OTP. The code you entered is incorrect. Please try again.');
    } finally {
        setIsLoading(false);
    }
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPhone) {
        handleSendOtp();
    } else {
        handleEmailLogin();
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary p-4">
       <div id="recaptcha-container"></div>
       <Card className="mx-auto w-full max-w-sm shadow-xl">
        <CardHeader className="text-center">
            <VIMoreLogo className="mx-auto h-12 w-12 mb-2" />
            <CardTitle className="text-2xl">Welcome Back</CardTitle>
            <CardDescription>Enter your credentials to access your account</CardDescription>
        </CardHeader>
        <CardContent>
            <div className="space-y-4">
                 <Button variant="outline" className="w-full" onClick={handleGoogleLogin} disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <svg className="mr-2 h-4 w-4" role="img" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>}
                    Continue with Google
                </Button>
                <Separator className="my-4" />
                {!isOtpSent ? (
                    <form onSubmit={handleContinue} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="emailOrPhone">Email or Phone</Label>
                            <Input id="emailOrPhone" type="text" placeholder="name@example.com or +1..." required value={emailOrPhone} onChange={(e) => setEmailOrPhone(e.target.value)} autoComplete="username" />
                        </div>
                        {!isPhone && (
                             <div className="space-y-2">
                                <div className="flex items-center">
                                    <Label htmlFor="password">Password</Label>
                                    <Link href="#" className="ml-auto inline-block text-sm underline">
                                        Forgot your password?
                                    </Link>
                                </div>
                                <div className="relative">
                                    <Input id="password" type={showPassword ? "text" : "password"} required value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
                                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground">
                                        {showPassword ? <EyeOff className="h-5 w-5"/> : <Eye className="h-5 w-5"/>}
                                    </button>
                                </div>
                            </div>
                        )}
                        {error && (
                            <div className="flex items-center gap-2 text-sm text-destructive">
                                <AlertCircle className="h-4 w-4" />
                                <p>{error}</p>
                            </div>
                        )}
                        <Button type="submit" className="w-full" disabled={isLoading || !emailOrPhone.trim() || (!isPhone && !password.trim())}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Continue
                        </Button>
                    </form>
                ) : (
                    <div className="space-y-4">
                        <p className="text-sm text-center text-muted-foreground">We sent a verification code to {emailOrPhone}. Enter it below.</p>
                        <div className="flex justify-center">
                            <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                                <InputOTPGroup>
                                <InputOTPSlot index={0} />
                                <InputOTPSlot index={1} />
                                <InputOTPSlot index={2} />
                                <InputOTPSlot index={3} />
                                <InputOTPSlot index={4} />
                                <InputOTPSlot index={5} />
                                </InputOTPGroup>
                            </InputOTP>
                        </div>
                        {error && (
                            <div className="flex items-center gap-2 text-sm text-destructive">
                                <AlertCircle className="h-4 w-4" />
                                <p>{error}</p>
                            </div>
                        )}
                        <Button onClick={handleVerifyOtp} className="w-full" disabled={isLoading || otp.length < 6}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Verify & Login
                        </Button>
                        <Button variant="link" size="sm" onClick={() => setIsOtpSent(false)}>Back</Button>
                    </div>
                )}
            </div>
            
            <div className="mt-6 text-center text-sm">
                Don&apos;t have an account?{' '}
                <Link href="/signup" className="underline font-semibold">
                    Sign up
                </Link>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
