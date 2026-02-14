
'use server';

import type { Post, Comment } from '@/lib/data';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, updateDoc, orderBy, getDoc, Timestamp, limit } from 'firebase/firestore';
import { createCommentNotification } from './notificationService';
import { moderatePost } from '@/ai/flows/moderate-post-flow';
import { logError } from './errorLogService';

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


export async function getPosts(filters?: { userId?: string; songId?: string }): Promise<Post[]> {
  const postsRef = collection(db, 'posts');
  let q = query(postsRef, orderBy('createdAt', 'desc'));
  
  if (filters?.userId) {
    q = query(postsRef, where('author.id', '==', filters.userId), orderBy('createdAt', 'desc'));
  } else if (filters?.songId) {
    q = query(postsRef, where('songId', '==', filters.songId), orderBy('createdAt', 'desc'));
  } else {
    // For general feed, only fetch published posts
    q = query(postsRef, where('status', '==', 'published'), orderBy('createdAt', 'desc'), limit(20));
  }

  const querySnapshot = await getDocs(q);
  const posts = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return { id: doc.id, ...data, createdAt: data.createdAt?.toDate() } as Post;
  });

  // If it's a general feed, we can inject boosted/sponsored posts
  if (!filters?.userId && !filters?.songId) {
    // Fetch active boosted posts (simplified logic)
    const campaignsRef = collection(db, 'boostCampaigns');
    const boostedQuery = query(campaignsRef, where('status', '==', 'active'), limit(5));
    const boostedCampaignsSnapshot = await getDocs(boostedQuery);
    const activeBoostedPostIds = boostedCampaignsSnapshot.docs.map(doc => doc.data().postId);

    if (activeBoostedPostIds.length > 0) {
      const boostedPosts = await Promise.all(activeBoostedPostIds.map(id => getPostById(id)));
      const validBoostedPosts = boostedPosts.filter(Boolean) as Post[];
      
      // Intersperse boosted posts
      validBoostedPosts.forEach((boostedPost, i) => {
        if (!posts.some(p => p.id === boostedPost.id)) {
            const insertIndex = Math.min((i + 1) * 4, posts.length);
            posts.splice(insertIndex, 0, { ...boostedPost, isSponsored: true });
        }
      });
    }
  }
  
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
        await logError(error, { source: 'createPost (moderation)', userId: postData.author.id });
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

  // If the author is a super admin, create a free, permanent boost campaign
  const authorIsSuperAdmin = postData.author.isSuperAdmin;
  if (authorIsSuperAdmin) {
    const campaignsCollectionRef = collection(db, 'boostCampaigns');
    await addDoc(campaignsCollectionRef, {
        userId: postData.author.id,
        postId: docRef.id,
        budget: 1000000,
        duration: 9999, // Effectively permanent
        goal: 'reach',
        status: 'active',
        createdAt: serverTimestamp(),
    });
  }
  
  return docRef.id;
}

export async function addComment(postId: string, post: Post, commentData: Omit<Comment, 'id'>): Promise<string> {
  try {
    const commentsCollection = collection(db, 'posts', postId, 'comments');
    const docRef = await addDoc(commentsCollection, {
      ...commentData,
      createdAt: serverTimestamp(),
    });

    // Create notification for the post author
    if (commentData.author.id !== post.author.id) {
        await createCommentNotification(commentData.author, post, commentData.content);
    }

    return docRef.id;
  } catch (error: any) {
    await logError(error, { source: 'addComment', postId, authorId: commentData.author.id });
    throw error;
  }
}

export async function updatePost(postId: string, data: Partial<Post>): Promise<void> {
    try {
        const postRef = doc(db, 'posts', postId);
        await updateDoc(postRef, data);
    } catch (error: any) {
        await logError(error, { source: 'updatePost', postId, data });
        throw error;
    }
}

export async function getPostsForModeration(): Promise<Post[]> {
  const postsRef = collection(db, 'posts');
  const q = query(postsRef, where('status', '==', 'pending_review'), orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => {
      const data = doc.data();
      return { id: doc.id, ...data, createdAt: data.createdAt?.toDate() } as Post;
  });
}
