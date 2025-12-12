
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Mail, Phone } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { VIMoreLogo } from '@/components/icons/logo';
import { createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, RecaptchaVerifier, signInWithPhoneNumber, PhoneAuthProvider } from "firebase/auth";
import { doc, setDoc, getDoc, query, where, collection, getDocs } from "firebase/firestore";
import { auth, db } from '@/lib/firebase';
import { getImage } from '@/lib/data';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [name, setName] = React.useState('');
  const [username, setUsername] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [isVerifying, setIsVerifying] = React.useState(false);

  // Phone auth state
  const [phone, setPhone] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [confirmationResult, setConfirmationResult] = React.useState<any>(null);
  const [isOtpSent, setIsOtpSent] = React.useState(false);

  const [signupMethod, setSignupMethod] = React.useState<'email' | 'phone'>('email');
  
  // Ensure window is defined before using it
  React.useEffect(() => {
    if (typeof window !== 'undefined') {
       if (!window.recaptchaVerifier) {
          window.recaptchaVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
            'size': 'invisible',
            'callback': (response: any) => {}
          });
       }
    }
  }, []);

  const createUserDocument = async (user: any, additionalData = {}) => {
    const userRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userRef);
    if (!userDoc.exists()) {
        await setDoc(userRef, {
            name: user.displayName || name,
            username: username || user.email?.split('@')[0],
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
    }
  }
  
  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast({
        variant: 'destructive',
        title: 'Password Too Short',
        description: 'Your password must be at least 6 characters long.',
      });
      return;
    }
    setIsLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await createUserDocument(userCredential.user);
      toast({ title: 'Account Created!', description: "Welcome to VIMore. You're now logged in." });
      router.push('/');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Signup Failed',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setIsLoading(true);
    try {
        const provider = new GoogleAuthProvider();
        const userCredential = await signInWithPopup(auth, provider);
        await createUserDocument(userCredential.user);
        toast({ title: "Account Created!", description: "Welcome! You're now logged in."});
        router.push('/');
    } catch (error: any) {
        toast({
            variant: "destructive",
            title: "Google Signup Failed",
            description: error.message,
        })
    } finally {
        setIsLoading(false);
    }
  }

  const handleSendOtp = async () => {
    if (!name || !username) {
        toast({ variant: 'destructive', title: 'Name and username are required.' });
        return;
    }
    if (!phone) {
        toast({ variant: 'destructive', title: 'Phone number is required.' });
        return;
    }
    setIsLoading(true);
    try {
        const provider = new PhoneAuthProvider(auth);
        const confirmation = await provider.verifyPhoneNumber(phone, window.recaptchaVerifier);
        setConfirmationResult(confirmation);
        setIsOtpSent(true);
        toast({ title: 'Verification code sent!', description: 'Please check your phone for the OTP.' });
    } catch (error: any) {
         toast({
            variant: 'destructive',
            title: 'Failed to send OTP',
            description: 'Please check the phone number and try again. Make sure to include the country code (e.g., +1).'
        });
        console.error(error);
    } finally {
        setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) {
        toast({ variant: 'destructive', title: 'Please enter the OTP.' });
        return;
    }
    setIsVerifying(true);
    try {
        const credential = PhoneAuthProvider.credential(confirmationResult.verificationId, otp);
        const userCredential = await signInWithPhoneNumber(auth, phone, credential).catch(async () => {
             // Link credential if user already exists from another provider
            if (auth.currentUser) {
                return await auth.currentUser.linkWithCredential(credential);
            }
            throw new Error("Could not verify OTP.");
        });

        await createUserDocument(userCredential.user, { phoneNumber: phone });
        toast({ title: 'Phone verification successful!', description: 'Welcome!' });
        router.push('/');
    } catch (error: any) {
        toast({ variant: 'destructive', title: 'Invalid OTP', description: 'The code you entered is incorrect. Please try again.' });
    } finally {
        setIsVerifying(false);
    }
  };


  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary">
      <div id="recaptcha-container"></div>
      <Card className="mx-auto w-full max-w-sm">
        <CardHeader className="text-center">
          <VIMoreLogo className="mx-auto h-12 w-12 mb-2" />
          <CardTitle className="text-2xl">Create an Account</CardTitle>
          <CardDescription>Join the VIMore community today!</CardDescription>
        </CardHeader>
        <CardContent>
            {signupMethod === 'email' && (
                <form onSubmit={handleEmailSignup} className="space-y-4">
                    <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input id="username" placeholder="johndoe" required value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
                    </div>
                    <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} />
                    </div>
                    <Button type="submit" className="w-full" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Account
                    </Button>
                </form>
            )}

            {signupMethod === 'phone' && (
                <div className="space-y-4">
                    {!isOtpSent ? (
                        <>
                            <div className="space-y-2">
                                <Label htmlFor="name">Name</Label>
                                <Input id="name" placeholder="John Doe" required value={name} onChange={(e) => setName(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="username">Username</Label>
                                <Input id="username" placeholder="johndoe" required value={username} onChange={(e) => setUsername(e.target.value.toLowerCase())} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number</Label>
                                <Input id="phone" type="tel" placeholder="+1 123 456 7890" required value={phone} onChange={(e) => setPhone(e.target.value)} />
                            </div>
                            <Button onClick={handleSendOtp} className="w-full" disabled={isLoading}>
                                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Send Verification Code
                            </Button>
                        </>
                    ) : (
                         <div className="flex flex-col items-center gap-4">
                            <p className="text-sm text-center text-muted-foreground">Enter the 6-digit code sent to {phone}.</p>
                            <InputOTP maxLength={6} value={otp} onChange={(value) => setOtp(value)}>
                                <InputOTPGroup>
                                <InputOTPSlot index={0} />
                                <InputOTPSlot index={1} />
                                <InputOTPSlot index={2} />
                                <InputOTPSlot index={3} />
                                <InputOTPSlot index={4} />
                                <InputOTPSlot index={5} />
                                </InputOTPGroup>
                            </InputOTP>
                            <Button onClick={handleVerifyOtp} className="w-full" disabled={isVerifying}>
                                {isVerifying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Verify & Create Account
                            </Button>
                        </div>
                    )}
                </div>
            )}
           
           <Separator className="my-6" />

             <div className="space-y-4">
                <Button variant="outline" className="w-full" onClick={handleGoogleSignup} disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <svg className="mr-2 h-4 w-4" role="img" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>}
                    Sign up with Google
                </Button>
                <Button variant="outline" className="w-full" onClick={() => setSignupMethod(signupMethod === 'email' ? 'phone' : 'email')}>
                    {signupMethod === 'email' ? <Phone className="mr-2 h-4 w-4"/> : <Mail className="mr-2 h-4 w-4"/>}
                    Sign up with {signupMethod === 'email' ? 'Phone' : 'Email'}
                </Button>
            </div>
            <div className="mt-4 text-center text-sm">
                Already have an account?{' '}
                <Link href="/login" className="underline">
                Log in
                </Link>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
