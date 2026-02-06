'use server';

// This service is being migrated from Appwrite to Firebase (Firestore).
// All functions will be rewritten to use the Firebase SDK.

export async function searchAll(query: string) { 
  throw new Error("Service not migrated to Firebase yet.");
  return { users: [], posts: [], songs: [], albums: [], artists: [] };
}
