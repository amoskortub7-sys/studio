
'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, doc, getDoc, deleteDoc, writeBatch, Timestamp, increment } from 'firebase/firestore';
import { v4 as uuidv4 } from 'uuid';
import { getUser } from './userService';

type PayoutRequestData = {
    userId: string;
    amount: number;
    currency: 'gold' | 'diamond';
    provider: 'orange' | 'mtn';
    accountName: string;
    accountNumber: string;
};

// This function creates a verification token and triggers the email flow
export async function requestPayoutVerification(data: PayoutRequestData): Promise<void> {
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + 60 * 1000); // 1 minute from now

    const user = await getUser(data.userId);
    if (!user) {
        throw new Error("User not found.");
    }

    // 1. Store the token and payout data securely
    const verificationRef = doc(db, 'payoutVerificationTokens', token);
    await addDoc(collection(db, 'payoutVerificationTokens'), {
        token: token,
        ...data,
        expiresAt: Timestamp.fromDate(expiresAt),
    });

    // 2. Create the email document that the "Trigger Email" extension will use
    const verificationLink = `${process.env.NEXT_PUBLIC_BASE_URL}/verify-action?mode=customPayout&oobCode=${token}`;
    
    await addDoc(collection(db, 'mail'), {
        to: [user.email],
        message: {
            subject: 'Confirm Your VIMore Payout Request',
            html: `
                <h1>Confirm Your Payout</h1>
                <p>You requested a payout of ${data.amount} ${data.currency}.</p>
                <p>Please click the link below to confirm this request. This link will expire in 1 minute.</p>
                <a href="${verificationLink}" target="_blank">Confirm Payout Request</a>
                <p>If you did not request this, please ignore this email and change your password immediately.</p>
            `,
        },
    });
}

// This function is called by the /verify-action page to finalize the request
export async function confirmPayoutVerification(token: string): Promise<{ success: boolean; message: string }> {
    const verificationRef = doc(db, 'payoutVerificationTokens', token);
    const docSnap = await getDoc(verificationRef);

    if (!docSnap.exists()) {
        return { success: false, message: 'This verification link is invalid or has already been used.' };
    }

    const verificationData = docSnap.data();
    const now = new Date();
    
    if (now > (verificationData.expiresAt as Timestamp).toDate()) {
        await deleteDoc(verificationRef); // Clean up expired token
        return { success: false, message: 'This verification link has expired. Please try again.' };
    }

    // Token is valid, proceed with creating the payout request for admin
    const batch = writeBatch(db);

    // 1. Create the official payout request for admins
    const payoutRequestRef = doc(collection(db, 'payoutRequests'));
    batch.set(payoutRequestRef, {
        userId: verificationData.userId,
        amount: verificationData.amount,
        currency: verificationData.currency,
        platformCurrency: verificationData.currency,
        provider: verificationData.provider,
        accountName: verificationData.accountName,
        accountNumber: verificationData.accountNumber,
        status: 'pending',
        timestamp: serverTimestamp(),
    });

    // 2. Deduct from the user's creator balance
    const userRef = doc(db, 'users', verificationData.userId);
    batch.update(userRef, {
        [`creatorBalance.${verificationData.currency}`]: increment(-verificationData.amount),
    });

    // 3. Delete the used verification token
    batch.delete(verificationRef);
    
    try {
        await batch.commit();
        return { success: true, message: 'Your payout request has been confirmed and is now pending review.' };
    } catch (error: any) {
        console.error("Failed to commit payout verification:", error);
        return { success: false, message: 'An internal error occurred. Please try again.' };
    }
}
