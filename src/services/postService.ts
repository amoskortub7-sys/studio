'use server';

import { db } from '@/lib/firebase';
import type { Post } from '@/lib/data';
import { collection, getDocs, addDoc, serverTimestamp, query, orderBy, Timestamp, limit, startAfter, doc, getDoc } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';

const POST_BATCH_SIZE = 10;

// Helper to convert Firestore docs to our Post type
const postFromDoc = (doc: any): Post => {
  const data = doc.data();
  // Firestore timestamps need to be converted to JS Date objects.
  const createdAtDate = (data.createdAt as Timestamp)?.toDate();
  
  return {
    ...data,
    id: doc.id,
    author: data.author, // Assuming author is stored as an object
    // Format the date into a readable string like "2 days ago"
    createdAt: createdAtDate ? formatDistanceToNow(createdAtDate, { addSuffix: true }) : 'Just now',
    // Ensure nested objects are handled correctly if needed
    reactions: data.reactions || [],
    comments: data.comments || [],
  } as Post;
};


export async function getPosts(lastVisiblePostId?: string): Promise<{ posts: Post[], lastVisibleId: string | null }> {
  try {
    const postsCol = collection(db, 'posts');
    let q;

    if (lastVisiblePostId) {
      const lastVisibleDoc = await getDoc(doc(db, 'posts', lastVisiblePostId));
      q = query(
        postsCol, 
        orderBy('createdAt', 'desc'), 
        startAfter(lastVisibleDoc),
        limit(POST_BATCH_SIZE)
      );
    } else {
      q = query(
        postsCol, 
        orderBy('createdAt', 'desc'), 
        limit(POST_BATCH_SIZE)
      );
    }

    const postSnapshot = await getDocs(q);
    const postList = postSnapshot.docs.map(doc => postFromDoc(doc));
    
    const lastVisible = postSnapshot.docs[postSnapshot.docs.length - 1];
    const lastVisibleId = lastVisible ? lastVisible.id : null;

    return { posts: postList, lastVisibleId };
    
  } catch (error) {
    console.error("Error fetching posts: ", error);
    return { posts: [], lastVisibleId: null };
  }
}

export async function createPost(postData: Omit<Post, 'id' | 'createdAt' | 'shares' | 'comments' | 'reactions'>): Promise<string> {
   try {
    const postsCol = collection(db, 'posts');
    const docRef = await addDoc(postsCol, {
      ...postData,
      createdAt: serverTimestamp(),
      shares: 0,
      comments: [],
      reactions: [],
    });
    return docRef.id;
  } catch (error) {
    console.error("Error creating post: ", error);
    throw new Error("Failed to create post.");
  }
}
