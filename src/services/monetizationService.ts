
'use server';

import { db } from '@/lib/firebase';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where, Timestamp, addDoc, writeBatch, increment, arrayRemove, arrayUnion } from 'firebase/firestore';
import type { CurrencyPackage, MobileMoneyAccount, PurchaseRequest, PayoutRequest, Transaction, Earning, User } from '@/lib/data';
import { CREATOR_TRANSACTION_FEE } from '@/lib/monetization-config';

// --- Config Management ---

export async function getMonetizationConfig() {
    if (!db) throw new Error("Firestore not initialized.");
    const configRef = doc(db, 'config', 'monetization');
    const docSnap = await getDoc(configRef);
    if (docSnap.exists()) {
        return docSnap.data() as { conversionRates: any, goldPackages: CurrencyPackage[], diamondPackages: CurrencyPackage[] };
    }
    // Return default values if not found
    return { conversionRates: { diamond: { USD: 0, LD: 0 }, gold: { USD: 0, LD: 0 } }, goldPackages: [], diamondPackages: [] };
}

export async function updateMonetizationConfig(data: any) {
    if (!db) throw new Error("Firestore not initialized.");
    const configRef = doc(db, 'config', 'monetization');
    await updateDoc(configRef, data, { merge: true });
}

export async function getPaymentDetails() {
    if (!db) throw new Error("Firestore not initialized.");
    const detailsRef = doc(db, 'config', 'paymentDetails');
    const docSnap = await getDoc(detailsRef);
    if (docSnap.exists()) {
        return docSnap.data() as { orange: MobileMoneyAccount, mtn: MobileMoneyAccount, momoPSB: MobileMoneyAccount };
    }
    return { orange: { name: '', number: '' }, mtn: { name: '', number: '' }, momoPSB: { name: '', number: '' } };
}

export async function updatePaymentDetails(details: any) {
    if (!db) throw new Error("Firestore not initialized.");
    const detailsRef = doc(db, 'config', 'paymentDetails');
    await setDoc(detailsRef, details);
}


// --- Purchase & Payout Requests ---

export async function createPurchaseRequest(request: Omit<PurchaseRequest, 'id'|'timestamp'|'status'>): Promise<string> {
    if (!db) throw new Error("Firestore not initialized.");
    const requestRef = collection(db, 'purchaseRequests');
    const docRef = await addDoc(requestRef, {
        ...request,
        timestamp: Timestamp.now(),
        status: 'pending',
    });
    return docRef.id;
}


export async function getPurchaseRequests(status?: 'all' | 'pending' | 'approved' | 'rejected'): Promise<PurchaseRequest[]> {
    if (!db) return [];
    const requestsRef = collection(db, 'purchaseRequests');
    const q = status && status !== 'all' ? query(requestsRef, where('status', '==', status)) : requestsRef;
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PurchaseRequest));
}

export async function updatePurchaseRequestStatus(id: string, status: 'approved' | 'rejected') {
    if (!db) throw new Error("Firestore not initialized.");
    const requestRef = doc(db, 'purchaseRequests', id);
    
    if (status === 'approved') {
        const requestSnap = await getDoc(requestRef);
        const requestData = requestSnap.data() as PurchaseRequest;

        // Use a transaction to ensure atomicity
        const userRef = doc(db, 'users', requestData.user.id);
        const transactionRef = collection(db, 'transactions');
        
        const batch = writeBatch(db);
        
        // Add currency to user's balance
        batch.update(userRef, {
            [requestData.transaction.currency!]: increment(requestData.transaction.amount!)
        });

        // Create transaction record
        batch.set(doc(transactionRef), {
            ...requestData.transaction,
            status: 'Completed',
            date: requestData.timestamp,
        });

        // Update the purchase request status
        batch.update(requestRef, { status: 'approved' });

        await batch.commit();

    } else {
        await updateDoc(requestRef, { status });
    }
}

export async function createPayoutRequest(request: any): Promise<string> {
    if (!db) throw new Error("Firestore not initialized.");
    
    const requestRef = collection(db, 'payoutRequests');
    
    // Deduct from creator balance immediately when the request is created
    const userRef = doc(db, 'users', request.user.id);

    const batch = writeBatch(db);

    // Create the payout request
    const newPayoutRef = doc(requestRef);
    batch.set(newPayoutRef, {
        ...request,
        timestamp: Timestamp.now(),
        status: 'pending',
    });

    // Deduct the balance from the creator
    batch.update(userRef, {
        [`creatorBalance.${request.platformCurrency}`]: increment(-request.amount),
    });

    await batch.commit();
    
    return newPayoutRef.id;
}


export async function getPayoutRequests(status?: 'all' | 'pending' | 'completed' | 'rejected'): Promise<PayoutRequest[]> {
    if (!db) return [];
    const requestsRef = collection(db, 'payoutRequests');
    const q = status && status !== 'all' ? query(requestsRef, where('status', '==', status)) : requestsRef;
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PayoutRequest));
}

export async function updatePayoutRequestStatus(id: string, status: 'completed' | 'rejected') {
    if (!db) throw new Error("Firestore not initialized.");
    const requestRef = doc(db, 'payoutRequests', id);
    await updateDoc(requestRef, { status });

    // If rejected, refund the amount to the creator
    if (status === 'rejected') {
        const requestSnap = await getDoc(requestRef);
        const requestData = requestSnap.data() as PayoutRequest;
        if (requestData) {
            const userRef = doc(db, 'users', requestData.user.id);
            await updateDoc(userRef, {
                [`creatorBalance.${requestData.platformCurrency}`]: increment(requestData.amount),
            });
        }
    }
}

// --- Transactions and Earnings ---

export async function getTransactions(userId?: string): Promise<Transaction[]> {
    if (!db) return [];
    const transactionsRef = collection(db, 'transactions');
    const q = userId ? query(transactionsRef, where('userId', '==', userId)) : transactionsRef;
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
}

export async function getEarnings(userId: string): Promise<Earning[]> {
    if (!db) return [];
    const earningsRef = collection(db, 'earnings');
    const q = query(earningsRef, where('toUserId', '==', userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Earning));
}

export async function addTransaction(transaction: Omit<Transaction, 'id' | 'date' | 'status'>): Promise<string> {
    if (!db) throw new Error("Firestore not initialized.");
    const transactionRef = collection(db, 'transactions');
    const docRef = await addDoc(transactionRef, {
        ...transaction,
        date: Timestamp.now(),
        status: 'Completed'
    });
    return docRef.id;
}

// --- High-Level Monetization Flows ---

export async function processCurrencyTransaction(input: { fromUserId: string, toUserId: string, amount: number, currency: 'gold' | 'diamond', type: 'gift' | 'tip' | 'unlock' }) {
    if (!db) throw new Error("Firestore not initialized.");

    const { fromUserId, toUserId, amount, currency, type } = input;
    const fromUserRef = doc(db, 'users', fromUserId);
    const toUserRef = doc(db, 'users', toUserId);

    const fromUserSnap = await getDoc(fromUserRef);
    if (!fromUserSnap.exists() || fromUserSnap.data()?.[currency] < amount) {
        return { success: false, message: 'Insufficient funds.' };
    }

    const amountToCreator = Math.round(amount * (1 - CREATOR_TRANSACTION_FEE));

    const batch = writeBatch(db);

    // Deduct from sender
    batch.update(fromUserRef, { [currency]: increment(-amount) });

    // Add to creator's balance
    batch.update(toUserRef, { [`creatorBalance.${currency}`]: increment(amountToCreator) });

    // Add transaction record for sender
    const transactionsRef = collection(db, 'transactions');
    batch.set(doc(transactionsRef), {
        userId: fromUserId,
        type: type,
        toUserId: toUserId,
        cost: amount,
        currency,
        date: Timestamp.now(),
        status: 'Completed',
    });
    
    // Add earning record for receiver
    const earningsRef = collection(db, 'earnings');
     batch.set(doc(earningsRef), {
        userId: toUserId,
        type: type,
        fromUserId: fromUserId,
        amount: amountToCreator,
        currency,
        date: Timestamp.now(),
    });


    await batch.commit();

    return { success: true, newBalance: fromUserSnap.data()?.[currency] - amount };
}

export async function debitUserForPlatformFeature(userId: string, cost: number, currency: 'gold' | 'diamond', feature: string) {
    if (!db) throw new Error("Firestore not initialized.");

    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists() || userSnap.data()?.[currency] < cost) {
        return { success: false, message: 'Insufficient funds.' };
    }

    const batch = writeBatch(db);

    // 1. Deduct currency from user
    batch.update(userRef, { [currency]: increment(-cost) });

    // 2. Create a transaction record for auditing
    const transactionsRef = collection(db, 'transactions');
    batch.set(doc(transactionsRef), {
        userId: userId,
        type: 'purchase',
        package: feature, // e.g., "Post Boost"
        price: `${cost} ${currency === 'diamond' ? '💎' : '🪙'}`,
        amount: cost,
        currency: currency,
        date: Timestamp.now(),
        status: 'Completed'
    });

    await batch.commit();

    return { success: true, newBalance: userSnap.data()?.[currency] - cost };
}

export async function subscribeToCreator(currentUserId: string, creatorId: string, isCancelling: boolean) {
    if (!db) throw new Error("Firestore not initialized.");
    
    const cost = 10; // 10 Diamonds
    const currentUserRef = doc(db, 'users', currentUserId);
    const creatorRef = doc(db, 'users', creatorId);

    if (isCancelling) {
        await updateDoc(currentUserRef, { subscriptions: arrayRemove(creatorId) });
        return { success: true, message: "Subscription cancelled." };
    }

    const userSnap = await getDoc(currentUserRef);
    if (!userSnap.exists() || userSnap.data().diamonds < cost) {
        return { success: false, message: 'Insufficient funds.' };
    }
    
    const batch = writeBatch(db);
    batch.update(currentUserRef, {
        diamonds: increment(-cost),
        subscriptions: arrayUnion(creatorId)
    });
    batch.update(creatorRef, {
        'creatorBalance.diamonds': increment(cost * (1 - CREATOR_TRANSACTION_FEE)) // Creator gets their cut
    });

    const transactionsRef = collection(db, 'transactions');
    batch.set(doc(transactionsRef), {
        userId: currentUserId,
        type: 'subscription',
        toUserId: creatorId,
        price: `${cost} 💎`,
        amount: cost,
        currency: 'diamond',
        date: Timestamp.now(),
        status: 'Completed'
    });

    await batch.commit();
    return { success: true, message: "Subscribed successfully!", newBalance: userSnap.data().diamonds - cost };
}

export async function executeVerificationPurchase(userId: string) {
    if (!db) throw new Error("Firestore not initialized.");
    
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) return { success: false, message: 'User not found.' };

    const cost = userSnap.data().isVerified ? 5 : 2; // Cheaper for first time
    
    const paymentResult = await debitUserForPlatformFeature(userId, cost, 'diamond', 'Verification Badge');
    
    if (paymentResult.success) {
        await updateDoc(userRef, {
            isVerified: true,
            lastVerified: Timestamp.now()
        });
        return { success: true, newBalance: paymentResult.newBalance };
    } else {
        return { success: false, message: paymentResult.message };
    }
}
