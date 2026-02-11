
'use server';

import type { Transaction, CurrencyPackage, PurchaseRequest } from '@/lib/data';
import { db, storage } from '@/lib/firebase';
import { getDoc, doc, collection, addDoc, serverTimestamp, query, where, getDocs, orderBy, writeBatch, Timestamp, increment, limit } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';
import { logError } from './errorLogService';


export async function getMonetizationConfig() {
    const configDoc = await getDoc(doc(db, 'config', 'monetization'));
    if (configDoc.exists()) {
        return configDoc.data() as { goldPackages: CurrencyPackage[], diamondPackages: CurrencyPackage[] };
    }
    // Fallback to empty arrays if config doesn't exist
    return { goldPackages: [], diamondPackages: [] };
}

export async function getPaymentDetails() {
    const paymentsDoc = await getDoc(doc(db, 'config', 'paymentDetails'));
    if (paymentsDoc.exists()) {
        const data = paymentsDoc.data();
        return {
            orange: data.orange || { name: '', number: ''},
            mtn: data.mtn || { name: '', number: ''},
            momoPSB: data.momoPSB || { name: '', number: ''},
        }
    }
    // Fallback
    return { orange: { name: '', number: '' }, mtn: { name: '', number: '' }, momoPSB: { name: '', number: '' } };
}

export async function createPurchaseRequest(request: Omit<PurchaseRequest, 'id'|'timestamp'|'status'>): Promise<void> {
    const screenshotRef = ref(storage, `purchase-proofs/${request.user.id}/${uuidv4()}`);
    await uploadString(screenshotRef, request.screenshot, 'data_url');
    const screenshotUrl = await getDownloadURL(screenshotRef);

    // Create the purchase request for admin approval
    const purchaseRequestsCollection = collection(db, 'purchaseRequests');
    await addDoc(purchaseRequestsCollection, {
        ...request,
        screenshot: screenshotUrl,
        status: 'pending',
        timestamp: serverTimestamp(),
    });

    // Also create a transaction record for user's history
    const transactionsCollection = collection(db, 'transactions');
    await addDoc(transactionsCollection, {
        ...request.transaction,
        userId: request.user.id,
        fromUserId: request.user.id, // User is "buying from" the platform
        toUserId: 'platform',
        type: 'purchase',
        status: 'Pending',
        date: serverTimestamp(),
    });
}

export async function getTransactions(userId: string): Promise<Transaction[]> {
    if (!userId) return [];
    
    const transactionsCollection = collection(db, 'transactions');
    const q = query(transactionsCollection, where('fromUserId', '==', userId), orderBy('date', 'desc'));
    
    const querySnapshot = await getDocs(q);
    
    const transactions = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
            id: doc.id,
            ...data,
            date: data.date?.toDate(),
        } as Transaction;
    });

    return transactions;
}


export async function getPurchaseRequests(): Promise<PurchaseRequest[]> {
  const q = query(collection(db, 'purchaseRequests'), where('status', '==', 'pending'), orderBy('timestamp', 'asc'));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
    timestamp: (doc.data().timestamp as Timestamp).toDate(),
  } as PurchaseRequest));
}

export async function approvePurchaseRequest(requestId: string, userId: string, currency: 'gold' | 'diamond', amount: number, transactionCode?: string): Promise<void> {
  try {
    const batch = writeBatch(db);
    
    // 1. Update purchase request status
    const requestRef = doc(db, 'purchaseRequests', requestId);
    batch.update(requestRef, { status: 'approved' });

    // 2. Update user's balance
    const userRef = doc(db, 'users', userId);
    batch.update(userRef, { [currency]: increment(amount) });
    
    // 3. Update the corresponding transaction status
    if (transactionCode) {
      const txQuery = query(collection(db, 'transactions'), where('transactionCode', '==', transactionCode), where('userId', '==', userId), limit(1));
      const txSnapshot = await getDocs(txQuery);
      if (!txSnapshot.empty) {
        const txRef = txSnapshot.docs[0].ref;
        batch.update(txRef, { status: 'Completed' });
      }
    }
    
    await batch.commit();
  } catch (error: any) {
    await logError(error, { source: 'approvePurchaseRequest', requestId, userId });
    throw error;
  }
}

export async function rejectPurchaseRequest(requestId: string, userId: string, transactionCode?: string): Promise<void> {
    try {
      const batch = writeBatch(db);

      // 1. Update purchase request status
      const requestRef = doc(db, 'purchaseRequests', requestId);
      batch.update(requestRef, { status: 'rejected' });
      
      // 2. Update transaction status
      if (transactionCode) {
          const txQuery = query(collection(db, 'transactions'), where('transactionCode', '==', transactionCode), where('userId', '==', userId), limit(1));
          const txSnapshot = await getDocs(txQuery);
          if (!txSnapshot.empty) {
              const txRef = txSnapshot.docs[0].ref;
              batch.update(txRef, { status: 'Rejected' });
          }
      }

      await batch.commit();
    } catch (error: any) {
      await logError(error, { source: 'rejectPurchaseRequest', requestId, userId });
      throw error;
    }
}
