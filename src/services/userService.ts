
'use server';

import { db } from '@/lib/firebase';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where, Timestamp, arrayUnion, arrayRemove, increment, writeBatch } from 'firebase/firestore';
import type { User } from '@/lib/data';
import { uploadFile } from './storageService';
import { createWelcomeNotification } from './notificationService';

export async function getUsers(): Promise<User[]> {
    if (!db) {
        console.warn("Firestore not initialized.");
        return [];
    }
    const usersRef = collection(db, 'users');
    const snapshot = await getDocs(usersRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
}

export async function getUser(identifier: string, findBy: 'id' | 'username' = 'id'): Promise<User | null> {
    if (!db) {
        console.warn("Firestore not initialized.");
        return null;
    }

    if (findBy === 'username') {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('username', '==', identifier));
        const querySnapshot = await getDocs(q);
        if (querySnapshot.empty) {
            return null;
        }
        const userDoc = querySnapshot.docs[0];
        return { id: userDoc.id, ...userDoc.data() } as User;
    } else {
        const userRef = doc(db, 'users', identifier);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
            return null;
        }
        return { id: userSnap.id, ...userSnap.data() } as User;
    }
}

export async function createUserDocument(user: any, additionalData: any = {}): Promise<User | null> {
    if (!db || !user) return null;

    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
        const { email, displayName, photoURL } = user;
        const username = (additionalData.username || displayName || email?.split('@')[0] || `user${Date.now()}`).toLowerCase().replace(/[^a-z0-9]/g, '');

        const newUser: Omit<User, 'id'> = {
            name: additionalData.name || displayName || 'New User',
            username: username,
            dob: additionalData.dob ? Timestamp.fromDate(additionalData.dob) : undefined,
            gender: additionalData.gender || 'Prefer not to say',
            avatar: { id: 'default-avatar', imageUrl: photoURL || `https://picsum.photos/seed/${user.uid}/400/400`, description: 'avatar', imageHint: 'person' },
            coverPhoto: { id: 'default-cover', imageUrl: `https://picsum.photos/seed/${user.uid}-cover/1500/500`, description: 'cover', imageHint: 'landscape' },
            bio: 'Welcome to my VIMore profile!',
            role: 'user',
            followers: 0,
            following: 0,
            followerIds: [],
            followingIds: [],
            gold: 100,
            diamonds: 10,
            createdAt: Timestamp.now(),
        };

        await setDoc(userRef, newUser);
        // Welcome notification service is not yet migrated
        // await createWelcomeNotification(user.uid);
        return { id: user.uid, ...newUser } as User;
    }
    
    return { id: userSnap.id, ...userSnap.data() } as User;
}

export async function updateUser(userId: string, data: Partial<User>, avatarFile?: File | null, coverFile?: File | null) {
    if (!db) throw new Error("Firestore not initialized.");
    
    const userRef = doc(db, 'users', userId);
    let updateData: any = { ...data };

    if (avatarFile) {
        const avatarUrl = await uploadFile(avatarFile);
        updateData.avatar = { ...(await getUser(userId))?.avatar, imageUrl: avatarUrl };
    }
    if (coverFile) {
        const coverUrl = await uploadFile(coverFile);
        updateData.coverPhoto = { ...(await getUser(userId))?.coverPhoto, imageUrl: coverUrl };
    }

    if (updateData.dob && updateData.dob instanceof Date) {
        updateData.dob = Timestamp.fromDate(updateData.dob);
    }
    
    await updateDoc(userRef, updateData);
}


export async function getFollowers(userId: string): Promise<User[]> {
    if (!db) return [];
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('followingIds', 'array-contains', userId));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
}

export async function getFollowing(userId: string): Promise<User[]> {
    if (!db) return [];
    const user = await getUser(userId);
    if (!user || !user.followingIds || user.followingIds.length === 0) {
        return [];
    }

    // Firestore 'in' query is limited to 30 items.
    // Chunk the IDs to handle more than 30.
    const followingIds = user.followingIds;
    const chunks: string[][] = [];
    for (let i = 0; i < followingIds.length; i += 30) {
        chunks.push(followingIds.slice(i, i + 30));
    }
    
    const userPromises = chunks.map(chunk => {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('__name__', 'in', chunk));
        return getDocs(q);
    });

    const snapshotResults = await Promise.all(userPromises);
    const followingUsers = snapshotResults.flatMap(snapshot => 
        snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User))
    );

    return followingUsers;
}

export async function deleteUserAccount(userId: string) { throw new Error("Service not migrated to Firebase yet."); }

export async function toggleFollow(currentUserId: string, targetUserId: string, isCurrentlyFollowing: boolean) {
    if (!db) throw new Error("Firestore not initialized.");
    
    const currentUserRef = doc(db, 'users', currentUserId);
    const targetUserRef = doc(db, 'users', targetUserId);
    const batch = writeBatch(db);

    if (isCurrentlyFollowing) {
        // Unfollow
        batch.update(currentUserRef, {
            followingIds: arrayRemove(targetUserId),
            following: increment(-1)
        });
        batch.update(targetUserRef, {
            followerIds: arrayRemove(currentUserId),
            followers: increment(-1)
        });
    } else {
        // Follow
        batch.update(currentUserRef, {
            followingIds: arrayUnion(targetUserId),
            following: increment(1)
        });
        batch.update(targetUserRef, {
            followerIds: arrayUnion(currentUserId),
            followers: increment(1)
        });
    }

    await batch.commit();
}

export async function toggleBlock(currentUserId: string, targetUserId: string, isCurrentlyBlocked: boolean) { throw new Error("Service not migrated to Firebase yet."); }
export async function getBlockedUsers(userId: string) { throw new Error("Service not migrated to Firebase yet."); }
export async function getFriendSuggestions(userId: string, limit?: number) { throw new Error("Service not migrated to Firebase yet."); }
