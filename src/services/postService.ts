'use server';

import { mockPosts } from '@/lib/data';
import type { Post } from '@/lib/data';

// Helper to simulate async operation
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export async function getPosts(authorId?: string): Promise<Post[]> {
  await delay(500); // Simulate network latency
  if (authorId) {
    return mockPosts.filter(p => p.author.id === authorId);
  }
  return mockPosts;
}

export async function createPost(postData: Omit<Post, 'id' | 'createdAt' | 'shares' | 'comments' | 'reactions'>): Promise<string> {
    await delay(300);
    const newPost: Post = {
        id: `post-${Date.now()}`,
        ...postData,
        createdAt: 'Just now',
        shares: 0,
        comments: [],
        reactions: [],
    };
    mockPosts.unshift(newPost);
    return newPost.id;
}

    