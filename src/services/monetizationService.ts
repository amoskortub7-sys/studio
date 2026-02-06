'use server';

// This service is being migrated from Appwrite to Firebase (Firestore).
// All functions will be rewritten to use the Firebase SDK.

export async function getMonetizationConfig() { throw new Error("Service not migrated to Firebase yet."); }
export async function updateMonetizationConfig(data: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function getPaymentDetails() { throw new Error("Service not migrated to Firebase yet."); }
export async function updatePaymentDetails(details: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function getPurchaseRequests(status?: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function createPurchaseRequest(request: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function updatePurchaseRequestStatus(id: string, status: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function getPayoutRequests(status?: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function createPayoutRequest(request: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function updatePayoutRequestStatus(id: string, status: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function getTransactions(userId?: string) { throw new Error("Service not migrated to Firebase yet."); }
export async function getEarnings(userId: string) { throw new Error("Service not migrated to Firebase yet."); }
export async function addTransaction(transaction: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function subscribeToCreator(currentUserId: string, creatorId: string, isCancelling: boolean) { throw new Error("Service not migrated to Firebase yet."); }
export async function processCurrencyTransaction(input: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function executeVerificationPurchase(userId: string) { throw new Error("Service not migrated to Firebase yet."); }
