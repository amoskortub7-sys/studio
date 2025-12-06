

'use server';

import { db } from '@/lib/firebase';
import type { User } from '@/lib/data';
import { collection, getDocs, doc, getDoc, updateDoc, query, where, deleteDoc } from 'firebase/firestore';

// Helper to convert Firestore doc to our User type
const userFromDoc = (doc: any): User => {
  const data = doc.data();
  return {
    ...data,
    id: doc.id,
    createdAt: data.createdAt.toDate(), // Convert Firestore Timestamp to JS Date
    lastVerified: data.lastVerified?.toDate(),
  } as User;
};

export async function getUsers(): Promise<User[]> {
  try {
    const usersCol = collection(db, 'users');
    const userSnapshot = await getDocs(usersCol);
    const userList = userSnapshot.docs.map(doc => userFromDoc(doc));
    return userList;
  } catch (error) {
    console.error("Error fetching users: ", error);
    return [];
  }
}

export async function getUser(identifier: string, findBy: 'id' | 'username' = 'id'): Promise<User | null> {
  try {
    if (findBy === 'id') {
      const userRef = doc(db, 'users', identifier);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        return userFromDoc(userSnap);
      }
    } else {
      const usersCol = collection(db, 'users');
      const q = query(usersCol, where("username", "==", identifier));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        return userFromDoc(querySnapshot.docs[0]);
      }
    }
    return null;
  } catch (error) {
    console.error(`Error fetching user by ${findBy}: `, error);
    return null;
  }
}

export async function getFollowers(userId: string): Promise<User[]> {
    // This is a simplified implementation. In a real app, you'd likely have a 'followers' subcollection.
    // For now, we'll just return a few random users.
    const allUsers = await getUsers();
    return allUsers.filter(u => u.id !== userId).slice(0, 5);
}

export async function getFollowing(userId: string): Promise<User[]> {
    // This is a simplified implementation.
    const allUsers = await getUsers();
    return allUsers.filter(u => u.id !== userId).slice(5, 10);
}

export async function updateUser(userId: string, data: Partial<User>): Promise<void> {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, data);
  } catch (error) {
    console.error("Error updating user: ", error);
    throw new Error('Failed to update user data.');
  }
}

export async function deleteUserAccount(userId: string): Promise<void> {
    try {
        const userRef = doc(db, 'users', userId);
        await deleteDoc(userRef);
        // In a real app, you would also need to delete the user from Firebase Auth
        // and handle cleanup of their content (e.g., posts, comments) using a Cloud Function.
    } catch (error) {
        console.error("Error deleting user account: ", error);
        throw new Error('Failed to delete user account.');
    }
}
