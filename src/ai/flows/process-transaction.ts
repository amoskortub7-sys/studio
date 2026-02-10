
'use server';
/**
 * @fileOverview A mock AI flow for processing transactions.
 */
import { mockUsers } from '@/lib/mock-data';

type ProcessTransactionInput = {
    fromUserId: string;
    toUserId: string;
    amount: number;
    currency: 'gold' | 'diamond';
    type: 'gift' | 'tip' | 'subscription' | 'unlock';
};

type ProcessTransactionOutput = {
    success: boolean;
    message: string;
    newBalance?: number;
};

export async function processTransaction(input: ProcessTransactionInput): Promise<ProcessTransactionOutput> {
  console.log("(Mock) Processing transaction:", input);

  const fromUser = mockUsers.find(u => u.id === input.fromUserId);
  const toUser = mockUsers.find(u => u.id === input.toUserId);

  if (!fromUser || !toUser) {
    return { success: false, message: "User not found." };
  }

  const currentBalance = fromUser[input.currency];

  if (currentBalance < input.amount) {
    return { success: false, message: "Insufficient funds." };
  }

  const newBalance = currentBalance - input.amount;

  return {
    success: true,
    message: "Transaction successful.",
    newBalance: newBalance,
  };
}
