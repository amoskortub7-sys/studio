
'use server';

import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { createWelcomeNotification } from './notificationService';
import { createPayoutRequest } from './monetizationService';
import type { PayoutRequest } from '@/lib/data';

export async function processVerificationAction(actionId: string, userId: string): Promise<string> {
  const actionRef = doc(db, 'pendingActions', actionId);
  const actionSnap = await getDoc(actionRef);

  if (!actionSnap.exists() || actionSnap.data()?.status !== 'pending') {
    throw new Error('This action has already been completed or has expired.');
  }
  
  const action = actionSnap.data();

  if (action.userId !== userId) {
    throw new Error('This action is not associated with the signed-in user.');
  }
  
  let message = '';
  let redirectPath: string | undefined = undefined;

  switch (action.actionType) {
    case 'completeSignup':
      await updateDoc(doc(db, 'users', action.userId), { emailVerified: true });
      await createWelcomeNotification(action.userId);
      message = 'Your account has been successfully verified! You can now log in.';
      break;

    case 'resetPassword':
      // This case is special, it just redirects. The page will handle the rest.
      // We just verify the action is valid.
      redirectPath = `/reset-password?oobCode=${action.actionData.oobCode}`;
      message = 'Redirecting to password reset...';
      break;
    
    case 'confirmWithdrawal':
      await createPayoutRequest(action.actionData as Omit<PayoutRequest, 'id' | 'timestamp' | 'status' | 'finalAmount'>);
      message = 'Your withdrawal request has been confirmed and is now being processed.';
      break;

    default:
      throw new Error('Unknown action type.');
  }

  await updateDoc(actionRef, { status: 'completed', completedAt: serverTimestamp() });
  
  if (redirectPath) {
    // Special case for redirecting
    return JSON.stringify({ message, redirect: redirectPath });
  }

  return message;
}
