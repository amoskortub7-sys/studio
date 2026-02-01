
'use server';

import { db, storage } from '@/lib/firebase';
import { collection, getDocs, doc, getDoc, updateDoc, deleteDoc, query, where, writeBatch, setDoc } from 'firebase/firestore';
import type { User } from '@/lib/data';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getImage } from '@/lib/data';

// Helper to convert Firestore doc to User type
const fromFirestore = (doc: any): User => {
    const data = doc.data();
    return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt?.toDate(),
        lastVerified: data.lastVerified?.toDate(),
        dob: data.dob?.toDate(),
    } as User;
}

export async function getUsers(): Promise<User[]> {
  const usersCol = collection(db, 'users');
  const userSnapshot = await getDocs(usersCol);
  const userList = userSnapshot.docs.map(doc => fromFirestore(doc));
  return userList;
}

export async function getUser(identifier: string, findBy: 'id' | 'username' = 'id'): Promise<User | null> {
    if (!identifier) return null;
    if (findBy === 'id') {
        const userRef = doc(db, 'users', identifier);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
            return fromFirestore(userSnap);
        }
    } else {
        const q = query(collection(db, 'users'), where('username', '==', identifier));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
            return fromFirestore(querySnapshot.docs[0]);
        }
    }
    return null;
}

export async function createUserDocument(user: any, additionalData: Partial<User> = {}): Promise<User | null> {
    const userRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userRef);
    
    if (!userDoc.exists()) {
        const username = additionalData.username || user.email?.split('@')[0] || `user${Date.now()}`;
        const emailVerified = user.emailVerified || false;

        const userData: Omit<User, 'id'> = {
            name: additionalData.name || user.displayName || 'New User',
            username: username,
            email: user.email,
            emailVerified: emailVerified,
            createdAt: new Date(),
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
        await setDoc(userRef, userData, { merge: true });
    }

    const finalUserDoc = await getDoc(userRef);
    if (finalUserDoc.exists()) {
        return fromFirestore(finalUserDoc);
    }
    return null;
}


export async function getFollowers(userId: string): Promise<User[]> {
    // In a real app, this would query a 'followers' subcollection.
    // For now, we simulate this by filtering all users.
    const allUsers = await getUsers();
    return allUsers.filter(u => u.id !== userId).slice(0, 5); // Mocked
}

export async function getFollowing(userId: string): Promise<User[]> {
    // In a real app, this would query a 'following' subcollection.
    const allUsers = await getUsers();
    return allUsers.filter(u => u.id !== userId).slice(5, 10); // Mocked
}

export async function updateUser(
    userId: string, 
    data: Partial<User>, 
    avatarFile?: File | null, 
    coverFile?: File | null
): Promise<void> {
    const userRef = doc(db, 'users', userId);
    const dataToUpdate: Record<string, any> = { ...data };

    if (avatarFile) {
        const storageRef = ref(storage, `avatars/${userId}-${avatarFile.name}`);
        await uploadBytes(storageRef, avatarFile);
        const avatarUrl = await getDownloadURL(storageRef);
        dataToUpdate.avatar = { ...(data.avatar || { id: '', imageUrl: '', description: '', imageHint: '' }), imageUrl: avatarUrl };
    }

    if (coverFile) {
        const storageRef = ref(storage, `covers/${userId}-${coverFile.name}`);
        await uploadBytes(storageRef, coverFile);
        const coverUrl = await getDownloadURL(storageRef);
        dataToUpdate.coverPhoto = { ...(data.coverPhoto || { id: '', imageUrl: '', description: '', imageHint: '' }), imageUrl: coverUrl };
    }
    
    // Firestore doesn't like 'id' in the data
    delete (dataToUpdate as any).id;

    // Use setDoc with merge to handle creation if document doesn't exist
    await setDoc(userRef, dataToUpdate, { merge: true });
}

export async function deleteUserAccount(userId: string): Promise<void> {
    const userRef = doc(db, 'users', userId);
    await deleteDoc(userRef);
}


export async function toggleFollow(currentUserId: string, targetUserId: string, isCurrentlyFollowing: boolean): Promise<void> {
    if (!currentUserId) throw new Error("Not authenticated");

    const batch = writeBatch(db);
    const currentUserRef = doc(db, 'users', currentUserId);
    const targetUserRef = doc(db, 'users', targetUserId);
    
    // In a real app, you would use FieldValue.increment()
    // but we will fetch and update for this simulation.
    const currentUserSnap = await getDoc(currentUserRef);
    const targetUserSnap = await getDoc(targetUserRef);

    if (!currentUserSnap.exists() || !targetUserSnap.exists()) {
        throw new Error("User not found");
    }

    const currentUserData = currentUserSnap.data();
    const targetUserData = targetUserSnap.data();

    if (isCurrentlyFollowing) {
        // Unfollow
        batch.update(currentUserRef, { following: (currentUserData.following || 0) - 1 });
        batch.update(targetUserRef, { followers: (targetUserData.followers || 0) - 1 });
    } else {
        // Follow
        batch.update(currentUserRef, { following: (currentUserData.following || 0) + 1 });
        batch.update(targetUserRef, { followers: (targetUserData.followers || 0) + 1 });
    }
    
    await batch.commit();
}
