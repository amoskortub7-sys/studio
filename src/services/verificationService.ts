'use server';

import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, doc, setDoc, deleteDoc, writeBatch, Timestamp } from 'firebase/firestore';
import { createPayoutRequest } from './monetizationService';
import { v4 as uuidv4 } from 'uuid';

const VERIFICATION_EXPIRY_MINUTES = 2;

// In a real app, this would also trigger an email to be sent.
export async function requestPayoutVerification(payoutDetails: any) {
    if (!db) throw new Error("Firestore not initialized.");

    const token = uuidv4();
    const expiresAt = Timestamp.fromMillis(Date.now() + VERIFICATION_EXPIRY_MINUTES * 60 * 1000);

    const verificationRef = doc(db, 'payoutVerifications', token);

    await setDoc(verificationRef, {
        ...payoutDetails,
        expiresAt,
    });
    
    // In a real app, you would use a service like SendGrid to send an email
    // with a link like: `${process.env.NEXT_PUBLIC_BASE_URL}/verify-action?token=${token}`
    console.log(`Verification token created: ${token}. In a real app, an email would be sent.`);

    return { success: true };
}

export async function confirmPayoutVerification(token: string): Promise<{ success: boolean, message: string }> {
    if (!db) throw new Error("Firestore not initialized.");
    
    const verificationRef = doc(db, 'payoutVerifications', token);
    const verificationSnap = await getDoc(verificationRef);

    if (!verificationSnap.exists()) {
        return { success: false, message: "Invalid or expired verification link." };
    }

    const verificationData = verificationSnap.data();

    if (verificationData.expiresAt.toDate() < new Date()) {
        // The link has expired, delete the document
        await deleteDoc(verificationRef);
        return { success: false, message: "Verification link has expired. Please try again." };
    }

    // Token is valid and not expired. Create the real payout request.
    const payoutRequestData = {
        user: verificationData.user,
        amount: verificationData.amount,
        currency: verificationData.currency,
        platformCurrency: verificationData.platformCurrency,
        provider: verificationData.provider,
        accountName: verificationData.accountName,
        accountNumber: verificationData.accountNumber,
    };

    const batch = writeBatch(db);

    try {
        const payoutRequestRef = collection(db, 'payoutRequests');
        // Add the new payout request to the batch
        batch.set(doc(payoutRequestRef), {
            ...payoutRequestData,
            timestamp: Timestamp.now(),
            status: 'pending',
        });

        // Deduct from creator's balance
        const userRef = doc(db, 'users', verificationData.user.id);
        batch.update(userRef, {
            [`creatorBalance.${verificationData.platformCurrency}`]: verificationData.user.creatorBalance[verificationData.platformCurrency] - verificationData.amount
        });

        // Delete the used verification token
        batch.delete(verificationRef);

        // Commit the batch
        await batch.commit();

        return { success: true, message: "Payout request successfully submitted for review!" };

    } catch (error) {
        console.error("Error confirming payout:", error);
        return { success: false, message: "An error occurred while processing your request." };
    }
}
