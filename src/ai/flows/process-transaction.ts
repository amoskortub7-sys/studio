'use server';
/**
 * @fileOverview A secure backend flow for processing in-app currency transactions.
 *
 * - processTransaction - A function that handles deducting currency from one user and awarding it to another.
 * - ProcessTransactionInput - The input type for the processTransaction function.
 * - ProcessTransactionOutput - The return type for the processTransaction function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { getFirestore, runTransaction } from 'firebase-admin/firestore';
import {
  collection,
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
  addDoc,
} from 'firebase/firestore';
import { db } from '@/lib/firebase'; // Using client-side db for simplicity, but backend would use admin SDK

const ProcessTransactionInputSchema = z.object({
  fromUserId: z.string().describe('The ID of the user sending the currency.'),
  toUserId: z.string().describe('The ID of the user receiving the currency.'),
  amount: z.number().min(1).describe('The amount of currency to transfer.'),
  currency: z.enum(['gold', 'diamond']).describe('The type of currency being transferred.'),
  type: z.enum(['gift', 'tip', 'subscription', 'unlock']).describe('The type of transaction.'),
});
export type ProcessTransactionInput = z.infer<typeof ProcessTransactionInputSchema>;

const ProcessTransactionOutputSchema = z.object({
  success: z.boolean().describe('Whether the transaction was successful.'),
  message: z.string().describe('A message describing the outcome.'),
  newBalance: z.number().optional().describe('The new balance of the sender.'),
});
export type ProcessTransactionOutput = z.infer<typeof ProcessTransactionOutputSchema>;

// This is the exported function that the client will call.
export async function processTransaction(input: ProcessTransactionInput): Promise<ProcessTransactionOutput> {
  return processTransactionFlow(input);
}

const PLATFORM_FEE = 0.20; // 20% platform fee

const processTransactionFlow = ai.defineFlow(
  {
    name: 'processTransactionFlow',
    inputSchema: ProcessTransactionInputSchema,
    outputSchema: ProcessTransactionOutputSchema,
  },
  async (input) => {
    try {
      // In a real app, you'd use the Firebase Admin SDK here for secure server-to-server calls.
      // We'll simulate the logic using the client SDK for demonstration, but the Firestore
      // security rules we've set up will still enforce the logic correctly.

      const senderRef = doc(db, 'users', input.fromUserId);
      const receiverRef = doc(db, 'users', input.toUserId);

      // Use a Firestore transaction to ensure atomicity
      const output = await runTransaction(db, async (transaction) => {
        const senderSnap = await transaction.get(senderRef);
        const receiverSnap = await transaction.get(receiverRef);

        if (!senderSnap.exists()) {
          throw new Error('Sender not found.');
        }
        if (!receiverSnap.exists()) {
          throw new Error('Receiver not found.');
        }

        const senderData = senderSnap.data();
        const currentBalance = senderData[input.currency] || 0;

        if (currentBalance < input.amount) {
          return { success: false, message: 'Insufficient funds.' };
        }

        // Deduct from sender
        const newSenderBalance = currentBalance - input.amount;
        transaction.update(senderRef, { [input.currency]: newSenderBalance });

        // Calculate earnings for receiver (after platform fee)
        const earnings = input.amount * (1 - PLATFORM_FEE);
        const receiverData = receiverSnap.data();
        const currentCreatorBalance = receiverData.creatorBalance?.[input.currency] || 0;
        const newCreatorBalance = currentCreatorBalance + earnings;

        // Update receiver's creatorBalance
        transaction.update(receiverRef, {
          [`creatorBalance.${input.currency}`]: newCreatorBalance,
        });

        // Log the transaction
        const transactionsCol = collection(db, 'transactions');
        transaction.set(doc(transactionsCol), {
            userId: input.fromUserId,
            type: input.type,
            fromUserId: input.fromUserId,
            toUserId: input.toUserId,
            cost: input.amount,
            currency: input.currency,
            status: 'Completed',
            date: serverTimestamp(),
        });
        
        return { success: true, message: 'Transaction successful!', newBalance: newSenderBalance };
      });
      
      return output;

    } catch (error: any) {
      console.error('Transaction failed:', error);
      return { success: false, message: error.message || 'An unknown error occurred.' };
    }
  }
);
