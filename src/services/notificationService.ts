
'use server';

import type { User, Post, AppNotification } from '@/lib/data';
import { mockNotifications } from '@/lib/mock-data';

export async function getNotifications(userId: string): Promise<AppNotification[]> {
  return mockNotifications.filter(n => n.userId === userId);
}

export async function createLikeNotification(fromUser: User, post: Post): Promise<void> {
  console.log(`(Mock) Creating like notification from ${fromUser.name} for post ${post.id}`);
  return;
}
