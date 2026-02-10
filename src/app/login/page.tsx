
'use client';

import * as React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { VIMoreLogo } from '@/components/icons/logo';
import { AppContext } from '@/context/app-context';
import { mockUsers } from '@/lib/mock-data';
import { getImage } from '@/lib/data';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);

  const [email, setEmail] = React.useState('alex@example.com');
  const [password, setPassword] = React.useState('password123');
  const [isLoading, setIsLoading] = React.useState(false);
  
  const loginSplashImage = getImage('login-splash');


  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Mock login logic
    setTimeout(() => {
      // For this prototype, we'll just log in the first mock user.
      if (email === mockUsers[0].email && password === 'password123') {
        if(appContext) {
          appContext.setCurrentUser(mockUsers[0]);
        }
        router.push('/');
      } else {
        toast({
          variant: 'destructive',
          title: 'Login Failed',
          description: 'Invalid email or password.',
        });
      }
      setIsLoading(false);
    }, 1000);
  };

  return (
    <div className="w-full min-h-screen lg:grid lg:grid-cols-2">
      <div className="relative hidden bg-gray-100 lg:flex items-center justify-center dark:bg-gray-800">
        <Image 
            src={loginSplashImage.imageUrl}
            alt={loginSplashImage.description}
            fill
            className="object-cover"
            data-ai-hint={loginSplashImage.imageHint}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/10" />
        <div className="relative z-10 text-white text-center p-8">
            <VIMoreLogo className="h-20 w-20 mx-auto drop-shadow-lg" />
            <h1 className="font-headline text-5xl font-bold mt-4 drop-shadow-md">VIMore</h1>
            <p className="mt-4 text-xl font-medium drop-shadow">Connect, Share, Thrive.</p>
        </div>
      </div>
      <div className="flex flex-col items-center p-6 sm:p-12 bg-background min-h-screen">
         <div className="flex-1 flex flex-col justify-center w-full">
            <div className="mx-auto grid w-full max-w-sm gap-6">
                <div className="grid gap-2 text-center">
                    <VIMoreLogo className="h-16 w-16 mx-auto lg:hidden" />
                    <h1 className="text-3xl font-bold">Welcome Back</h1>
                    <p className="text-balance text-muted-foreground">
                    Enter your credentials to access your account.
                    </p>
                </div>
                <form onSubmit={handleLogin} className="grid gap-4">
                    <div className="grid gap-2">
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
                    <div className="grid gap-2">
                    <div className="flex items-center">
                        <Label htmlFor="password">Password</Label>
                        <Link href="/forgot-password" className="ml-auto inline-block text-sm underline">
                        Forgot password?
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
                    Log In
                    </Button>
                </form>
                <div className="mt-4 text-center text-sm">
                    Don&apos;t have an account?{" "}
                    <Link href="/signup" className="underline font-semibold">
                    Sign up
                    </Link>
                </div>
            </div>
        </div>
        <p className="py-8 text-sm text-muted-foreground">
            From Media Tech Liberia
        </p>
      </div>
    </div>
  );
}
