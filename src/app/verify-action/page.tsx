
'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';
import { onAuthStateChanged, isSignInWithEmailLink, signInWithEmailLink } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { VIMoreLogo } from '@/components/icons/logo';
import { Button } from '@/components/ui/button';
import { processVerificationAction } from '@/services/actionService';

type Status = 'loading' | 'success' | 'error';

export default function VerifyActionPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = React.useState<Status>('loading');
  const [message, setMessage] = React.useState('Verifying your request...');

  React.useEffect(() => {
    const actionId = searchParams.get('actionId');

    if (!actionId) {
      setStatus('error');
      setMessage('No action ID provided. This link is invalid.');
      return;
    }

    const processAction = async (userId: string) => {
        try {
            const result = await processVerificationAction(actionId, userId);
            
            // Check if the result is a JSON string with a redirect
            try {
                const parsedResult = JSON.parse(result);
                if (parsedResult.redirect) {
                    router.push(parsedResult.redirect);
                    return; // Stop further processing on this page
                }
                 setMessage(parsedResult.message || result);
            } catch (e) {
                // Not a JSON object, just a simple message
                setMessage(result);
            }
            
            setStatus('success');
        } catch (error: any) {
            setStatus('error');
            setMessage(error.message || 'An unknown error occurred.');
        }
    };

    const handleAuth = async () => {
        if (isSignInWithEmailLink(auth, window.location.href)) {
          let email = window.localStorage.getItem('emailForSignIn');
          if (!email) {
            email = window.prompt('Please provide your email for verification');
          }
          if (email) {
            try {
              const result = await signInWithEmailLink(auth, email, window.location.href);
              window.localStorage.removeItem('emailForSignIn');
              await processAction(result.user.uid);
            } catch (error) {
              setStatus('error');
              setMessage('Failed to sign in. This link may be expired or invalid.');
            }
          } else {
            setStatus('error');
            setMessage('Email address is required to complete this action.');
          }
        } else {
            // This handles cases where user is already logged in and clicks a link
            const unsubscribe = onAuthStateChanged(auth, async (user) => {
                if (user) {
                    await processAction(user.uid);
                } else {
                    // This case is unlikely if the link is valid but handles edge cases
                    setStatus('error');
                    setMessage('You must be signed in to complete this action. Please sign in and try the link again.');
                }
            });
            return () => unsubscribe();
        }
    }
    
    handleAuth();

  }, [searchParams, router]);


  const renderIcon = () => {
    switch (status) {
      case 'loading':
        return <Loader2 className="h-16 w-16 animate-spin text-primary" />;
      case 'success':
        return <CheckCircle className="h-16 w-16 text-green-500" />;
      case 'error':
        return <AlertTriangle className="h-16 w-16 text-destructive" />;
    }
  };
  
  const getTitle = () => {
    switch (status) {
        case 'loading': return 'Processing...';
        case 'success': return 'Success!';
        case 'error': return 'Verification Failed';
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 text-center">
        <VIMoreLogo className="h-20 w-20 mb-8" />
        <div className="space-y-4 max-w-sm">
            {renderIcon()}
            <h1 className="text-2xl font-bold">{getTitle()}</h1>
            <p className="text-muted-foreground">{message}</p>
            {status !== 'loading' && (
                <Button onClick={() => router.push('/login')}>Go to Login</Button>
            )}
        </div>
    </div>
  );
}
