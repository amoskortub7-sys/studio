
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
import { processCurrencyTransaction } from '@/services/monetizationService';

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


const processTransactionFlow = ai.defineFlow(
  {
    name: 'processTransactionFlow',
    inputSchema: ProcessTransactionInputSchema,
    outputSchema: ProcessTransactionOutputSchema,
  },
  async (input) => {
    try {
        const result = await processCurrencyTransaction(input);
        return result;
    } catch (error: any) {
      console.error('Transaction failed:', error);
      return { success: false, message: error.message || 'An unknown error occurred.' };
    }
  }
);
