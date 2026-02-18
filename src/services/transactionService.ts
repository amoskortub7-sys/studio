
'use server';

import { databases, ID, Query, DATABASE_ID, USERS_COLLECTION_ID, TRANSACTIONS_COLLECTION_ID } from '@/lib/appwrite';
import type { User } from '@/lib/data';
import { CREATOR_TRANSACTION_FEE } from '@/lib/monetization-config';
import { logError } from './errorLogService';
import { getUser } from './userService';

type TransactionType = 'gift' | 'tip' | 'subscription' | 'unlock';

export async function processTransaction(
    fromUserId: string, 
    toUserId: string, 
    amount: number, 
    currency: 'gold' | 'diamond', 
    type: TransactionType
): Promise<{ success: boolean; message: string; newBalance?: number; }> {
    
    const creatorAmount = Math.floor(amount * (1 - CREATOR_TRANSACTION_FEE));
    
    try {
        const fromUser = await getUser(fromUserId);
        const toUser = await getUser(toUserId);

        if (!fromUser || !toUser) {
            throw new Error("User not found.");
        }

        const currentBalance = fromUser[currency] || 0;
        if (currentBalance < amount) {
            throw new Error("Insufficient funds.");
        }

        const newBalance = currentBalance - amount;

        // Update sender's balance
        await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, fromUserId, { [currency]: newBalance });
        
        // Update receiver's creator balance
        const currentCreatorBalance = toUser.creatorBalance?.[currency] || 0;
        const newCreatorBalance = currentCreatorBalance + creatorAmount;
        const updatedCreatorBalance = {
            ...(toUser.creatorBalance || { gold: 0, diamonds: 0 }),
            [currency]: newCreatorBalance,
        };
        await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, toUserId, { creatorBalance: updatedCreatorBalance });

        // Log the transaction
        await databases.createDocument(DATABASE_ID, TRANSACTIONS_COLLECTION_ID, ID.unique(), {
            type,
            fromUserId,
            fromUserName: fromUser.name,
            toUserId,
            toUserName: toUser.name,
            cost: amount,
            currency,
            date: new Date().toISOString(),
            status: 'Completed'
        });

        return { success: true, message: "Transaction successful.", newBalance };

    } catch (error: any) {
        console.error("Transaction failed:", error);
        await logError(error, {
            source: 'processTransaction',
            fromUserId,
            toUserId,
            amount,
            currency,
            type,
        });
        return { success: false, message: error.message || "An unexpected error occurred." };
    }
}

export async function processVerificationPurchase(userId: string): Promise<{ success: boolean; message: string; newBalance?: number; }> {
    try {
        const user = await getUser(userId);
        if (!user) {
            throw new Error("User not found.");
        }
        const cost = user.lastVerified ? 5 : 2; // 5 diamonds for renewal, 2 for first time
        const currentBalance = user.diamonds || 0;

        if (currentBalance < cost) {
            throw new Error(`Insufficient Diamonds. You need ${cost} 💎.`);
        }
        
        const newBalance = currentBalance - cost;

        await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, userId, {
            diamonds: newBalance,
            isVerified: true,
            lastVerified: new Date().toISOString(),
        });

        // Log the transaction
        await databases.createDocument(DATABASE_ID, TRANSACTIONS_COLLECTION_ID, ID.unique(), {
            type: 'verification',
            fromUserId: userId,
            toUserId: 'platform',
            cost,
            currency: 'diamond',
            date: new Date().toISOString(),
            status: 'Completed'
        });
        
        return { success: true, message: "Verification successful!", newBalance };
    } catch (error: any) {
        await logError(error, { source: 'processVerificationPurchase', userId });
        return { success: false, message: error.message || "Could not complete purchase." };
    }
}

export async function processSubscription(currentUserId: string, creatorId: string, isCancelling: boolean): Promise<{ success: boolean; message: string; newBalance?: number; }> {
    const cost = 10; // 10 diamonds
    const creatorAmount = cost * (1 - CREATOR_TRANSACTION_FEE);

    try {
        const currentUser = await getUser(currentUserId);
        if (!currentUser) throw new Error("Current user not found.");

        if (isCancelling) {
            const updatedSubs = (currentUser.subscriptions || []).filter(id => id !== creatorId);
            await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, currentUserId, {
                subscriptions: updatedSubs
            });
            return { success: true, message: 'Subscription cancelled.' };
        }

        // Subscribing
        const creator = await getUser(creatorId);
        if (!creator) throw new Error("Creator not found.");

        const currentBalance = currentUser.diamonds || 0;
        if (currentBalance < cost) {
            throw new Error("Insufficient funds.");
        }

        const newBalance = currentBalance - cost;
        const newSubscriptions = [...(currentUser.subscriptions || []), creatorId];

        // Update subscriber
        await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, currentUserId, {
            diamonds: newBalance,
            subscriptions: newSubscriptions
        });

        // Update creator's balance
        const currentCreatorBalance = creator.creatorBalance?.diamonds || 0;
        const newCreatorBalance = currentCreatorBalance + creatorAmount;
        const updatedCreatorBalance = {
            ...(creator.creatorBalance || { gold: 0, diamonds: 0 }),
            diamonds: newCreatorBalance
        };
        await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, creatorId, {
            creatorBalance: updatedCreatorBalance
        });

        // Log transaction
        await databases.createDocument(DATABASE_ID, TRANSACTIONS_COLLECTION_ID, ID.unique(), {
            type: 'subscription',
            fromUserId: currentUserId,
            fromUserName: currentUser.name,
            toUserId: creatorId,
            toUserName: creator.name,
            cost,
            currency: 'diamond',
            date: new Date().toISOString(),
            status: 'Completed'
        });

        return { success: true, message: "Subscribed successfully!", newBalance };

    } catch (error: any) {
        await logError(error, { source: 'processSubscription', currentUserId, creatorId, isCancelling });
        return { success: false, message: error.message || "An error occurred." };
    }
}
