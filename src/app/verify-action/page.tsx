

'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertTriangle, CheckCircle, Loader2, MailCheck } from 'lucide-react';
import { onAuthStateChanged, isSignInWithEmailLink, signInWithEmailLink } from 'firebase/auth';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { VIMoreLogo } from '@/components/icons/logo';
import { createWelcomeNotification } from '@/services/notificationService';
import { Button } from '@/components/ui/button';
import { confirmPasswordReset } from 'firebase/auth';
import { createPayoutRequest } from '@/services/monetizationService';
import type { PayoutRequest } from '@/lib/data';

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

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User is already signed in, we can proceed
        processAction(actionId, user.uid);
      } else {
        // User is not signed in, try to sign them in with the link
        if (isSignInWithEmailLink(auth, window.location.href)) {
          let email = window.localStorage.getItem('emailForSignIn');
          if (!email) {
            // This can happen if the user opens the link on a different device.
            // We can prompt them for their email.
            email = window.prompt('Please provide your email for verification');
          }

          if (email) {
            try {
              const result = await signInWithEmailLink(auth, email, window.location.href);
              window.localStorage.removeItem('emailForSignIn');
              processAction(actionId, result.user.uid);
            } catch (error) {
              setStatus('error');
              setMessage('Failed to sign in with link. It may be expired or invalid.');
            }
          } else {
             setStatus('error');
             setMessage('Email is required to verify this action.');
          }
        } else {
             setStatus('error');
             setMessage('This link is invalid or has expired. Please try again.');
        }
      }
    });

    const processAction = async (id: string, currentUserId: string) => {
      const actionRef = doc(db, 'pendingActions', id);
      const actionSnap = await getDoc(actionRef);

      if (!actionSnap.exists() || actionSnap.data()?.status !== 'pending') {
        setStatus('error');
        setMessage('This action has already been completed or has expired.');
        return;
      }
      
      const action = actionSnap.data();

      if (action.userId !== currentUserId) {
        setStatus('error');
        setMessage('This action is not associated with the signed-in user.');
        return;
      }
      
      try {
        switch (action.actionType) {
          case 'completeSignup':
            await updateDoc(doc(db, 'users', action.userId), { emailVerified: true });
            await createWelcomeNotification(action.userId);
            setStatus('success');
            setMessage('Your account has been successfully verified! You can now log in.');
            break;

          case 'resetPassword':
            const oobCode = new URL(window.location.href).searchParams.get('oobCode');
            if (oobCode) {
              router.push(`/reset-password?oobCode=${oobCode}`);
              return; // Redirect without changing status here
            } else {
              throw new Error('Password reset code not found in link.');
            }
          
          case 'confirmWithdrawal':
            await createPayoutRequest(action.actionData as Omit<PayoutRequest, 'id' | 'timestamp' | 'status' | 'finalAmount'>);
            setStatus('success');
            setMessage('Your withdrawal request has been confirmed and is now being processed.');
            break;

          default:
            throw new Error('Unknown action type.');
        }
        await updateDoc(actionRef, { status: 'completed' });
      } catch (error: any) {
        setStatus('error');
        setMessage(error.message || 'An unknown error occurred while processing your request.');
      }
    };

    return () => unsubscribe();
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

