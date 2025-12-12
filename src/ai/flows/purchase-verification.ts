
'use server';
/**
 * @fileOverview A secure backend flow for purchasing a verification badge.
 *
 * - purchaseVerification - Handles the logic for deducting currency and updating user status.
 * - PurchaseVerificationInput - The input type for the function.
 * - PurchaseVerificationOutput - The return type for the function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { User } from '@/lib/data';

const PurchaseVerificationInputSchema = z.object({
  userId: z.string().describe('The ID of the user purchasing verification.'),
});
export type PurchaseVerificationInput = z.infer<typeof PurchaseVerificationInputSchema>;

const PurchaseVerificationOutputSchema = z.object({
  success: z.boolean().describe('Whether the purchase was successful.'),
  message: z.string().describe('A message describing the outcome.'),
  newBalance: z.number().optional().describe('The new diamond balance of the user.'),
});
export type PurchaseVerificationOutput = z.infer<typeof PurchaseVerificationOutputSchema>;

export async function purchaseVerification(input: PurchaseVerificationInput): Promise<PurchaseVerificationOutput> {
  return purchaseVerificationFlow(input);
}

const purchaseVerificationFlow = ai.defineFlow(
  {
    name: 'purchaseVerificationFlow',
    inputSchema: PurchaseVerificationInputSchema,
    outputSchema: PurchaseVerificationOutputSchema,
  },
  async ({ userId }) => {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        return { success: false, message: 'User not found.' };
      }

      const user = userSnap.data() as User;
      const cost = user.lastVerified ? 5 : 2; // 5 diamonds for renewal, 2 for first time

      if ((user.diamonds || 0) < cost) {
        return { success: false, message: `Insufficient Diamonds. You need ${cost} 💎.` };
      }

      const newBalance = user.diamonds - cost;

      await updateDoc(userRef, {
        diamonds: newBalance,
        isVerified: true,
        lastVerified: new Date(),
      });

      return { success: true, message: 'Verification successful!', newBalance };
    } catch (error: any) {
      console.error('Verification purchase failed:', error);
      return { success: false, message: error.message || 'An unknown error occurred.' };
    }
  }
);
