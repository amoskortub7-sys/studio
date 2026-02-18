
'use server';
import { databases, Query, DATABASE_ID, USERS_COLLECTION_ID } from '@/lib/appwrite';
import type { User } from '@/lib/data';
import { uploadFile } from './storageService';
import { createFollowNotification } from './notificationService';

// Appwrite returns documents as a generic object. This helper function
// safely transforms it into our User type.
function documentToUser(doc: any): User {
  return {
    id: doc.$id,
    name: doc.name,
    username: doc.username,
    email: doc.email,
    avatarId: doc.avatarId,
    coverPhotoId: doc.coverPhotoId,
    bio: doc.bio,
    role: doc.role,
    isSuperAdmin: doc.isSuperAdmin,
    isVerified: doc.isVerified,
    lastVerified: doc.lastVerified ? new Date(doc.lastVerified) : undefined,
    pronouns: doc.pronouns,
    work: doc.work,
    education: doc.education,
    homeTown: doc.homeTown,
    website: doc.website,
    followers: doc.followers,
    following: doc.following,
    followerIds: doc.followerIds || [],
    followingIds: doc.followingIds || [],
    gold: doc.gold,
    diamonds: doc.diamonds,
    subscriptions: doc.subscriptions || [],
    savedPostIds: doc.savedPostIds || [],
    savedAlbumIds: doc.savedAlbumIds || [],
    savedPlaylistIds: doc.savedPlaylistIds || [],
    creatorBalance: doc.creatorBalance || { gold: 0, diamonds: 0 },
    createdAt: new Date(doc.createdAt),
    dob: doc.dob ? new Date(doc.dob) : undefined,
    gender: doc.gender,
    blockedUserIds: doc.blockedUserIds || [],
    likedSongIds: doc.likedSongIds || [],
    status: doc.status,
    adminId: doc.adminId,
  } as User;
}

export async function getUser(identifier: string, field: 'id' | 'username' = 'id'): Promise<User | undefined> {
  try {
    if (field === 'id') {
      const userDoc = await databases.getDocument(DATABASE_ID, USERS_COLLECTION_ID, identifier);
      return documentToUser(userDoc);
    } else {
      const response = await databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID, [
        Query.equal('username', identifier),
        Query.limit(1)
      ]);
      if (response.documents.length > 0) {
        return documentToUser(response.documents[0]);
      }
    }
    return undefined;
  } catch (error) {
    // Appwrite throws an error if the document is not found, which we can treat as "undefined"
    if ((error as any).code === 404) {
      return undefined;
    }
    console.error("Failed to get user:", error);
    throw error;
  }
}

export async function getUsers(): Promise<User[]> {
    const response = await databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID);
    return response.documents.map(documentToUser);
}

export async function getFriendSuggestions(userId: string, suggestionLimit: number = 5): Promise<User[]> {
    const currentUser = await getUser(userId);
    if (!currentUser) return [];

    const followingIds = currentUser.followingIds || [];
    const excludeIds = [userId, ...followingIds];

    const allUsers = await getUsers();
    const suggestions = allUsers
        .filter(u => !excludeIds.includes(u.id))
        .sort((a, b) => a.username.localeCompare(b.username)) 
        .slice(0, suggestionLimit);

    return suggestions;
}

export async function getFollowers(userId: string): Promise<User[]> {
    const user = await getUser(userId);
    if (!user || !user.followerIds || user.followerIds.length === 0) return [];
    
    const followerPromises = user.followerIds.map(id => getUser(id));
    const followers = await Promise.all(followerPromises);
    return followers.filter(Boolean) as User[];
}

export async function getFollowing(userId: string): Promise<User[]> {
    const user = await getUser(userId);
    if (!user || !user.followingIds || user.followingIds.length === 0) return [];
    
    const followingPromises = user.followingIds.map(id => getUser(id));
    const following = await Promise.all(followingPromises);
    return following.filter(Boolean) as User[];
}

export async function getBlockedUsers(userId: string): Promise<User[]> {
    const user = await getUser(userId);
    if (!user || !user.blockedUserIds || user.blockedUserIds.length === 0) return [];

    const q = [Query.equal('$id', user.blockedUserIds)];
    const response = await databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID, q);
    return response.documents.map(documentToUser);
}

export async function toggleFollow(currentUserId: string, targetUserId: string, isCurrentlyFollowing: boolean): Promise<void> {
    const currentUser = await getUser(currentUserId);
    const targetUser = await getUser(targetUserId);

    if (!currentUser || !targetUser) {
        throw new Error("User not found");
    }

    let currentUserFollowingIds = currentUser.followingIds || [];
    let targetUserFollowerIds = targetUser.followerIds || [];

    if (isCurrentlyFollowing) {
        // Unfollow
        currentUserFollowingIds = currentUserFollowingIds.filter(id => id !== targetUserId);
        targetUserFollowerIds = targetUserFollowerIds.filter(id => id !== currentUserId);
    } else {
        // Follow
        currentUserFollowingIds.push(targetUserId);
        targetUserFollowerIds.push(currentUserId);
        await createFollowNotification(currentUser, targetUser);
    }
    
    // Perform updates sequentially as Appwrite batches are not for this use case
    await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, currentUserId, {
        followingIds: currentUserFollowingIds,
        following: currentUserFollowingIds.length,
    });

    await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, targetUserId, {
        followerIds: targetUserFollowerIds,
        followers: targetUserFollowerIds.length,
    });
}

export async function toggleBlock(currentUserId: string, targetUserId: string, isCurrentlyBlocked: boolean): Promise<void> {
    const user = await getUser(currentUserId);
    if (!user) return;
    
    let blockedIds = user.blockedUserIds || [];

    if (isCurrentlyBlocked) {
        blockedIds = blockedIds.filter(id => id !== targetUserId);
    } else {
        blockedIds.push(targetUserId);
    }

    await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, currentUserId, {
        blockedUserIds: blockedIds,
    });
}

export async function toggleSavePost(userId: string, postId: string, isSaving: boolean): Promise<void> {
    // This function will need to be re-implemented when posts are migrated
    console.log(`User ${userId} ${isSaving ? 'saved' : 'unsaved'} post ${postId}`);
}

export async function toggleSaveAlbum(userId: string, albumId: string, isSaving: boolean): Promise<void> {
    // This function will need to be re-implemented when music is migrated
    console.log(`User ${userId} ${isSaving ? 'saved' : 'unsaved'} album ${albumId}`);
}

export async function toggleSavePlaylist(userId: string, playlistId: string, isSaving: boolean): Promise<void> {
    // This function will need to be re-implemented when music is migrated
    console.log(`User ${userId} ${isSaving ? 'saved' : 'unsaved'} playlist ${playlistId}`);
}

export async function updateUser(userId: string, data: Partial<User>, avatarFile?: File | null, coverFile?: File | null): Promise<void> {
    let updateData: { [key: string]: any } = { ...data };

    if (avatarFile) {
        const fileId = await uploadFile(avatarFile, userId);
        updateData.avatarId = fileId;
    }
    if (coverFile) {
        const fileId = await uploadFile(coverFile, userId);
        updateData.coverPhotoId = fileId;
    }

    // Remove fields that can't be directly updated
    delete updateData.id;
    delete updateData.avatar;
    delete updateData.coverPhoto;

    await databases.updateDocument(DATABASE_ID, USERS_COLLECTION_ID, userId, updateData);
}
