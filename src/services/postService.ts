

'use server';

import type { Post, Comment } from '@/lib/data';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, updateDoc, orderBy, getDoc } from 'firebase/firestore';
import { createCommentNotification } from './notificationService';
import { moderatePost } from '@/ai/flows/moderate-post-flow';

export async function getPostById(postId: string): Promise<Post | undefined> {
    const postRef = doc(db, 'posts', postId);
    const postDoc = await getDoc(postRef);
    if (postDoc.exists()) {
        const data = postDoc.data();
        return { 
            id: postDoc.id, 
            ...data,
            createdAt: data.createdAt?.toDate(),
        } as Post;
    }
    return undefined;
}


export async function getPosts(userId?: string): Promise<Post[]> {
  const postsRef = collection(db, 'posts');
  
  let q;
  if (userId) {
    // When fetching for a specific profile, we might want to show their own posts regardless of status
    // For now, let's keep it simple: general feed shows published, profile feed shows all from that user.
    q = query(postsRef, where('author.id', '==', userId), orderBy('createdAt', 'desc'));
  } else {
    // This is the main feed, only show published posts.
    q = query(postsRef, where('status', '==', 'published'), orderBy('createdAt', 'desc'));
  }

  const querySnapshot = await getDocs(q);
  const posts: Post[] = [];
  querySnapshot.forEach((doc) => {
    const data = doc.data();
    const post: Post = { 
        id: doc.id, 
        ...data,
        createdAt: data.createdAt?.toDate(),
    } as Post;
    posts.push(post);
  });
  return posts;
}

export async function createPost(postData: Omit<Post, 'id' | 'createdAt' | 'shares' | 'comments' | 'reactions' | 'likedBy'>): Promise<string> {
  const postCollection = collection(db, 'posts');
  
  // Moderate post content before saving
  let postStatus: Post['status'] = 'published';
  if (postData.content && postData.content.trim().length > 0) {
    try {
        const moderationResult = await moderatePost(postData.content);
        if (!moderationResult.isSafe) {
            postStatus = 'pending_review';
            console.log(`Post flagged as unsafe. Reason: ${moderationResult.reason}`);
        }
    } catch (error) {
        console.error("Content moderation failed, defaulting to pending review:", error);
        postStatus = 'pending_review';
    }
  }

  const docRef = await addDoc(postCollection, {
    ...postData,
    status: postStatus,
    createdAt: serverTimestamp(),
    shares: 0,
    comments: [],
    reactions: [],
    likedBy: [],
  });
  return docRef.id;
}

export async function addComment(postId: string, post: Post, commentData: Omit<Comment, 'id'>): Promise<string> {
    const commentsCollection = collection(db, 'posts', postId, 'comments');
    const docRef = await addDoc(commentsCollection, {
      ...commentData,
      createdAt: serverTimestamp(),
    });

    // Create notification for the post author
    await createCommentNotification(commentData.author, post, commentData.content);

    return docRef.id;
}

export async function updatePost(postId: string, data: Partial<Post>): Promise<void> {
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, data);
}
