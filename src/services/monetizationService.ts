

'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc, updateDoc, setDoc, serverTimestamp, query, where, orderBy, addDoc } from 'firebase/firestore';
import type { CurrencyPackage, Transaction, PayoutRequest, PurchaseRequest, MobileMoneyAccount, ConversionRates, User } from '@/lib/data';
import { getUser } from './userService';

// --- Configuration Management ---

export async function getMonetizationConfig(): Promise<{ goldPackages: CurrencyPackage[], diamondPackages: CurrencyPackage[], conversionRates: ConversionRates, platformFee: number }> {
  const configRef = doc(db, 'app-config', 'monetization');
  const configSnap = await getDoc(configRef);
  if (!configSnap.exists()) {
    throw new Error('Monetization config not found!');
  }
  return configSnap.data() as any;
}

export async function updateMonetizationConfig(data: Partial<{ goldPackages: CurrencyPackage[], diamondPackages: CurrencyPackage[], conversionRates: ConversionRates, platformFee: number }>): Promise<void> {
  const configRef = doc(db, 'app-config', 'monetization');
  await updateDoc(configRef, data);
}

export async function getPaymentDetails(): Promise<{ orange: MobileMoneyAccount; mtn: MobileMoneyAccount; momoPSB: MobileMoneyAccount; }> {
    const detailsRef = doc(db, 'app-config', 'paymentDetails');
    const detailsSnap = await getDoc(detailsRef);
    if (!detailsSnap.exists()) {
        // Return default empty state if not found
        return { 
            orange: { name: '', number: '' }, 
            mtn: { name: '', number: '' }, 
            momoPSB: { name: '', number: '' }
        };
    }
    return detailsSnap.data() as any;
}

export async function updatePaymentDetails(details: { orange: MobileMoneyAccount; mtn: MobileMoneyAccount; momoPSB: MobileMoneyAccount; }): Promise<void> {
    const detailsRef = doc(db, 'app-config', 'paymentDetails');
    await setDoc(detailsRef, details);
}

// --- Purchase and Payout Requests ---
const requestFromFirestore = async (docSnap: any): Promise<any> => {
    const data = docSnap.data();
    const user = await getUser(data.user.id);
    return {
        id: docSnap.id,
        ...data,
        user,
        timestamp: data.timestamp.toDate(),
    };
};


export async function getPurchaseRequests(status: 'pending' | 'approved' | 'rejected' | 'all' = 'all'): Promise<PurchaseRequest[]> {
  const requestsCol = collection(db, 'purchaseRequests');
  let q;
  if (status === 'all') {
      q = requestsCol;
  } else {
      q = query(requestsCol, where('status', '==', status));
  }
  const snapshot = await getDocs(q);
  return Promise.all(snapshot.docs.map(doc => requestFromFirestore(doc)));
}

export async function createPurchaseRequest(request: Omit<PurchaseRequest, 'id' | 'timestamp' | 'status'>): Promise<string> {
    const newRequestRef = doc(collection(db, 'purchaseRequests'));
    const requestData = {
        ...request,
        user: { id: request.user.id, name: request.user.name, username: request.user.username }, // Store a snapshot
        timestamp: serverTimestamp(),
        status: 'pending'
    };
    await setDoc(newRequestRef, requestData);
    return newRequestRef.id;
}

export async function updatePurchaseRequestStatus(id: string, status: 'approved' | 'rejected'): Promise<void> {
    const requestRef = doc(db, 'purchaseRequests', id);
    await updateDoc(requestRef, { status });
    // In a real app, a Cloud Function would listen to this change and award currency if approved.
}


export async function getPayoutRequests(status: 'pending' | 'completed' | 'rejected' | 'all' = 'all'): Promise<PayoutRequest[]> {
  const requestsCol = collection(db, 'payoutRequests');
  let q;
  if (status === 'all') {
      q = requestsCol;
  } else {
      q = query(requestsCol, where('status', '==', status));
  }
  const snapshot = await getDocs(q);
  return Promise.all(snapshot.docs.map(doc => requestFromFirestore(doc)));
}

// This function is now called *after* email verification.
export async function createPayoutRequest(request: Omit<PayoutRequest, 'id' | 'timestamp' | 'status' | 'finalAmount'>): Promise<string> {
    const userRef = doc(db, 'users', request.user.id);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) throw new Error("User not found.");

    const userData = userSnap.data() as User;
    const balance = userData.creatorBalance?.[request.platformCurrency] || 0;

    if (balance < request.amount) {
        throw new Error("Insufficient creator balance.");
    }

    // Deduct from creator balance
    const newBalance = balance - request.amount;
    await updateDoc(userRef, {
        [`creatorBalance.${request.platformCurrency}`]: newBalance,
    });

    // Create the payout request
    const newRequestRef = doc(collection(db, 'payoutRequests'));
    const requestData = {
        ...request,
        user: { id: request.user.id, name: request.user.name, username: request.user.username },
        timestamp: serverTimestamp(),
        status: 'pending'
    };
    await setDoc(newRequestRef, requestData);
    
    return newRequestRef.id;
}

// New function to initiate the verification process for a payout
export async function initiatePayoutVerification(
  data: (Omit<PayoutRequest, 'id' | 'timestamp' | 'status' | 'finalAmount'> & {actionType?: 'confirmWithdrawal'}) | {actionType: 'completeSignup', user: any}
): Promise<string> {
  const newActionRef = doc(collection(db, 'pendingActions'));
  let actionData;

  if (data.actionType === 'completeSignup') {
    actionData = {
      userId: data.user.uid,
      actionType: 'completeSignup',
      createdAt: serverTimestamp(),
      status: 'pending',
    };
  } else {
     actionData = {
      userId: data.user.id,
      actionType: 'confirmWithdrawal',
      actionData: {
          user: { id: data.user.id, name: data.user.name, username: data.user.username },
          amount: data.amount,
          currency: data.currency,
          platformCurrency: data.platformCurrency,
          provider: data.provider,
          accountName: data.accountName,
          accountNumber: data.accountNumber,
      },
      createdAt: serverTimestamp(),
      status: 'pending',
    };
  }

  await setDoc(newActionRef, actionData);
  return newActionRef.id;
}


export async function updatePayoutRequestStatus(id: string, status: 'completed' | 'rejected' | 'cancelled'): Promise<void> {
    const requestRef = doc(db, 'payoutRequests', id);
    await updateDoc(requestRef, { status });
    // If rejected/cancelled, a Cloud Function could refund the user's creatorBalance.
}


export async function getTransactions(userId?: string): Promise<Transaction[]> {
  const txCol = collection(db, 'transactions');
   let q;
  if (userId) {
    q = query(txCol, where('userId', '==', userId), orderBy('date', 'desc'));
  } else {
    q = query(txCol, orderBy('date', 'desc'));
  }
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      date: doc.data().date.toDate(),
  })) as Transaction[];
}

export async function addTransaction(transaction: Omit<Transaction, 'id' | 'date'> & { userId: string }): Promise<string> {
    const newTxRef = doc(collection(db, 'transactions'));
    const txData = {
        ...transaction,
        date: serverTimestamp(),
    };
    await setDoc(newTxRef, txData);
    return newTxRef.id;
}


// Server-side function to handle subscriptions
export async function subscribeToCreator(currentUserId: string, creatorId: string, isCancelling: boolean): Promise<{ success: boolean; message: string; newBalance?: number; }> {
    if (!currentUserId) throw new Error("Not authenticated");

    const cost = 10;
    const userRef = doc(db, 'users', currentUserId);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) throw new Error("Current user not found in database.");

    const userData = userSnap.data() as User;

    if (isCancelling) {
        const updatedSubs = (userData.subscriptions || []).filter(id => id !== creatorId);
        await updateDoc(userRef, { subscriptions: updatedSubs });
        return { success: true, message: 'Subscription cancelled.' };
    } else {
        if ((userData.diamonds || 0) < cost) {
            return { success: false, message: 'Insufficient funds.' };
        }
        
        const newBalance = userData.diamonds - cost;
        const updatedSubs = [...(userData.subscriptions || []), creatorId];
        await updateDoc(userRef, { diamonds: newBalance, subscriptions: updatedSubs });
        
        return { success: true, message: 'Subscription successful!', newBalance };
    }
}
