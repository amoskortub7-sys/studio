'use server';

// This service is being migrated from Appwrite to Firebase (Firestore).
// All functions will be rewritten to use the Firebase SDK.

export async function getUsers() { throw new Error("Service not migrated to Firebase yet."); }
export async function getUser(identifier: string, findBy?: any) { throw new Error("Service not migrated to Firebase yet."); return null; }
export async function createUserDocument(user: any, additionalData?: any) { throw new Error("Service not migrated to Firebase yet."); return null; }
export async function getFollowers(userId: string) { throw new Error("Service not migrated to Firebase yet."); }
export async function getFollowing(userId: string) { throw new Error("Service not migrated to Firebase yet."); }
export async function updateUser(userId: string, data: any, avatarFile?: any, coverFile?: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function deleteUserAccount(userId: string) { throw new Error("Service not migrated to Firebase yet."); }
export async function toggleFollow(currentUserId: string, targetUserId: string, isCurrentlyFollowing: boolean) { throw new Error("Service not migrated to Firebase yet."); }
export async function toggleBlock(currentUserId: string, targetUserId: string, isCurrentlyBlocked: boolean) { throw new Error("Service not migrated to Firebase yet."); }
export async function getBlockedUsers(userId: string) { throw new Error("Service not migrated to Firebase yet."); }
export async function getFriendSuggestions(userId: string, limit?: number) { throw new Error("Service not migrated to Firebase yet."); }
