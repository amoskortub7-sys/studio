
'use server';

import { db } from '@/lib/firebase';
import { doc, runTransaction, updateDoc, arrayUnion, arrayRemove, increment } from 'firebase/firestore';
import type { User } from '@/lib/data';
import { CREATOR_TRANSACTION_FEE } from '@/lib/monetization-config';

type TransactionType = 'gift' | 'tip' | 'subscription' | 'unlock';

export async function processTransaction(
    fromUserId: string, 
    toUserId: string, 
    amount: number, 
    currency: 'gold' | 'diamond', 
    type: TransactionType
): Promise<{ success: boolean; message: string; newBalance?: number; }> {
    
    const fromUserRef = doc(db, 'users', fromUserId);
    const toUserRef = doc(db, 'users', toUserId);
    const creatorAmount = Math.floor(amount * (1 - CREATOR_TRANSACTION_FEE));
    
    try {
        let newBalance = 0;
        await runTransaction(db, async (transaction) => {
            const fromUserDoc = await transaction.get(fromUserRef);
            const toUserDoc = await transaction.get(toUserRef);

            if (!fromUserDoc.exists() || !toUserDoc.exists()) {
                throw new Error("User not found.");
            }

            const fromUserData = fromUserDoc.data() as User;

            if ((fromUserData[currency] || 0) < amount) {
                throw new Error("Insufficient funds.");
            }
            
            // Debit from sender
            transaction.update(fromUserRef, { [currency]: increment(-amount) });
            
            // Credit creator's creatorBalance (adjusting for platform fee)
            transaction.update(toUserRef, { [`creatorBalance.${currency}`]: increment(creatorAmount) });

            newBalance = fromUserData[currency] - amount;
        });

        // TODO: Log this transaction to a `transactions` collection for history.

        return { success: true, message: "Transaction successful.", newBalance };

    } catch (error: any) {
        console.error("Transaction failed:", error);
        return { success: false, message: error.message || "An unexpected error occurred." };
    }
}

export async function processVerificationPurchase(userId: string): Promise<{ success: boolean; message: string; newBalance?: number; }> {
    const userRef = doc(db, 'users', userId);
    
    try {
        let newBalance = 0;
        await runTransaction(db, async (transaction) => {
            const userDoc = await transaction.get(userRef);
            if (!userDoc.exists()) {
                throw new Error("User not found.");
            }
            const userData = userDoc.data() as User;
            const cost = userData.lastVerified ? 5 : 2; // 5 diamonds for renewal, 2 for first time

            if ((userData.diamonds || 0) < cost) {
                throw new Error(`Insufficient Diamonds. You need ${cost} 💎.`);
            }

            transaction.update(userRef, {
                diamonds: increment(-cost),
                isVerified: true,
                lastVerified: new Date(),
            });
            
            newBalance = userData.diamonds - cost;
        });
        
        return { success: true, message: "Verification successful!", newBalance };
    } catch (error: any) {
        return { success: false, message: error.message || "Could not complete purchase." };
    }
}


export async function processSubscription(currentUserId: string, creatorId: string, isCancelling: boolean): Promise<{ success: boolean; message: string; newBalance?: number; }> {
    const currentUserRef = doc(db, 'users', currentUserId);
    const creatorRef = doc(db, 'users', creatorId);

    if (isCancelling) {
        await updateDoc(currentUserRef, { subscriptions: arrayRemove(creatorId) });
        return { success: true, message: 'Subscription cancelled.' };
    }

    const cost = 10; // 10 diamonds
    const creatorAmount = cost * (1 - CREATOR_TRANSACTION_FEE);

    try {
        let newBalance = 0;
        await runTransaction(db, async (transaction) => {
            const currentUserDoc = await transaction.get(currentUserRef);
            if (!currentUserDoc.exists()) {
                throw new Error("Current user not found.");
            }
            const currentUserData = currentUserDoc.data() as User;

            if ((currentUserData.diamonds || 0) < cost) {
                throw new Error("Insufficient funds.");
            }

            // Debit user, add subscription, credit creator
            transaction.update(currentUserRef, { 
                diamonds: increment(-cost),
                subscriptions: arrayUnion(creatorId)
            });
            transaction.update(creatorRef, { [`creatorBalance.diamonds`]: increment(creatorAmount) });

            newBalance = currentUserData.diamonds - cost;
        });
        return { success: true, message: "Subscribed successfully!", newBalance };
    } catch (error: any) {
        return { success: false, message: error.message || "An error occurred." };
    }
}
