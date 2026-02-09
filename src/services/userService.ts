
'use server';
import { mockUsers } from '@/lib/mock-data';
import type { User } from '@/lib/data';

export async function getUser(identifier: string, field: 'id' | 'username' = 'id'): Promise<User | undefined> {
  if (field === 'id') {
    return mockUsers.find(u => u.id === identifier);
  }
  return mockUsers.find(u => u.username === identifier);
}

export async function getUsers(): Promise<User[]> {
  return mockUsers;
}

export async function getFriendSuggestions(userId: string, limit: number = 5): Promise<User[]> {
  return mockUsers.filter(u => u.id !== userId).slice(0, limit);
}

export async function getFollowers(userId: string): Promise<User[]> {
    const user = mockUsers.find(u => u.id === userId);
    if (!user) return [];
    // Simulate followers - for now, just return some other users
    return mockUsers.filter(u => u.id !== userId).slice(0, Math.floor(Math.random() * 5));
}

export async function getFollowing(userId: string): Promise<User[]> {
    const user = mockUsers.find(u => u.id === userId);
    if (!user) return [];
    // Simulate following - for now, just return some other users
    return mockUsers.filter(u => u.id !== userId).slice(2, 5);
}

export async function getBlockedUsers(userId: string): Promise<User[]> {
    // Return an empty list for the mock
    return [];
}

export async function toggleFollow(currentUserId: string, targetUserId: string, isFollowing: boolean): Promise<void> {
    console.log(`(Mock) User ${currentUserId} is ${isFollowing ? 'unfollowing' : 'following'} ${targetUserId}`);
    return;
}

export async function toggleBlock(currentUserId: string, targetUserId: string, isBlocked: boolean): Promise<void> {
    console.log(`(Mock) User ${currentUserId} is ${isBlocked ? 'unblocking' : 'blocking'} ${targetUserId}`);
    return;
}

export async function toggleSavePost(userId: string, postId: string, isSaving: boolean): Promise<void> {
    console.log(`(Mock) User ${userId} is ${isSaving ? 'saving' : 'unsaving'} post ${postId}`);
    return;
}

export async function toggleSaveAlbum(userId: string, albumId: string, isSaving: boolean): Promise<void> {
    console.log(`(Mock) User ${userId} is ${isSaving ? 'saving' : 'unsaving'} album ${albumId}`);
    return;
}

export async function toggleSavePlaylist(userId: string, playlistId: string, isSaving: boolean): Promise<void> {
    console.log(`(Mock) User ${userId} is ${isSaving ? 'saving' : 'unsaving'} playlist ${playlistId}`);
    return;
}

export async function updateUser(userId: string, data: Partial<User>, avatarFile?: File | null, coverFile?: File | null): Promise<void> {
    console.log(`(Mock) Updating user ${userId} with data:`, data);
    if (avatarFile) console.log(`(Mock) with new avatar: ${avatarFile.name}`);
    if (coverFile) console.log(`(Mock) with new cover: ${coverFile.name}`);
    return;
}

export async function createUserDocument(user: { uid: string, email: string | null }, additionalData: any): Promise<void> {
    console.log(`(Mock) Creating user document for ${user.uid} with data:`, additionalData);
    return;
}
