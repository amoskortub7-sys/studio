
'use server';

import { databases, ID, Query, DATABASE_ID, USERS_COLLECTION_ID, PAYOUT_REQUESTS_COLLECTION_ID } from '@/lib/appwrite';
import { getUser } from './userService';

// Appwrite does not have a direct equivalent of Firestore's Trigger Email extension with custom links.
// A common pattern is to create a verification record and send a simple code.
// However, to keep the flow similar, we will simulate the token system.

const PAYOUT_VERIFICATION_COLLECTION_ID = 'payoutVerificationTokens';

type PayoutRequestData = {
    userId: string;
    amount: number;
    currency: 'gold' | 'diamond';
    provider: 'orange' | 'mtn';
    accountName: string;
    accountNumber: string;
};

export async function requestPayoutVerification(data: PayoutRequestData): Promise<void> {
    const token = ID.unique();
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString(); // 5 minutes

    const user = await getUser(data.userId);
    if (!user) {
        throw new Error("User not found.");
    }

    // 1. Store token and payout data
    await databases.createDocument(DATABASE_ID, PAYOUT_VERIFICATION_COLLECTION_ID, token, {
        ...data,
        expiresAt: expiresAt,
    });

    // 2. Trigger email (simulated)
    const verificationLink = `${process.env.NEXT_PUBLIC_BASE_URL}/verify-action?mode=customPayout&oobCode=${token}`;
    
    // In a real app, this would use a mail service or an Appwrite Function.
    // For now, we log the link to the console for development.
    console.warn(
      `\n\n--- 📧 SIMULATED EMAIL 📧 ---\n` +
      `ACTION: Payout Verification\n` +
      `TO: ${user.email}\n` +
      `\n` +
      `Please click the link below to confirm your payout request:\n` +
      `${verificationLink}\n` +
      `---------------------------\n\n`
    );
}

export async function confirmPayoutVerification(token: string): Promise<{ success: boolean; message: string }> {
    try {
        const verificationDoc = await databases.getDocument(DATABASE_ID, PAYOUT_VERIFICATION_COLLECTION_ID, token) as any;

        const now = new Date();
        if (now > new Date(verificationDoc.expiresAt)) {
            await databases.deleteDocument(DATABASE_ID, PAYOUT_VERIFICATION_COLLECTION_ID, token);
            return { success: false, message: 'This verification link has expired. Please try again.' };
        }

        // Token is valid, proceed
        
        // 1. Create the official payout request
        await databases.createDocument(DATABASE_ID, PAYOUT_REQUESTS_COLLECTION_ID, ID.unique(), {
            userId: verificationDoc.userId,
            amount: verificationDoc.amount,
            currency: verificationDoc.currency,
            platformCurrency: verificationDoc.currency,
            provider: verificationDoc.provider,
            accountName: verificationDoc.accountName,
            accountNumber: verificationDoc.accountNumber,
            status: 'pending',
            timestamp: new Date().toISOString(),
        });

        // 2. Deduct from the user's creator balance
        const user = await getUser(verificationDoc.userId);
        if (!user) throw new Error("User not found during confirmation.");
        
        const currentBalance = user.creatorBalance?.[verificationDoc.currency as 'gold' | 'diamond'] || 0;
        const newBalance = currentBalance - verificationDoc.amount;
        const updatedCreatorBalance = {
            ...(user.creatorBalance || { gold: 0, diamonds: 0 }),
            [verificationDoc.currency]: newBalance
        };

        await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, verificationDoc.userId, {
            creatorBalance: updatedCreatorBalance
        });

        // 3. Delete the used verification token
        await databases.deleteDocument(DATABASE_ID, PAYOUT_VERIFICATION_COLLECTION_ID, token);
        
        return { success: true, message: 'Your payout request has been confirmed and is now pending review.' };

    } catch (error: any) {
        if (error.code === 404) {
            return { success: false, message: 'This verification link is invalid or has already been used.' };
        }
        console.error("Failed to commit payout verification:", error);
        return { success: false, message: 'An internal error occurred. Please try again.' };
    }
}
