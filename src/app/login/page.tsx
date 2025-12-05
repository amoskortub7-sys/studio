
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signInWithEmailAndPassword, RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult } from 'firebase/auth';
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

  // Email form state
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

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

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary">
      <Card className="mx-auto max-w-sm">
        <CardHeader className="text-center">
            <VIMoreLogo className="mx-auto h-12 w-12" />
          <CardTitle className="text-2xl font-headline mt-4">Welcome Back</CardTitle>
          <CardDescription>Enter your credentials to access your account</CardDescription>
        </CardHeader>
        <CardContent>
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
                    <Link href="#" className="ml-auto inline-block text-sm underline">
                      Forgot your password?
                    </Link>
                  </div>
                  <Input
                    id="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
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
