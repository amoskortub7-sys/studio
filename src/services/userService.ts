
'use server';

import { databases, ID } from '@/lib/appwrite';
import { Query } from 'appwrite';
import type { User } from '@/lib/data';
import { uploadFile } from './cloudinaryService';
import { getImage } from '@/lib/data';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
const USERS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_USERS_COLLECTION_ID!;

// Helper to convert Appwrite doc to User type
const fromAppwrite = (doc: any): User => {
    // Appwrite stores document ID as $id
    const { $id, $createdAt, $updatedAt, ...data } = doc;
    return {
        id: $id,
        ...data,
        createdAt: new Date($createdAt),
        // Handle other date fields if they exist
        lastVerified: data.lastVerified ? new Date(data.lastVerified) : undefined,
        dob: data.dob ? new Date(data.dob) : undefined,
    } as User;
}

export async function getUsers(): Promise<User[]> {
  try {
    const response = await databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID);
    return response.documents.map(doc => fromAppwrite(doc));
  } catch (error) {
    console.error("Failed to get users:", error);
    return [];
  }
}

export async function getUser(identifier: string, findBy: 'id' | 'username' = 'id'): Promise<User | null> {
    if (!identifier) return null;
    try {
        if (findBy === 'id') {
            const doc = await databases.getDocument(DATABASE_ID, USERS_COLLECTION_ID, identifier);
            return fromAppwrite(doc);
        } else {
            const response = await databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID, [
                Query.equal('username', identifier)
            ]);
            if (response.documents.length > 0) {
                return fromAppwrite(response.documents[0]);
            }
        }
    } catch (error) {
        // Appwrite throws an error if the document is not found, so we catch it and return null.
        console.warn(`Could not find user with ${findBy}: ${identifier}`, error);
        return null;
    }
    return null;
}

export async function createUserDocument(user: any, additionalData: Partial<User> = {}): Promise<User | null> {
    const userId = user.$id;
    try {
        const existingUser = await getUser(userId);
        if (existingUser) {
            return existingUser;
        }

        const username = additionalData.username || user.name.toLowerCase().replace(/ /g, '') || `user${Date.now()}`;
        
        const userData = {
            name: additionalData.name || user.name || 'New User',
            username: username,
            email: user.email,
            emailVerified: user.emailVerification,
            followers: 0,
            following: 0,
            bio: `Welcome to my VIMore profile!`,
            avatar: user.photoURL ? { id: 'user-avatar', imageUrl: user.photoURL, description: 'User avatar', imageHint: 'profile picture' } : getImage('profile1'),
            coverPhoto: getImage('cover1'),
            role: 'user',
            gold: 100,
            diamonds: 5,
            ...additionalData,
        };
        
        // In Appwrite, we use the user's auth ID as the document ID
        await databases.createDocument(DATABASE_ID, USERS_COLLECTION_ID, userId, userData);

        const newUserDoc = await databases.getDocument(DATABASE_ID, USERS_COLLECTION_ID, userId);
        return fromAppwrite(newUserDoc);

    } catch (error) {
        console.error("Failed to create user document:", error);
        return null;
    }
}


export async function getFollowers(userId: string): Promise<User[]> {
    // In a real app, this would query a 'followers' relationship or subcollection.
    // For now, we simulate this by filtering all users.
    const allUsers = await getUsers();
    return allUsers.filter(u => u.id !== userId).slice(0, 5); // Mocked
}

export async function getFollowing(userId: string): Promise<User[]> {
    // In a real app, this would query a 'following' relationship.
    const allUsers = await getUsers();
    return allUsers.filter(u => u.id !== userId).slice(5, 10); // Mocked
}

export async function updateUser(
    userId: string, 
    data: Partial<User>, 
    avatarFile?: File | null, 
    coverFile?: File | null
): Promise<void> {
    const dataToUpdate: Record<string, any> = { ...data };

    if (avatarFile) {
        const avatarUrl = await uploadFile(avatarFile, 'avatars');
        dataToUpdate.avatar = { ...(data.avatar || { id: '', imageUrl: '', description: '', imageHint: '' }), imageUrl: avatarUrl };
    }

    if (coverFile) {
        const coverUrl = await uploadFile(coverFile, 'covers');
        dataToUpdate.coverPhoto = { ...(data.coverPhoto || { id: '', imageUrl: '', description: '', imageHint: '' }), imageUrl: coverUrl };
    }
    
    // Remove fields that can't be updated directly or are handled by Appwrite
    delete dataToUpdate.id;
    delete dataToUpdate.createdAt;

    await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, userId, dataToUpdate);
}

export async function deleteUserAccount(userId: string): Promise<void> {
    await databases.deleteDocument(DATABASE_ID, USERS_COLLECTION_ID, userId);
    // In a real app, you would also need to delete the user from Appwrite Auth, likely via a server function.
}


export async function toggleFollow(currentUserId: string, targetUserId: string, isCurrentlyFollowing: boolean): Promise<void> {
    if (!currentUserId) throw new Error("Not authenticated");

    const currentUserDoc = await databases.getDocument(DATABASE_ID, USERS_COLLECTION_ID, currentUserId);
    const targetUserDoc = await databases.getDocument(DATABASE_ID, USERS_COLLECTION_ID, targetUserId);

    if (!currentUserDoc || !targetUserDoc) {
        throw new Error("User not found");
    }

    const newFollowingCount = (currentUserDoc.following || 0) + (isCurrentlyFollowing ? -1 : 1);
    const newFollowersCount = (targetUserDoc.followers || 0) + (isCurrentlyFollowing ? -1 : 1);

    // Update both documents
    await Promise.all([
        databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, currentUserId, { following: newFollowingCount }),
        databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, targetUserId, { followers: newFollowersCount })
    ]);
}
