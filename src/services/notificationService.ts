
'use server';

import type { User, Post, AppNotification, Album } from '@/lib/data';
import { databases, ID, DATABASE_ID, NOTIFICATIONS_COLLECTION_ID } from '@/lib/appwrite';

// A helper to create a minimal user object for embedding
const createMiniUserObject = (user: User) => ({
    id: user.id,
    name: user.name,
    username: user.username,
    avatarUrl: user.avatarUrl,
    isVerified: user.isVerified ?? false,
    isSuperAdmin: user.isSuperAdmin ?? false,
    adminRole: user.adminRole ?? undefined,
});

// A helper to create a minimal post object for embedding
const createMiniPostObject = (post: Post) => ({
    id: post.id,
    content: post.content ? post.content.substring(0, 50) + (post.content.length > 50 ? '...' : '') : 'a post',
    image: post.images?.[0] ?? null,
    video: post.video ?? null,
});

// A helper to create a minimal album object for embedding
const createMiniAlbumObject = (album: Album) => ({
    id: album.id,
    title: album.title,
    cover: album.cover,
});

const createNotification = async (notificationData: any) => {
    // In a real production app, you might add logic here to prevent notification spam,
    // e.g., don't create a new 'like' notification if one from the same user for the same post already exists and is recent.
    await databases.createDocument(DATABASE_ID, NOTIFICATIONS_COLLECTION_ID, ID.unique(), {
        ...notificationData,
        read: false,
        timestamp: new Date().toISOString(),
    });
};

export async function createWelcomeNotification(userId: string): Promise<void> {
    await createNotification({
        type: 'welcome',
        userId: userId,
        title: 'Welcome to VIMore!',
        body: "We're so glad to have you. Explore the app and **check out what's possible**!"
    });
}

export async function createLikeNotification(fromUser: User, post: Post): Promise<void> {
  if (fromUser.id === post.author.id) return;

  await createNotification({
    type: 'like',
    userId: post.author.id,
    user: createMiniUserObject(fromUser),
    post: createMiniPostObject(post),
  });
}

export async function createCommentNotification(fromUser: User, post: Post, commentContent: string): Promise<void> {
  if (fromUser.id === post.author.id) return;
  
  await createNotification({
    type: 'comment',
    userId: post.author.id,
    user: createMiniUserObject(fromUser),
    post: createMiniPostObject(post),
    comment: commentContent,
  });
}

export async function createFollowNotification(fromUser: User, toUser: User): Promise<void> {
  await createNotification({
    type: 'follow',
    userId: toUser.id,
    user: createMiniUserObject(fromUser),
  });
}

export async function createMentionNotification(fromUser: User, toUserId: string, post: Post): Promise<void> {
    if (fromUser.id === toUserId) return;
    await createNotification({
        type: 'mention',
        userId: toUserId,
        user: createMiniUserObject(fromUser),
        post: createMiniPostObject(post),
    });
}

export async function createNewReleaseNotification(artist: User, album: Album, followerIds: string[]): Promise<void> {
    // In a real app, this would be a batch write for efficiency.
    for (const followerId of followerIds) {
        await createNotification({
            type: 'new_release',
            userId: followerId,
            artist: createMiniUserObject(artist),
            album: createMiniAlbumObject(album),
        });
    }
}
