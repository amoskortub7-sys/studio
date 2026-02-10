
'use server';

import type { Transaction, CurrencyPackage, PurchaseRequest } from '@/lib/data';
import { db, storage } from '@/lib/firebase';
import { getDoc, doc, collection, addDoc, serverTimestamp, query, where, getDocs, orderBy } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';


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
