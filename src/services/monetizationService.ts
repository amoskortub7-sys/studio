

'use server';

import { db } from '@/lib/firebase';
import type { CurrencyPackage, Transaction, PayoutRequest, PurchaseRequest, MobileMoneyAccount, ConversionRates, User } from '@/lib/data';
import { collection, getDocs, doc, getDoc, updateDoc, addDoc, serverTimestamp, query, where, orderBy, Timestamp } from 'firebase/firestore';

// --- Configuration Management ---

export async function getMonetizationConfig(): Promise<{ goldPackages: CurrencyPackage[], diamondPackages: CurrencyPackage[], conversionRates: ConversionRates, platformFee: number }> {
  try {
    const configRef = doc(db, 'config', 'monetization');
    const configSnap = await getDoc(configRef);
    if (configSnap.exists()) {
      return configSnap.data() as any;
    }
    // Return defaults if not found
    return { goldPackages: [], diamondPackages: [], conversionRates: { diamond: { USD: 0, LD: 0 }, gold: { USD: 0, LD: 0 } }, platformFee: 0.1 };
  } catch (error) {
    console.error("Error fetching monetization config: ", error);
    throw new Error('Failed to fetch monetization config.');
  }
}

export async function updateMonetizationConfig(data: Partial<{ goldPackages: CurrencyPackage[], diamondPackages: CurrencyPackage[], conversionRates: ConversionRates, platformFee: number }>): Promise<void> {
  try {
    const configRef = doc(db, 'config', 'monetization');
    await updateDoc(configRef, data, { merge: true });
  } catch (error) {
    console.error("Error updating monetization config: ", error);
    throw new Error('Failed to update monetization config.');
  }
}

export async function getPaymentDetails(): Promise<{ orange: MobileMoneyAccount; mtn: MobileMoneyAccount; momoPSB: MobileMoneyAccount; }> {
    try {
        const docRef = doc(db, 'config', 'paymentDetails');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
            return docSnap.data() as any;
        }
        return { 
            orange: { name: '', number: '' }, 
            mtn: { name: 'Kortu Joseph', number: '+231886567961' }, 
            momoPSB: { name: 'Kortu Joseph', number: '+231886567961' }
        };
    } catch (error) {
        console.error("Error fetching payment details: ", error);
        throw new Error("Could not fetch payment details.");
    }
}

export async function updatePaymentDetails(details: { orange: MobileMoneyAccount; mtn: MobileMoneyAccount; momoPSB: MobileMoneyAccount; }): Promise<void> {
    try {
        const docRef = doc(db, 'config', 'paymentDetails');
        await updateDoc(docRef, details);
    } catch (error) {
        console.error("Error updating payment details: ", error);
        throw new Error("Could not update payment details.");
    }
}

// --- Purchase and Payout Requests ---

export async function getPurchaseRequests(status: 'pending' | 'approved' | 'rejected' | 'all' = 'all'): Promise<PurchaseRequest[]> {
  try {
    const requestsCol = collection(db, 'purchaseRequests');
    let q;
    if (status !== 'all') {
      q = query(requestsCol, where('status', '==', status), orderBy('timestamp', 'desc'));
    } else {
      q = query(requestsCol, orderBy('timestamp', 'desc'));
    }
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id, timestamp: (doc.data().timestamp as Timestamp).toDate() } as PurchaseRequest));
  } catch (error) {
    console.error("Error fetching purchase requests: ", error);
    return [];
  }
}

export async function createPurchaseRequest(request: Omit<PurchaseRequest, 'id' | 'timestamp' | 'status'>): Promise<string> {
    try {
        const docRef = await addDoc(collection(db, 'purchaseRequests'), {
            ...request,
            timestamp: serverTimestamp(),
            status: 'pending'
        });
        return docRef.id;
    } catch (error) {
        console.error("Error creating purchase request: ", error);
        throw new Error("Could not submit purchase request.");
    }
}

export async function updatePurchaseRequestStatus(id: string, status: 'approved' | 'rejected'): Promise<void> {
    try {
        const requestRef = doc(db, 'purchaseRequests', id);
        await updateDoc(requestRef, { status });
    } catch (error) {
        console.error("Error updating purchase request: ", error);
        throw new Error("Could not update purchase request.");
    }
}


export async function getPayoutRequests(status: 'pending' | 'completed' | 'rejected' | 'all' = 'all'): Promise<PayoutRequest[]> {
  try {
    const requestsCol = collection(db, 'payoutRequests');
    let q;
    if (status !== 'all') {
      q = query(requestsCol, where('status', '==', status), orderBy('timestamp', 'desc'));
    } else {
      q = query(requestsCol, orderBy('timestamp', 'desc'));
    }
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id, timestamp: (doc.data().timestamp as Timestamp).toDate() } as PayoutRequest));
  } catch (error) {
    console.error("Error fetching payout requests: ", error);
    return [];
  }
}

export async function createPayoutRequest(request: Omit<PayoutRequest, 'id' | 'timestamp' | 'status' | 'finalAmount'>): Promise<string> {
    // This is now a server-side function. It would be a Cloud Function in a real app.
    // We simulate the server-side verification here.
    const userRef = doc(db, 'users', request.user.id);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
        throw new Error("User not found.");
    }
    const userData = userSnap.data();
    const balance = userData.creatorBalance?.[request.platformCurrency] || 0;

    if (balance < request.amount) {
        throw new Error("Insufficient creator balance.");
    }

    try {
        const docRef = await addDoc(collection(db, 'payoutRequests'), {
            ...request,
            timestamp: serverTimestamp(),
            status: 'pending' // Status is now immediately 'pending'
        });
        return docRef.id;
    } catch (error) {
        console.error("Error creating payout request: ", error);
        throw new Error("Could not submit payout request.");
    }
}

export async function updatePayoutRequestStatus(id: string, status: 'completed' | 'rejected' | 'cancelled'): Promise<void> {
    try {
        const requestRef = doc(db, 'payoutRequests', id);
        await updateDoc(requestRef, { status });
    } catch (error) {
        console.error("Error updating payout request: ", error);
        throw new Error("Could not update payout request.");
    }
}


export async function getTransactions(userId?: string): Promise<Transaction[]> {
  try {
    const transCol = collection(db, 'transactions');
    const q = userId 
      ? query(transCol, where('userId', '==', userId), orderBy('date', 'desc'))
      : query(transCol, orderBy('date', 'desc'));
      
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id, date: (doc.data().date as Timestamp).toDate() } as Transaction));
  } catch (error) {
    console.error("Error fetching transactions: ", error);
    return [];
  }
}

// Function to add a transaction (used internally by other services)
export async function addTransaction(transaction: Omit<Transaction, 'id' | 'date'> & { userId: string }): Promise<string> {
    try {
        const docRef = await addDoc(collection(db, 'transactions'), {
            ...transaction,
            date: serverTimestamp()
        });
        return docRef.id;
    } catch (error) {
        console.error("Error adding transaction: ", error);
        throw new Error("Could not log transaction.");
    }
}


// Server-side function to handle subscriptions
export async function subscribeToCreator(creatorId: string, isCancelling: boolean): Promise<{ success: boolean; message: string; newBalance?: number; }> {
    // This would be a Cloud Function in a real app.
    // For now, we simulate the logic but it's important that this runs on the server.
    // We can't get the current user ID securely here without a proper backend setup.
    // For simulation, we'll assume a hardcoded current user. A real implementation
    // would use `context.auth.uid`.
    const currentUserId = 'user-1'; // Hardcoded for simulation
    const cost = 10;
    
    const userRef = doc(db, 'users', currentUserId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) {
        return { success: false, message: 'User not found.' };
    }
    const userData = userSnap.data();

    if (isCancelling) {
        const currentSubscriptions = userData.subscriptions || [];
        const newSubscriptions = currentSubscriptions.filter((id: string) => id !== creatorId);
        await updateDoc(userRef, { subscriptions: newSubscriptions });
        return { success: true, message: 'Subscription cancelled.' };
    } else {
        if ((userData.diamonds || 0) < cost) {
            return { success: false, message: 'Insufficient funds.' };
        }
        
        const newBalance = (userData.diamonds || 0) - cost;
        const newSubscriptions = [...(userData.subscriptions || []), creatorId];
        
        await updateDoc(userRef, { 
            diamonds: newBalance,
            subscriptions: newSubscriptions
        });
        
        // In a real app, a separate function would credit the creator.
        
        return { success: true, message: 'Subscription successful!', newBalance };
    }
}