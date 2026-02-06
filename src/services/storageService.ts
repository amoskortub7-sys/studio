'use server';

// This service is being migrated from Appwrite to Firebase Storage.
// All functions will be rewritten to use the Firebase SDK.

export async function uploadFile(file: File): Promise<string> {
  throw new Error("Service not migrated to Firebase yet.");
}
