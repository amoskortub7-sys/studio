
'use server';
/**
 * @fileOverview A mock AI flow for handling profile verification purchases.
 */
import { mockUsers } from '@/lib/mock-data';

type PurchaseVerificationInput = {
    userId: string;
};

type PurchaseVerificationOutput = {
    success: boolean;
    message: string;
    newBalance?: number;
};

export async function purchaseVerification(input: PurchaseVerificationInput): Promise<PurchaseVerificationOutput> {
  console.log("(Mock) Verifying purchase for user:", input.userId);
  
  const user = mockUsers.find(u => u.id === input.userId);
  if (!user) {
    return { success: false, message: "User not found." };
  }
  
  const cost = user.lastVerified ? 5 : 2;

  if (user.diamonds < cost) {
    return { success: false, message: `Insufficient Diamonds. You need ${cost} 💎.` };
  }

  const newBalance = user.diamonds - cost;

  return {
    success: true,
    message: "Verification successful!",
    newBalance,
  };
}
