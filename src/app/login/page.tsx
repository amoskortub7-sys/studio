

'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword, RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult, GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail, fetchSignInMethodsForEmail, linkWithCredential } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { VIMoreLogo } from '@/components/icons/logo';
import { Loader2 } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { Separator } from '@/components/ui/separator';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { getImage } from '@/lib/data';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Checkbox } from '@/components/ui/checkbox';
import { AppContext } from '@/components/app-shell';


declare global {
    interface Window {
        recaptchaVerifier?: RecaptchaVerifier;
        confirmationResult?: ConfirmationResult;
    }
}


export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  const [resetEmail, setResetEmail] = React.useState('');
  const [isResettingPassword, setIsResettingPassword] = React.useState(false);
  
  const appContext = React.useContext(AppContext);

  // --- Redirect if logged in ---
  React.useEffect(() => {
    if (appContext?.currentUser) {
      router.push('/');
    }
  }, [appContext?.currentUser, router]);


  // Email form state
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [rememberMe, setRememberMe] = React.useState(false);

  // Phone form state
  const [phoneNumber, setPhoneNumber] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [step, setStep] = React.useState<'enterPhone' | 'enterOtp'>('enterPhone');

  const setupRecaptcha = () => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        'size': 'invisible',
        'callback': (response: any) => {
          // reCAPTCHA solved, allow signInWithPhoneNumber.
        }
      });
    }
    return window.recaptchaVerifier;
  };

  const handlePhoneLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (step === 'enterPhone') {
      try {
        const appVerifier = setupRecaptcha();
        const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
        window.confirmationResult = confirmationResult;
        setStep('enterOtp');
        toast({ title: 'Verification code sent!', description: 'Please check your phone for the OTP.' });
      } catch (error: any) {
        console.error('SMS not sent:', error);
        toast({
          variant: 'destructive',
          title: 'Failed to Send Code',
          description: error.message || 'Please check the phone number and try again.',
        });
      } finally {
        setIsLoading(false);
      }
    } else { // step === 'enterOtp'
        if (!window.confirmationResult) {
             toast({ variant: 'destructive', title: 'Verification failed. Please try again.' });
             setIsLoading(false);
             return;
        }
        try {
            await window.confirmationResult.confirm(otp);
            toast({ title: 'Login Successful!' });
            router.push('/');
        } catch (error: any) {
            console.error('OTP verification failed:', error);
            toast({
                variant: 'destructive',
                title: 'Verification Failed',
                description: 'The code you entered is invalid. Please try again.',
            });
        } finally {
            setIsLoading(false);
        }
    }
  };


  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast({ title: 'Login Successful!' });
      router.push('/');
    } catch (error: any) {
      console.error('Login failed:', error);
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: error.message || 'Please check your credentials and try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    const provider = new GoogleAuthProvider();
    
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      // Check if user exists in Firestore, if not, create a new document
      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
            name: user.displayName,
            username: user.email?.split('@')[0] || user.uid,
            email: user.email,
            createdAt: new Date(),
            bio: '',
            role: 'user',
            followers: 0,
            following: 0,
            gold: 0,
            diamonds: 0,
            avatar: { ...getImage('profile1'), imageUrl: user.photoURL || getImage('profile1').imageUrl },
            coverPhoto: getImage('cover1'),
        });
      }
      
      toast({ title: 'Login Successful!' });
      router.push('/');
    } catch (error: any) {
        if (error.code === 'auth/account-exists-with-different-credential' && error.customData.email) {
            const email = error.customData.email;
            const methods = await fetchSignInMethodsForEmail(auth, email);
            
            toast({
                variant: 'destructive',
                title: 'Account Already Exists',
                description: `You have an account with this email via ${methods.join(', ')}. Please log in using that method to link your Google account.`,
            });
        } else {
            console.error('Google Sign-In failed:', error);
            toast({
                variant: 'destructive',
                title: 'Login Failed',
                description: error.message || 'Could not log in with Google. Please try again.',
            });
        }
    } finally {
      setIsLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!resetEmail) {
        toast({ variant: 'destructive', title: 'Please enter your email address.'});
        return;
    }
    setIsResettingPassword(true);
    try {
        await sendPasswordResetEmail(auth, resetEmail);
        toast({ title: 'Password Reset Email Sent', description: 'Please check your inbox for instructions to reset your password.'});
        setResetEmail('');
    } catch(error: any) {
        toast({ variant: 'destructive', title: 'Failed to Send', description: error.message || 'Could not send reset email. Please check the address.'});
    } finally {
        setIsResettingPassword(false);
    }
  }


  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary">
      <Card className="mx-auto max-w-sm">
        <CardHeader className="text-center">
            <VIMoreLogo className="mx-auto h-12 w-12" />
          <CardTitle className="text-2xl font-headline mt-4">Welcome Back</CardTitle>
          <CardDescription>Enter your credentials to access your account</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading}>
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 172.9 56.5l-63.5 61.9C325.4 95.6 289.3 80 248 80c-82.6 0-150.2 67.5-150.2 150.2S165.3 406.2 248 406.2c46.7 0 87.7-19.4 116.5-49.8l68.2 66.8C379.8 474.1 318.9 504 248 504z"></path></svg>}
            Sign in with Google
          </Button>
          <div className="my-4 flex items-center">
            <Separator className="flex-1" />
            <span className="mx-4 text-xs text-muted-foreground">OR</span>
            <Separator className="flex-1" />
          </div>
          <Tabs defaultValue="email">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="email">Email</TabsTrigger>
              <TabsTrigger value="phone">Phone</TabsTrigger>
            </TabsList>
            <TabsContent value="email" className="pt-4">
              <form onSubmit={handleEmailLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="m@example.com"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center">
                    <Label htmlFor="password">Password</Label>
                     <Dialog>
                        <DialogTrigger asChild>
                            <button type="button" className="ml-auto inline-block text-sm underline">
                              Forgot your password?
                            </button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Reset Password</DialogTitle>
                                <DialogDescription>
                                    Enter your email address and we'll send you a link to reset your password.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-2 py-4">
                                <Label htmlFor="reset-email">Email</Label>
                                <Input id="reset-email" type="email" placeholder="m@example.com" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} />
                            </div>
                            <DialogFooter>
                                <Button variant="outline">Cancel</Button>
                                <Button onClick={handlePasswordReset} disabled={isResettingPassword}>
                                    {isResettingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                    Send Reset Link
                                </Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                        <Checkbox id="remember-me" checked={rememberMe} onCheckedChange={(checked) => setRememberMe(checked as boolean)} />
                        <label
                            htmlFor="remember-me"
                            className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                            Remember me
                        </label>
                    </div>
                </div>
                <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Login
                </Button>
              </form>
            </TabsContent>
            <TabsContent value="phone" className="pt-4">
              <form onSubmit={handlePhoneLogin} className="space-y-4">
                {step === 'enterPhone' && (
                  <div className="space-y-2">
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                          id="phone"
                          type="tel"
                          placeholder="+1 201-555-0123"
                          required
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                      />
                  </div>
                )}
                {step === 'enterOtp' && (
                  <div className="space-y-2 text-center">
                      <Label htmlFor="otp">Enter Verification Code</Label>
                      <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                          <InputOTPGroup className="mx-auto">
                              <InputOTPSlot index={0} />
                              <InputOTPSlot index={1} />
                              <InputOTPSlot index={2} />
                              <InputOTPSlot index={3} />
                              <InputOTPSlot index={4} />
                              <InputOTPSlot index={5} />
                          </InputOTPGroup>
                      </InputOTP>
                      <p className="text-xs text-muted-foreground">A 6-digit code was sent to {phoneNumber}</p>
                  </div>
                )}
                 <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {step === 'enterPhone' ? 'Send Code' : 'Verify & Log In'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
          <div id="recaptcha-container"></div>
          <div className="mt-4 text-center text-sm">
            Don&apos;t have an account?{' '}
            <Link href="/signup" className="underline">
              Sign up
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
