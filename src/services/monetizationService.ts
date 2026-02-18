
'use server';

import type { Transaction, CurrencyPackage, PurchaseRequest, PayoutRequest } from '@/lib/data';
import { databases, storage, ID, Query, Permission, Role, DATABASE_ID, TRANSACTIONS_COLLECTION_ID, USERS_COLLECTION_ID, PURCHASE_REQUESTS_COLLECTION_ID, PAYOUT_REQUESTS_COLLECTION_ID, STORAGE_BUCKET_ID_DOCUMENTS } from '@/lib/appwrite';
import { v4 as uuidv4 } from 'uuid';
import { logError } from './errorLogService';
import { getUser } from './userService';

const CONFIG_COLLECTION_ID = 'config'; // Assuming config is stored in a collection

export async function getMonetizationConfig() {
    try {
        const configDoc = await databases.getDocument(DATABASE_ID, CONFIG_COLLECTION_ID, 'monetization');
        return configDoc as { goldPackages: CurrencyPackage[], diamondPackages: CurrencyPackage[] };
    } catch(e) {
        console.error("Monetization config not found in database. Using empty defaults.", e);
        return { goldPackages: [], diamondPackages: [] };
    }
}

export async function getPaymentDetails() {
    try {
        const paymentsDoc = await databases.getDocument(DATABASE_ID, CONFIG_COLLECTION_ID, 'paymentDetails');
        return {
            orange: paymentsDoc.orange || { name: '', number: ''},
            mtn: paymentsDoc.mtn || { name: '', number: ''},
            momoPSB: paymentsDoc.momoPSB || { name: '', number: ''},
        }
    } catch(e) {
        console.error("Payment details not found in database. Using empty defaults.", e);
        return { orange: { name: '', number: '' }, mtn: { name: '', number: '' }, momoPSB: { name: '', number: '' } };
    }
}

export async function createPurchaseRequest(request: Omit<PurchaseRequest, 'id'|'timestamp'|'status'>): Promise<void> {
    const dataUrlToBlob = (dataUrl: string) => {
        const arr = dataUrl.split(',');
        const mime = arr[0].match(/:(.*?);/)![1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }
        return new Blob([u8arr], { type: mime });
    };

    const blob = dataUrlToBlob(request.screenshot);
    const file = new File([blob], `proof-${request.user.id}-${Date.now()}.png`);

    // For admins to view this, they must use a backend SDK with an API key that bypasses permissions.
    // This file is private to the user by default to prevent leaks.
    const permissions = [
      Permission.read(Role.user(request.user.id)),
      Permission.update(Role.user(request.user.id)),
      Permission.delete(Role.user(request.user.id)),
    ];

    const fileUpload = await storage.createFile(STORAGE_BUCKET_ID_DOCUMENTS, ID.unique(), file, permissions);
    const screenshotUrl = storage.getFileView(STORAGE_BUCKET_ID_DOCUMENTS, fileUpload.$id).href;

    await databases.createDocument(DATABASE_ID, PURCHASE_REQUESTS_COLLECTION_ID, ID.unique(), {
        ...request,
        screenshot: screenshotUrl,
        status: 'pending',
        timestamp: new Date().toISOString(),
    });

    await databases.createDocument(DATABASE_ID, TRANSACTIONS_COLLECTION_ID, ID.unique(), {
        ...request.transaction,
        userId: request.user.id,
        fromUserId: request.user.id,
        toUserId: 'platform',
        type: 'purchase',
        status: 'Pending',
        date: new Date().toISOString(),
    });
}

export async function getTransactions(userId: string): Promise<Transaction[]> {
    if (!userId) return [];
    
    const response = await databases.listDocuments(DATABASE_ID, TRANSACTIONS_COLLECTION_ID, [
        Query.equal('fromUserId', userId), 
        Query.orderDesc('date')
    ]);
    
    return response.documents.map(doc => ({
        id: doc.$id,
        ...doc,
        date: new Date(doc.date as string),
    } as Transaction));
}

export async function getPurchaseRequests(): Promise<PurchaseRequest[]> {
  const response = await databases.listDocuments(DATABASE_ID, PURCHASE_REQUESTS_COLLECTION_ID, [
    Query.equal('status', 'pending'), 
    Query.orderAsc('timestamp')
  ]);
  return response.documents.map(doc => ({
    id: doc.$id,
    ...doc,
    timestamp: new Date(doc.timestamp as string),
  } as PurchaseRequest));
}

export async function approvePurchaseRequest(requestId: string, userId: string, currency: 'gold' | 'diamond', amount: number, transactionCode?: string): Promise<void> {
  try {
    await databases.updateDocument(DATABASE_ID, PURCHASE_REQUESTS_COLLECTION_ID, requestId, { status: 'approved' });

    const user = await getUser(userId);
    if (!user) throw new Error("User not found");
    const newBalance = (user[currency] || 0) + amount;
    await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, userId, { [currency]: newBalance });
    
    if (transactionCode) {
      const txResponse = await databases.listDocuments(DATABASE_ID, TRANSACTIONS_COLLECTION_ID, [
          Query.equal('transactionCode', transactionCode), 
          Query.equal('userId', userId), 
          Query.limit(1)
      ]);
      if (txResponse.documents.length > 0) {
        await databases.updateDocument(DATABASE_ID, TRANSACTIONS_COLLECTION_ID, txResponse.documents[0].$id, { status: 'Completed' });
      }
    }
  } catch (error: any) {
    await logError(error, { source: 'approvePurchaseRequest', requestId, userId });
    throw error;
  }
}

export async function rejectPurchaseRequest(requestId: string, userId: string, transactionCode?: string): Promise<void> {
    try {
        await databases.updateDocument(DATABASE_ID, PURCHASE_REQUESTS_COLLECTION_ID, requestId, { status: 'rejected' });
        
        if (transactionCode) {
            const txResponse = await databases.listDocuments(DATABASE_ID, TRANSACTIONS_COLLECTION_ID, [
                Query.equal('transactionCode', transactionCode), 
                Query.equal('userId', userId), 
                Query.limit(1)
            ]);
            if (txResponse.documents.length > 0) {
                await databases.updateDocument(DATABASE_ID, TRANSACTIONS_COLLECTION_ID, txResponse.documents[0].$id, { status: 'Rejected' });
            }
        }
    } catch (error: any) {
      await logError(error, { source: 'rejectPurchaseRequest', requestId, userId });
      throw error;
    }
}

export async function getPayoutRequests(): Promise<PayoutRequest[]> {
  const response = await databases.listDocuments(DATABASE_ID, PAYOUT_REQUESTS_COLLECTION_ID, [
    Query.equal('status', 'pending'), 
    Query.orderDesc('timestamp')
  ]);

  const requests = await Promise.all(response.documents.map(async (doc) => {
    const data = doc as any;
    const user = await getUser(data.userId);
    if (!user) return null;

    return {
      id: doc.$id,
      ...data,
      user,
      timestamp: new Date(data.timestamp),
    } as PayoutRequest;
  }));

  return requests.filter(Boolean) as PayoutRequest[];
}

export async function approvePayoutRequest(requestId: string): Promise<void> {
  await databases.updateDocument(DATABASE_ID, PAYOUT_REQUESTS_COLLECTION_ID, requestId, { status: 'completed' });
}

export async function rejectPayoutRequest(requestId: string): Promise<void> {
  const requestDoc = await databases.getDocument(DATABASE_ID, PAYOUT_REQUESTS_COLLECTION_ID, requestId) as any;

  if (!requestDoc) {
    throw new Error('Payout request not found.');
  }

  const user = await getUser(requestDoc.userId);
  if (!user) {
    throw new Error('User not found.');
  }

  const currentBalance = user.creatorBalance?.[requestDoc.platformCurrency as 'gold' | 'diamond'] || 0;
  const newBalance = currentBalance + requestDoc.amount;
  const updatedCreatorBalance = {
      ...(user.creatorBalance || { gold: 0, diamonds: 0 }),
      [requestDoc.platformCurrency]: newBalance,
  };
  
  await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, requestDoc.userId, {
      creatorBalance: updatedCreatorBalance
  });
  
  await databases.updateDocument(DATABASE_ID, PAYOUT_REQUESTS_COLLECTION_ID, requestId, { status: 'rejected' });
}
