
'use server';

import { mockPosts } from '@/lib/mock-data';
import type { Post, Comment } from '@/lib/data';
import { v4 as uuidv4 } from 'uuid';

export async function getPosts(options?: { userId?: string; songId?: string }): Promise<Post[]> {
  let posts = mockPosts;
  if (options?.userId) {
    posts = posts.filter(p => p.author.id === options.userId);
  }
  if (options?.songId) {
    posts = posts.filter(p => p.song?.id === options.songId);
  }
  return posts;
}

export async function createPost(postData: Omit<Post, 'id' | 'createdAt' | 'shares' | 'comments' | 'reactions' | 'likedBy'>): Promise<string> {
    console.log('(Mock) Creating post:', postData);
    return `post-${uuidv4()}`;
}

export async function addComment(postId: string, commentData: Omit<Comment, 'id'>): Promise<string> {
    console.log(`(Mock) Adding comment to post ${postId}:`, commentData);
    return `comment-${uuidv4()}`;
}

export async function updatePost(postId: string, data: Partial<Post>): Promise<void> {
    console.log(`(Mock) Updating post ${postId} with:`, data);
    return;
}
