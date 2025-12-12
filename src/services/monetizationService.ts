

'use server';

import { 
  mockTransactions, 
  mockUsers, 
  goldPackages, 
  diamondPackages, 
  conversionRates,
  PLATFORM_FEE,
} from '@/lib/data';
import type { CurrencyPackage, Transaction, PayoutRequest, PurchaseRequest, MobileMoneyAccount, ConversionRates, User } from '@/lib/data';

// Helper to simulate async operation
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));


// --- Configuration Management ---

export async function getMonetizationConfig(): Promise<{ goldPackages: CurrencyPackage[], diamondPackages: CurrencyPackage[], conversionRates: ConversionRates, platformFee: number }> {
  await delay(50);
  return { goldPackages, diamondPackages, conversionRates, platformFee: PLATFORM_FEE };
}

export async function updateMonetizationConfig(data: Partial<{ goldPackages: CurrencyPackage[], diamondPackages: CurrencyPackage[], conversionRates: ConversionRates, platformFee: number }>): Promise<void> {
  await delay(200);
  if (data.goldPackages) {
      // Logic to update mock data
  }
  console.log("Updated monetization config (mock)", data);
}

export async function getPaymentDetails(): Promise<{ orange: MobileMoneyAccount; mtn: MobileMoneyAccount; momoPSB: MobileMoneyAccount; }> {
    await delay(50);
    return { 
        orange: { name: 'Amos Kortu', number: '+231778451835' }, 
        mtn: { name: 'Kortu Joseph', number: '+231886567961' }, 
        momoPSB: { name: 'Kortu Joseph', number: '+231886567961' }
    };
}

export async function updatePaymentDetails(details: { orange: MobileMoneyAccount; mtn: MobileMoneyAccount; momoPSB: MobileMoneyAccount; }): Promise<void> {
    await delay(200);
    console.log("Updated payment details (mock)", details);
}

// --- Purchase and Payout Requests ---

export async function getPurchaseRequests(status: 'pending' | 'approved' | 'rejected' | 'all' = 'all'): Promise<PurchaseRequest[]> {
  await delay(300);
  // This is a placeholder as we don't have mock purchase requests
  return [];
}

export async function createPurchaseRequest(request: Omit<PurchaseRequest, 'id' | 'timestamp' | 'status'>): Promise<string> {
    await delay(300);
    console.log("Created purchase request (mock)", request);
    return `pr-${Date.now()}`;
}

export async function updatePurchaseRequestStatus(id: string, status: 'approved' | 'rejected'): Promise<void> {
    await delay(200);
    console.log(`Updated purchase request ${id} to ${status} (mock)`);
}


export async function getPayoutRequests(status: 'pending' | 'completed' | 'rejected' | 'all' = 'all'): Promise<PayoutRequest[]> {
  await delay(300);
  // This is a placeholder as we don't have mock payout requests
  return [];
}

export async function createPayoutRequest(request: Omit<PayoutRequest, 'id' | 'timestamp' | 'status' | 'finalAmount'>): Promise<string> {
    await delay(300);
    
    const user = mockUsers.find(u => u.id === request.user.id);
    if (!user) {
        throw new Error("User not found.");
    }
    const balance = user.creatorBalance?.[request.platformCurrency] || 0;
    if (balance < request.amount) {
        throw new Error("Insufficient creator balance.");
    }

    // Deduct from creator balance
    user.creatorBalance![request.platformCurrency] -= request.amount;

    console.log("Created payout request (mock)", request);
    return `payout-${Date.now()}`;
}


export async function updatePayoutRequestStatus(id: string, status: 'completed' | 'rejected' | 'cancelled'): Promise<void> {
    await delay(200);
    console.log(`Updated payout request ${id} to ${status} (mock)`);
}


export async function getTransactions(userId?: string): Promise<Transaction[]> {
  await delay(400);
  if (userId) {
    return mockTransactions.filter(tx => tx.userId === userId);
  }
  return mockTransactions;
}

// Function to add a transaction (used internally by other services)
export async function addTransaction(transaction: Omit<Transaction, 'id' | 'date'> & { userId: string }): Promise<string> {
    await delay(100);
    const newTx: Transaction = {
        ...transaction,
        id: `tx-${Date.now()}`,
        date: new Date(),
    };
    mockTransactions.unshift(newTx);
    return newTx.id;
}


// Server-side function to handle subscriptions
export async function subscribeToCreator(creatorId: string, isCancelling: boolean): Promise<{ success: boolean; message: string; newBalance?: number; }> {
    await delay(400);
    const currentUser = mockUsers[0];
    const cost = 10;

    if (isCancelling) {
        currentUser.subscriptions = (currentUser.subscriptions || []).filter(id => id !== creatorId);
        return { success: true, message: 'Subscription cancelled.' };
    } else {
        if ((currentUser.diamonds || 0) < cost) {
            return { success: false, message: 'Insufficient funds.' };
        }
        
        currentUser.diamonds -= cost;
        currentUser.subscriptions = [...(currentUser.subscriptions || []), creatorId];
        
        return { success: true, message: 'Subscription successful!', newBalance: currentUser.diamonds };
    }
}
    