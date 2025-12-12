

'use server';

import { mockUsers, mockFollowers, mockFriends } from '@/lib/data';
import type { User } from '@/lib/data';

// Helper to simulate async operation
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function getUsers(): Promise<User[]> {
  await delay(100);
  return mockUsers;
}

export async function getUser(identifier: string, findBy: 'id' | 'username' = 'id'): Promise<User | null> {
    await delay(50);
    if (findBy === 'id') {
        return mockUsers.find(u => u.id === identifier) || null;
    } else {
        return mockUsers.find(u => u.username === identifier) || null;
    }
}

export async function getFollowers(userId: string): Promise<User[]> {
    await delay(100);
    // This is a simplified implementation for mock data.
    return mockFollowers;
}

export async function getFollowing(userId: string): Promise<User[]> {
    await delay(100);
    // This is a simplified implementation for mock data.
    return mockFriends;
}

export async function updateUser(userId: string, data: Partial<User>): Promise<void> {
  await delay(200);
  const userIndex = mockUsers.findIndex(u => u.id === userId);
  if (userIndex !== -1) {
    mockUsers[userIndex] = { ...mockUsers[userIndex], ...data };
  }
  console.log(`Updated user ${userId}`, data);
}

export async function deleteUserAccount(userId: string): Promise<void> {
    await delay(500);
    const userIndex = mockUsers.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
        mockUsers.splice(userIndex, 1);
    }
    console.log(`Deleted user ${userId}`);
}


export async function toggleFollow(targetUserId: string, isCurrentlyFollowing: boolean): Promise<void> {
    await delay(300);
    const currentUser = mockUsers[0];
    const targetUser = mockUsers.find(u => u.id === targetUserId);
    
    if (!targetUser) {
        throw new Error("User not found");
    }

    if (isCurrentlyFollowing) {
        // Unfollow
        currentUser.following -= 1;
        targetUser.followers -= 1;
        // In real app, update a followers/following list
    } else {
        // Follow
        currentUser.following += 1;
        targetUser.followers += 1;
        // In real app, update a followers/following list
    }
}

    