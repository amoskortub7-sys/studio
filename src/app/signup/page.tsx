

'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createUserWithEmailAndPassword, updateProfile, RecaptchaVerifier, signInWithPhoneNumber, type ConfirmationResult, GoogleAuthProvider, signInWithPopup, sendEmailVerification } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { VIMoreLogo } from '@/components/icons/logo';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import { getImage, mockNotifications } from '@/lib/data';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Separator } from '@/components/ui/separator';
import { getUser } from '@/services/userService';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { AppContext } from '@/components/app-shell';


declare global {
    interface Window {
        recaptchaVerifier?: RecaptchaVerifier;
        confirmationResult?: ConfirmationResult;
    }
}


export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = React.useState(false);
  
  const appContext = React.useContext(AppContext);

  // --- Redirect if logged in ---
  React.useEffect(() => {
    if (appContext?.currentUser) {
      router.push('/');
    }
  }, [appContext?.currentUser, router]);

  // Shared form state
  const [name, setName] = React.useState('');
  const [username, setUsername] = React.useState('');
  const [gender, setGender] = React.useState('');
  
  const [isCheckingUsername, setIsCheckingUsername] = React.useState(false);
  const [isUsernameAvailable, setIsUsernameAvailable] = React.useState<boolean | null>(null);
  const [usernameError, setUsernameError] = React.useState<string | null>(null);
  const debounceTimeout = React.useRef<NodeJS.Timeout | null>(null);

  // Email form state
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');

  // Phone form state
  const [phoneNumber, setPhoneNumber] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [step, setStep] = React.useState<'enterPhone' | 'enterOtp'>('enterPhone');
  
  const getPronoun = () => {
    if (gender === 'male') return 'He/Him';
    if (gender === 'female') return 'She/Her';
    return '';
  }

  const validateAndSetUsername = (value: string) => {
    const lowercased = value.toLowerCase();
    setUsername(lowercased);

    if (debounceTimeout.current) {
      clearTimeout(debounceTimeout.current);
    }

    if (lowercased.length === 0) {
        setUsernameError(null);
        setIsUsernameAvailable(null);
        setIsCheckingUsername(false);
        return;
    }

    // Comprehensive validation logic
    debounceTimeout.current = setTimeout(async () => {
        const allowedCharsRegex = /^[a-z0-9._]+$/;
        if (!allowedCharsRegex.test(lowercased)) {
            setUsernameError('Only lowercase letters, numbers, ".", and "_" are allowed.');
            setIsUsernameAvailable(null);
            setIsCheckingUsername(false);
            return;
        }

        const hasLetter = /[a-z]/.test(lowercased);
        const hasNumber = /[0-9]/.test(lowercased);
        const hasSymbol = /[._]/.test(lowercased);

        if (!hasLetter || !hasNumber || !hasSymbol) {
            setUsernameError('Username must include letters, numbers, and symbols (. or _).');
            setIsUsernameAvailable(null);
            setIsCheckingUsername(false);
            return;
        }
        
        // If format is valid, check for availability
        setUsernameError(null);
        setIsCheckingUsername(true);
        setIsUsernameAvailable(null);
        
        const userExists = await getUser(lowercased, 'username');
        setIsUsernameAvailable(!userExists);
        if (userExists) {
            setUsernameError('This username is already taken.');
        }
        setIsCheckingUsername(false);

    }, 500);
  };
  
  const createWelcomeNotification = (userName: string) => {
      const welcomeMessage = {
          id: `notif-welcome-${Date.now()}`,
          type: 'welcome' as const,
          timestamp: new Date(),
          read: false,
          title: `Welcome to the VIMore Family, ${userName}! ✨`,
          body: `We are absolutely thrilled to have you here! A world of creativity, connection, and inspiration is now at your fingertips, and our community is brighter with you in it.\n\nVIMore is more than just a social platform—it’s a powerful ecosystem for creators. To help you get the most out of your experience, we highly recommend visiting our **"How It Works"** page. There, you'll discover everything you need to know about our core features, monetization tools, and how to start earning from your content.\n\n**Ready to dive in? Here are a few ideas:**\n- Customize Your Profile: Add a cover photo to show off your style.\n- Explore the Feed: Check out what others are creating.\n- Share Your First Post: Let the world see what you're passionate about!\n\nWe can't wait to see the incredible things you'll create and share. Welcome aboard!`,
      };
      // In a real app, this would be created in the database for the user.
      // For simulation, we'll add it to the mock data array.
      mockNotifications.unshift(welcomeMessage);
  };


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
  }

  const handlePhoneSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
     if (!gender || !name || !username || !!usernameError || isUsernameAvailable === false) {
      toast({ variant: 'destructive', title: 'Please fill out all fields correctly.' });
      return;
    }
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
            const result = await window.confirmationResult.confirm(otp);
            const user = result.user;

             // Create user document in Firestore
            await setDoc(doc(db, "users", user.uid), {
                name: name,
                username: username.toLowerCase(),
                phoneNumber: user.phoneNumber,
                pronouns: getPronoun(),
                createdAt: new Date(),
                bio: '',
                role: 'user',
                followers: 0,
                following: 0,
                gold: 0,
                diamonds: 0,
                avatar: getImage('profile1'),
                coverPhoto: getImage('cover1'),
            });
            
            createWelcomeNotification(name);
            toast({ title: 'Account Created!', description: 'Welcome to VIMore.' });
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


  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast({
        variant: 'destructive',
        title: 'Password is too short',
        description: 'Password must be at least 6 characters.',
      });
      return;
    }
    if (!gender || !username || !!usernameError || isUsernameAvailable === false) {
      toast({ variant: 'destructive', title: 'Please fill out all fields correctly.' });
      return;
    }
    setIsLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update Firebase Auth profile and send verification email
      await updateProfile(user, { displayName: name });
      await sendEmailVerification(user);
      
      // Create user document in Firestore
      await setDoc(doc(db, "users", user.uid), {
        name: name,
        username: username.toLowerCase(),
        email: email,
        emailVerified: false,
        pronouns: getPronoun(),
        createdAt: new Date(),
        bio: '',
        role: 'user',
        followers: 0,
        following: 0,
        gold: 0,
        diamonds: 0,
        avatar: getImage('profile1'),
        coverPhoto: getImage('cover1'),
      });
      
      createWelcomeNotification(name);
      toast({ 
          title: 'Account Created! Please Verify Your Email', 
          description: 'A verification link has been sent to your email address. Please check your inbox.' 
      });
      router.push('/');
    } catch (error: any) {
      console.error('Sign up failed:', error);
      toast({
        variant: 'destructive',
        title: 'Sign Up Failed',
        description: error.message || 'Could not create your account. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userRef = doc(db, "users", user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        await setDoc(userRef, {
            name: user.displayName,
            username: user.email?.split('@')[0] || user.uid,
            email: user.email,
            emailVerified: user.emailVerified,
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
        createWelcomeNotification(user.displayName || 'there');
      }
      
      toast({ title: 'Sign In Successful!' });
      router.push('/');
    } catch (error: any) {
      console.error('Google Sign-In failed:', error);
      toast({
        variant: 'destructive',
        title: 'Sign In Failed',
        description: error.message || 'Could not sign in with Google. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const UsernameStatus = () => {
    if (isCheckingUsername) {
      return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
    }
    if (isUsernameAvailable === true) {
      return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    if (usernameError || isUsernameAvailable === false) {
      return <XCircle className="h-4 w-4 text-destructive" />;
    }
    return null;
  };


  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary">
      <Card className="mx-auto max-w-sm">
        <CardHeader className="text-center">
           <VIMoreLogo className="mx-auto h-12 w-12" />
          <CardTitle className="text-2xl font-headline mt-4">Create an Account</CardTitle>
          <CardDescription>Enter your information to get started</CardDescription>
        </CardHeader>
        <CardContent>
            <Button variant="outline" className="w-full" onClick={handleGoogleSignIn} disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512"><path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 126 21.2 172.9 56.5l-63.5 61.9C325.4 95.6 289.3 80 248 80c-82.6 0-150.2 67.5-150.2 150.2S165.3 406.2 248 406.2c46.7 0 87.7-19.4 116.5-49.8l68.2 66.8C379.8 474.1 318.9 504 248 504z"></path></svg>}
                Sign up with Google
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
                    <form onSubmit={handleEmailSignUp} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Name</Label>
                                <Input id="name" placeholder="Max" required value={name} onChange={(e) => setName(e.target.value)} />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="username">Username</Label>
                                <div className="relative">
                                    <Input id="username" placeholder="max_robinson" required value={username} onChange={(e) => validateAndSetUsername(e.target.value)} />
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        <UsernameStatus />
                                    </div>
                                </div>
                                 {usernameError && <p className="text-xs text-destructive">{usernameError}</p>}
                            </div>
                        </div>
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
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        </div>
                        <div className="space-y-2">
                            <Label>Gender</Label>
                             <RadioGroup value={gender} onValueChange={setGender} className="flex gap-4">
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="male" id="male" />
                                    <Label htmlFor="male">Male</Label>
                                </div>
                                <div className="flex items-center space-x-2">
                                    <RadioGroupItem value="female" id="female" />
                                    <Label htmlFor="female">Female</Label>
                                </div>
                            </RadioGroup>
                        </div>
                        <Button type="submit" className="w-full" disabled={isLoading || isUsernameAvailable === false || !!usernameError}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Create account
                        </Button>
                    </form>
                </TabsContent>
                <TabsContent value="phone" className="pt-4">
                     <form onSubmit={handlePhoneSignUp} className="space-y-4">
                         {step === 'enterPhone' && (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="phone-name">Name</Label>
                                        <Input id="phone-name" placeholder="Max" required value={name} onChange={(e) => setName(e.target.value)} />
                                    </div>
                                    <div className="space-y-2">
                                        <Label htmlFor="phone-username">Username</Label>
                                        <div className="relative">
                                            <Input id="phone-username" placeholder="max_robinson" required value={username} onChange={(e) => validateAndSetUsername(e.target.value)} />
                                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                <UsernameStatus />
                                            </div>
                                        </div>
                                        {usernameError && <p className="text-xs text-destructive">{usernameError}</p>}
                                    </div>
                                </div>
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
                                 <div className="space-y-2">
                                    <Label>Gender</Label>
                                    <RadioGroup value={gender} onValueChange={setGender} className="flex gap-4">
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="male" id="phone-male" />
                                            <Label htmlFor="phone-male">Male</Label>
                                        </div>
                                        <div className="flex items-center space-x-2">
                                            <RadioGroupItem value="female" id="phone-female" />
                                            <Label htmlFor="phone-female">Female</Label>
                                        </div>
                                    </RadioGroup>
                                </div>
                            </>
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
                        <Button type="submit" className="w-full" disabled={isLoading || (step === 'enterPhone' && (isUsernameAvailable === false || !!usernameError))}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            {step === 'enterPhone' ? 'Send Code' : 'Verify & Sign Up'}
                        </Button>
                    </form>
                </TabsContent>
            </Tabs>
            <div id="recaptcha-container"></div>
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

