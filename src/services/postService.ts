
'use server';

import type { Post, Comment } from '@/lib/data';
import { databases, Query, ID, DATABASE_ID, POSTS_COLLECTION_ID, COMMENTS_COLLECTION_ID, Permission, Role } from '@/lib/appwrite';
import { createCommentNotification } from './notificationService';
import { moderatePost } from '@/ai/flows/moderate-post-flow';
import { logError } from './errorLogService';
import DOMPurify from 'isomorphic-dompurify';

function documentToPost(doc: any): Post {
    return {
        id: doc.$id,
        ...doc,
        createdAt: new Date(doc.createdAt),
    } as Post;
}

export async function getPostById(postId: string): Promise<Post | undefined> {
    try {
        const postDoc = await databases.getDocument(DATABASE_ID, POSTS_COLLECTION_ID, postId);
        return documentToPost(postDoc);
    } catch (error) {
        if ((error as any).code === 404) {
            return undefined;
        }
        console.error(`Failed to get post by id ${postId}:`, error);
        throw error;
    }
}

export async function getPosts(filters?: { userId?: string; songId?: string }): Promise<Post[]> {
  const queries: string[] = [Query.orderDesc('createdAt')];
  
  if (filters?.userId) {
    queries.push(Query.equal('author.id', filters.userId));
  } else if (filters?.songId) {
    queries.push(Query.equal('songId', filters.songId));
  } else {
    queries.push(Query.equal('status', 'published'));
    queries.push(Query.limit(20));
  }

  const response = await databases.listDocuments(DATABASE_ID, POSTS_COLLECTION_ID, queries);
  return response.documents.map(documentToPost);
}

export async function createPost(postData: Omit<Post, 'id' | 'createdAt' | 'shares' | 'commentsCount' | 'reactions' | 'likedBy'>): Promise<string> {
  
  // Sanitize content before moderation and saving
  const sanitizedContent = postData.content ? DOMPurify.sanitize(postData.content) : '';
  let postStatus: Post['status'] = 'published';
  
  if (sanitizedContent) {
    try {
        const moderationResult = await moderatePost(sanitizedContent);
        if (!moderationResult.isSafe) {
            postStatus = 'pending_review';
            console.log(`Post flagged as unsafe. Reason: ${moderationResult.reason}`);
        }
    } catch (error) {
        console.error("Content moderation failed, defaulting to pending review:", error);
        await logError(error, { source: 'createPost (moderation)', userId: postData.author.id });
        postStatus = 'pending_review';
    }
  }
  
  // Super Admins get their posts automatically boosted
  const isBoosted = postData.author.isSuperAdmin;

  const permissions = [
    Permission.read(Role.any()),
    Permission.update(Role.user(postData.author.id)),
    Permission.delete(Role.user(postData.author.id)),
  ];

  const doc = await databases.createDocument(DATABASE_ID, POSTS_COLLECTION_ID, ID.unique(), {
    ...postData,
    content: sanitizedContent, // Use the sanitized content
    status: postStatus,
    isBoosted,
    createdAt: new Date().toISOString(),
    shares: 0,
    commentsCount: 0,
    reactions: [],
    likedBy: [],
  }, permissions);
  
  return doc.$id;
}

export async function addComment(postId: string, commentData: Omit<Comment, 'id' | 'createdAt'>): Promise<string> {
  try {
    const postRef = await databases.getDocument(DATABASE_ID, POSTS_COLLECTION_ID, postId);
    const currentCommentCount = postRef.commentsCount || 0;
    
    // Sanitize comment content before saving
    const sanitizedContent = DOMPurify.sanitize(commentData.content);

    const permissions = [
        Permission.read(Role.any()),
        Permission.update(Role.user(commentData.author.id)),
        Permission.delete(Role.user(commentData.author.id)),
    ];

    const commentDocRef = await databases.createDocument(
        DATABASE_ID, 
        COMMENTS_COLLECTION_ID, 
        ID.unique(), 
        {
            postId: postId,
            ...commentData,
            content: sanitizedContent, // Use sanitized content
            createdAt: new Date().toISOString(),
        },
        permissions
    );
    
    await databases.updateDocument(DATABASE_ID, POSTS_COLLECTION_ID, postId, {
        commentsCount: currentCommentCount + 1,
    });

    const postAuthorId = (postRef.author as any).id || postRef.author;
    if (commentData.author.id !== postAuthorId) {
        const postForNotif = documentToPost(postRef);
        await createCommentNotification(commentData.author, postForNotif, sanitizedContent);
    }

    return commentDocRef.$id;
  } catch (error: any) {
    await logError(error, { source: 'addComment', postId, authorId: commentData.author.id });
    throw error;
  }
}

export async function updatePost(postId: string, data: Partial<Post>): Promise<void> {
    try {
        const cleanData: { [key: string]: any } = { ...data };
        delete cleanData.id;
        delete cleanData.createdAt;

        await databases.updateDocument(DATABASE_ID, POSTS_COLLECTION_ID, postId, cleanData);
    } catch (error: any) {
        await logError(error, { source: 'updatePost', postId, data });
        throw error;
    }
}

export async function getPostsForModeration(): Promise<Post[]> {
  const response = await databases.listDocuments(DATABASE_ID, POSTS_COLLECTION_ID, [
    Query.equal('status', 'pending_review'),
    Query.orderDesc('createdAt')
  ]);
  return response.documents.map(documentToPost);
}
