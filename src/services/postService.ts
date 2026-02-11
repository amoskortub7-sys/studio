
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


export async function getPosts(userId?: string): Promise<Post[]> {
  const postsRef = collection(db, 'posts');
  let posts: Post[] = [];

  if (userId) {
    // Profile page: Fetch only user's posts, including non-published ones
    const q = query(postsRef, where('author.id', '==', userId), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((doc) => {
        const data = doc.data();
        posts.push({ id: doc.id, ...data, createdAt: data.createdAt?.toDate() } as Post);
    });
    return posts;

  } else {
    // Main feed: Fetch regular posts and boosted posts

    // 1. Fetch regular posts
    const regularPostsQuery = query(postsRef, where('status', '==', 'published'), orderBy('createdAt', 'desc'), limit(20));
    const regularPostsSnapshot = await getDocs(regularPostsQuery);
    regularPostsSnapshot.forEach((doc) => {
        const data = doc.data();
        posts.push({ id: doc.id, ...data, createdAt: data.createdAt?.toDate() } as Post);
    });

    // 2. Fetch active boosted posts
    const campaignsRef = collection(db, 'boostCampaigns');
    // A more robust solution might involve a backend job to mark campaigns as 'completed',
    // but for now, we'll query recent campaigns and check expiration on the server.
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const boostedQuery = query(campaignsRef, where('status', '==', 'active'), where('createdAt', '>=', thirtyDaysAgo), limit(5));
    const boostedCampaignsSnapshot = await getDocs(boostedQuery);
    
    const activeBoostedPostIds: string[] = [];
    boostedCampaignsSnapshot.forEach(campaignDoc => {
        const campaign = campaignDoc.data();
        if (campaign.createdAt) {
            const createdAt = (campaign.createdAt as Timestamp).toDate();
            const durationInMs = campaign.duration * 24 * 60 * 60 * 1000;
            const expiresAt = new Date(createdAt.getTime() + durationInMs);

            if (expiresAt > new Date()) {
                activeBoostedPostIds.push(campaign.postId);
            }
        }
    });

    // 3. Fetch the full post data for boosted posts
    const boostedPosts: Post[] = [];
    if (activeBoostedPostIds.length > 0) {
        const uniqueBoostedIds = [...new Set(activeBoostedPostIds)];
        const boostedPostPromises = uniqueBoostedIds.map(postId => getPostById(postId));
        const results = await Promise.all(boostedPostPromises);
        results.forEach(post => {
            if (post && !posts.some(p => p.id === post.id)) { // Check if post exists and is not already in the feed
                boostedPosts.push({ ...post, isSponsored: true });
            }
        });
    }

    // 4. Merge and return: Intersperse boosted posts into the feed
    const finalFeed: Post[] = [];
    let boostedIndex = 0;
    posts.forEach((post, index) => {
        finalFeed.push(post);
        // Add a boosted post every 4 regular posts, if available
        if ((index + 1) % 4 === 0 && boostedIndex < boostedPosts.length) {
            finalFeed.push(boostedPosts[boostedIndex]);
            boostedIndex++;
        }
    });
    
    return finalFeed;
  }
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
