
'use server';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs, updateDoc, arrayUnion, arrayRemove, writeBatch, increment } from 'firebase/firestore';
import type { User } from '@/lib/data';
import { uploadFile } from './storageService';
import { createFollowNotification } from './notificationService';

export async function getUser(identifier: string, field: 'id' | 'username' = 'id'): Promise<User | undefined> {
  if (field === 'id') {
    const userDoc = await getDoc(doc(db, 'users', identifier));
    if (userDoc.exists()) {
      const data = userDoc.data();
      return { 
        id: userDoc.id, 
        ...data,
        createdAt: data.createdAt?.toDate(),
        dob: data.dob?.toDate(),
        lastVerified: data.lastVerified?.toDate(),
      } as User;
    }
  } else {
    const q = query(collection(db, 'users'), where('username', '==', identifier));
    const querySnapshot = await getDocs(q);
    if (!querySnapshot.empty) {
      const userDoc = querySnapshot.docs[0];
      const data = userDoc.data();
      return { 
        id: userDoc.id, 
        ...data,
        createdAt: data.createdAt?.toDate(),
        dob: data.dob?.toDate(),
        lastVerified: data.lastVerified?.toDate(),
      } as User;
    }
  }
  return undefined;
}


export async function getUsers(): Promise<User[]> {
    const querySnapshot = await getDocs(collection(db, 'users'));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
}

export async function getFriendSuggestions(userId: string, limit: number = 5): Promise<User[]> {
    // This mock logic needs to be replaced with a real suggestion algorithm
    const allUsers = await getUsers();
    return allUsers.filter(u => u.id !== userId).slice(0, limit);
}

export async function getFollowers(userId: string): Promise<User[]> {
    const q = query(collection(db, "users"), where("followingIds", "array-contains", userId));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
}

export async function getFollowing(userId: string): Promise<User[]> {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
        const userData = userDoc.data() as User;
        const followingIds = userData.followingIds || [];
        if (followingIds.length === 0) return [];

        const q = query(collection(db, 'users'), where('__name__', 'in', followingIds));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
    }
    return [];
}

export async function getBlockedUsers(userId: string): Promise<User[]> {
    const userDoc = await getDoc(doc(db, 'users', userId));
    if (userDoc.exists()) {
        const userData = userDoc.data() as User;
        const blockedIds = userData.blockedUserIds || [];
        if (blockedIds.length === 0) return [];

        const q = query(collection(db, 'users'), where('__name__', 'in', blockedIds));
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
    }
    return [];
}

export async function toggleFollow(currentUserId: string, targetUserId: string, isCurrentlyFollowing: boolean): Promise<void> {
    const batch = writeBatch(db);
    const currentUserRef = doc(db, 'users', currentUserId);
    const targetUserRef = doc(db, 'users', targetUserId);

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
        
        const currentUser = await getUser(currentUserId);
        const targetUser = await getUser(targetUserId);

        if (currentUser && targetUser) {
          await createFollowNotification(currentUser, targetUser);
        }
    }
    await batch.commit();
}

export async function toggleBlock(currentUserId: string, targetUserId: string, isCurrentlyBlocked: boolean): Promise<void> {
    const userRef = doc(db, 'users', currentUserId);
    if (isCurrentlyBlocked) {
        await updateDoc(userRef, { blockedUserIds: arrayRemove(targetUserId) });
    } else {
        await updateDoc(userRef, { blockedUserIds: arrayUnion(targetUserId) });
    }
}


export async function toggleSavePost(userId: string, postId: string, isSaving: boolean): Promise<void> {
    const userRef = doc(db, 'users', userId);
    if (isSaving) {
        await updateDoc(userRef, { savedPostIds: arrayUnion(postId) });
    } else {
        await updateDoc(userRef, { savedPostIds: arrayRemove(postId) });
    }
}

export async function toggleSaveAlbum(userId: string, albumId: string, isSaving: boolean): Promise<void> {
    const userRef = doc(db, 'users', userId);
    if (isSaving) {
        await updateDoc(userRef, { savedAlbumIds: arrayUnion(albumId) });
    } else {
        await updateDoc(userRef, { savedAlbumIds: arrayRemove(albumId) });
    }
}

export async function toggleSavePlaylist(userId: string, playlistId: string, isSaving: boolean): Promise<void> {
    const userRef = doc(db, 'users', userId);
    if (isSaving) {
        await updateDoc(userRef, { savedPlaylistIds: arrayUnion(playlistId) });
    } else {
        await updateDoc(userRef, { savedPlaylistIds: arrayRemove(playlistId) });
    }
}

export async function updateUser(userId: string, data: Partial<User>, avatarFile?: File | null, coverFile?: File | null): Promise<void> {
    const userRef = doc(db, 'users', userId);
    let updateData = { ...data };

    if (avatarFile) {
        const avatarUrl = await uploadFile(avatarFile, userId);
        updateData.avatar = { ...data.avatar, imageUrl: avatarUrl };
    }
    if (coverFile) {
        const coverUrl = await uploadFile(coverFile, userId);
        updateData.coverPhoto = { ...data.coverPhoto, imageUrl: coverUrl };
    }

    await updateDoc(userRef, updateData);
}
