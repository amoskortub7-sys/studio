'use server';

import { db } from '@/lib/firebase';
import { collection, doc, getDoc, getDocs, setDoc, updateDoc, query, where, Timestamp, arrayUnion, arrayRemove, increment, writeBatch, limit } from 'firebase/firestore';
import type { User } from '@/lib/data';
import { uploadFile } from './storageService';
import { createWelcomeNotification, createFollowNotification } from './notificationService';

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

export async function isUsernameAvailable(username: string): Promise<boolean> {
    if (!db) {
        console.warn("Firestore not initialized.");
        // Default to unavailable if DB is down to prevent duplicates
        return false;
    }
    const usersRef = collection(db, 'users');
    const q = query(usersRef, where('username', '==', username), limit(1));
    const querySnapshot = await getDocs(q);
    return querySnapshot.empty;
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
        // Temporarily disable welcome notification to prevent race conditions during signup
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

export async function deleteUserAccount(userId: string) { 
    // This is a complex operation that should be handled by a Firebase Function
    // to ensure all user data (posts, comments, storage files, etc.) is deleted.
    // For now, we'll throw an error indicating it's not implemented.
    throw new Error("User account deletion must be handled by a backend function.");
}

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

    if (!isCurrentlyFollowing) {
        const currentUser = await getUser(currentUserId);
        if (currentUser) {
            await createFollowNotification(currentUser, targetUserId);
        }
    }
}

export async function toggleSavePost(userId: string, postId: string, save: boolean) {
    if (!db) throw new Error("Firestore not initialized.");
    const userRef = doc(db, 'users', userId);
    
    if (save) {
        await updateDoc(userRef, {
            savedPostIds: arrayUnion(postId)
        });
    } else {
        await updateDoc(userRef, {
            savedPostIds: arrayRemove(postId)
        });
    }
}

export async function toggleBlock(currentUserId: string, targetUserId: string, isCurrentlyBlocked: boolean) {
    if (!db) throw new Error("Firestore not initialized.");
    const userRef = doc(db, 'users', currentUserId);
    if (isCurrentlyBlocked) {
        await updateDoc(userRef, { blockedUserIds: arrayRemove(targetUserId) });
    } else {
        await updateDoc(userRef, { blockedUserIds: arrayUnion(targetUserId) });
    }
}

export async function getBlockedUsers(userId: string): Promise<User[]> {
    if (!db) return [];
    const user = await getUser(userId);
    if (!user || !user.blockedUserIds || user.blockedUserIds.length === 0) {
        return [];
    }
    // This is inefficient for large block lists due to multiple reads.
    // In a real-world scenario, you might denormalize or use a different data structure.
    const blockedUsers = await Promise.all(user.blockedUserIds.map(id => getUser(id)));
    return blockedUsers.filter(Boolean) as User[];
}


export async function getFriendSuggestions(userId: string, limitCount: number = 10): Promise<User[]> {
    if (!db) return [];
    // This is a very basic suggestion algorithm.
    // A real algorithm would be much more complex (e.g., friends of friends).
    // Here, we just get some random users who are not the current user.
    const currentUser = await getUser(userId);
    const followingIds = currentUser?.followingIds || [];
    
    const usersRef = collection(db, 'users');
    const q = query(usersRef, limit(limitCount + followingIds.length + 1));
    const snapshot = await getDocs(q);

    const suggestions = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as User))
        .filter(user => user.id !== userId && !followingIds.includes(user.id));
        
    return suggestions.slice(0, limitCount);
}

export async function toggleSaveAlbum(userId: string, albumId: string, save: boolean) {
    if (!db) throw new Error("Firestore not initialized.");
    const userRef = doc(db, 'users', userId);
    
    if (save) {
        await updateDoc(userRef, {
            savedAlbumIds: arrayUnion(albumId)
        });
    } else {
        await updateDoc(userRef, {
            savedAlbumIds: arrayRemove(albumId)
        });
    }
}

export async function toggleSavePlaylist(userId: string, playlistId: string, save: boolean) {
    if (!db) throw new Error("Firestore not initialized.");
    const userRef = doc(db, 'users', userId);
    
    if (save) {
        await updateDoc(userRef, {
            savedPlaylistIds: arrayUnion(playlistId)
        });
    } else {
        await updateDoc(userRef, {
            savedPlaylistIds: arrayRemove(playlistId)
        });
    }
}
