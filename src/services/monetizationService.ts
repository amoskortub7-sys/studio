
'use server';

import type { User, Transaction, CurrencyPackage, ConversionRates, PurchaseRequest, PayoutRequest, MobileMoneyAccount } from '@/lib/data';
import { mockUsers } from '@/lib/data';

const mockGoldPackages: CurrencyPackage[] = [
  { id: 'gold1', name: 'Starter Gold', amount: 100, prices: [{ currency: 'USD', value: 1, display: '$1.00' }, { currency: 'LD', value: 190, display: '190 LD' }] },
  { id: 'gold2', name: 'Gold Bundle', amount: 550, prices: [{ currency: 'USD', value: 5, display: '$5.00' }, { currency: 'LD', value: 950, display: '950 LD' }], bonus: '+10%' },
  { id: 'gold3', name: 'Gold Pack', amount: 1200, prices: [{ currency: 'USD', value: 10, display: '$10.00' }, { currency: 'LD', value: 1900, display: '1900 LD' }], isVIP: true, bonus: '+20%' },
];

const mockDiamondPackages: CurrencyPackage[] = [
  { id: 'diamond1', name: 'Starter Diamond', amount: 5, prices: [{ currency: 'USD', value: 2.5, display: '$2.50' }, { currency: 'LD', value: 475, display: '475 LD' }] },
  { id: 'diamond2', name: 'Diamond Bundle', amount: 25, prices: [{ currency: 'USD', value: 10, display: '$10.00' }, { currency: 'LD', value: 1900, display: '1900 LD' }], bonus: '+10%' },
  { id: 'diamond3', name: 'Diamond Pack', amount: 100, prices: [{ currency: 'USD', value: 50, display: '$50.00' }, { currency: 'LD', value: 9500, display: '9500 LD' }], isVIP: true, bonus: '+20%' },
];

const mockPaymentDetails = {
    orange: { name: 'VIMore Inc.', number: '0770000111' },
    mtn: { name: 'VIMore Inc.', number: '0880000222' },
    momoPSB: { name: 'VIMore Nigeria', number: '09012345678' }
};

const mockTransactions: Transaction[] = [
    { id: 'tx1', userId: 'u1', date: new Date(Date.now() - 86400000 * 2), package: 'Gold Bundle', currency: 'gold', amount: 550, price: '$5.00', transactionCode: 'VIM-AB12', status: 'Completed' },
    { id: 'tx2', userId: 'u1', date: new Date(Date.now() - 86400000 * 5), package: 'Diamond Pack', currency: 'diamond', amount: 100, price: '$50.00', transactionCode: 'VIM-CD34', status: 'Completed' },
    { id: 'tx3', userId: 'u1', date: new Date(Date.now() - 86400000 * 1), package: 'Starter Gold', currency: 'gold', amount: 100, price: '$1.00', transactionCode: 'VIM-EF56', status: 'Pending' },
];


export async function getMonetizationConfig() {
    return {
        goldPackages: mockGoldPackages,
        diamondPackages: mockDiamondPackages,
    };
}

export async function getPaymentDetails() {
    return mockPaymentDetails;
}

export async function createPurchaseRequest(request: Omit<PurchaseRequest, 'id'|'timestamp'|'status'>): Promise<void> {
    console.log('(Mock) Creating purchase request:', request);
    return;
}

export async function getTransactions(userId: string): Promise<Transaction[]> {
    return mockTransactions.filter(tx => tx.userId === userId);
}

export async function subscribeToCreator(currentUserId: string, creatorId: string, isCancelling: boolean): Promise<{ success: boolean; message: string; newBalance?: number; }> {
    const currentUser = mockUsers.find(u => u.id === currentUserId);
    if (!currentUser) return { success: false, message: 'User not found.' };

    if (isCancelling) {
        return { success: true, message: `Your subscription has been cancelled.` };
    }

    const cost = 10; // 10 diamonds
    if (currentUser.diamonds < cost) {
        return { success: false, message: 'Insufficient funds.' };
    }

    const newBalance = currentUser.diamonds - cost;
    return { success: true, message: `Subscribed successfully!`, newBalance };
}
