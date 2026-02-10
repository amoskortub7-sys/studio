
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { VIMoreLogo } from '@/components/icons/logo';
import { AppContext } from '@/context/app-context';
import { mockUsers } from '@/lib/mock-data';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);

  const [email, setEmail] = React.useState('alex@example.com');
  const [password, setPassword] = React.useState('password123');
  const [isLoading, setIsLoading] = React.useState(false);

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
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
            <div className="mb-4 flex justify-center items-center gap-2">
                <VIMoreLogo className="h-8 w-8" />
                <h1 className="font-headline text-2xl font-bold tracking-tighter text-primary">VIMore</h1>
            </div>
          <CardTitle>Welcome Back</CardTitle>
          <CardDescription>Enter your credentials to access your account.</CardDescription>
        </CardHeader>
        <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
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
            <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Log In
            </Button>
            </form>
        </CardContent>
        <CardFooter className="flex-col gap-4">
            <div className="flex justify-between w-full text-sm">
                <Link href="/forgot-password" passHref>
                    <Button variant="link" size="sm" className="p-0 h-auto">Forgot password?</Button>
                </Link>
                <Link href="/signup" passHref>
                     <Button variant="link" size="sm" className="p-0 h-auto">Don't have an account? Sign up</Button>
                </Link>
            </div>
        </CardFooter>
      </Card>
       <p className="absolute bottom-8 text-sm text-muted-foreground">
        From Media Tech Liberia
      </p>
    </div>
  );
}
