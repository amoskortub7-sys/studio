
'use server';

import type { User, Post, AppNotification } from '@/lib/data';
import { mockNotifications } from '@/lib/mock-data';
import { db } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export async function getNotifications(userId: string): Promise<AppNotification[]> {
  // This is a mock implementation that will be replaced in a later phase.
  return mockNotifications.filter(n => n.userId === userId);
}

export async function createLikeNotification(fromUser: User, post: Post): Promise<void> {
  // Don't notify if a user likes their own post
  if (fromUser.id === post.author.id) {
    return;
  }

  const notificationsCollection = collection(db, 'notifications');
  
  // For now, we add a notification for every like. In a real app, you might want to debounce or group these.
  
  await addDoc(notificationsCollection, {
    type: 'like',
    userId: post.author.id, // The ID of the user to be notified (the post author)
    fromUser: { // Store a minimal version of the user object to avoid data duplication
      id: fromUser.id,
      name: fromUser.name,
      username: fromUser.username,
      avatar: fromUser.avatar,
      isVerified: fromUser.isVerified ?? false,
      isSuperAdmin: fromUser.isSuperAdmin ?? false,
      adminRole: fromUser.adminRole ?? undefined,
    },
    post: { // Store minimal post info for context
      id: post.id,
      content: post.content ? post.content.substring(0, 50) + (post.content.length > 50 ? '...' : '') : 'a post',
      images: post.images && post.images.length > 0 ? [post.images[0]] : [],
    },
    read: false,
    timestamp: serverTimestamp(),
  });
}
