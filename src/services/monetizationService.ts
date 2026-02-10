

'use server';

import type { Transaction, CurrencyPackage, PurchaseRequest } from '@/lib/data';
import { db } from '@/lib/firebase';
import { getDoc, doc } from 'firebase/firestore';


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
        return paymentsDoc.data();
    }
    // Fallback
    return { orange: { name: '', number: '' }, mtn: { name: '', number: '' }, momoPSB: { name: '', number: '' } };
}

export async function createPurchaseRequest(request: Omit<PurchaseRequest, 'id'|'timestamp'|'status'>): Promise<void> {
    console.log('(Mock) Creating purchase request:', request);
    // This would typically write to a 'purchaseRequests' collection in Firestore
    return;
}

export async function getTransactions(userId: string): Promise<Transaction[]> {
    // This is a mock implementation
    const mockTransactions: Transaction[] = [
        { id: 'tx1', userId: 'u1', date: new Date(Date.now() - 86400000 * 2), package: 'Gold Bundle', currency: 'gold', amount: 550, price: '$5.00', transactionCode: 'VIM-AB12', status: 'Completed' },
        { id: 'tx2', userId: 'u1', date: new Date(Date.now() - 86400000 * 5), package: 'Diamond Pack', currency: 'diamond', amount: 100, price: '$50.00', transactionCode: 'VIM-CD34', status: 'Completed' },
        { id: 'tx3', userId: 'u1', date: new Date(Date.now() - 86400000 * 1), package: 'Starter Gold', currency: 'gold', amount: 100, price: '$1.00', transactionCode: 'VIM-EF56', status: 'Pending' },
    ];
    return mockTransactions.filter(tx => tx.userId === userId);
}
