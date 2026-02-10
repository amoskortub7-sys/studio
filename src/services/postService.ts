
'use server';

import type { Post, Comment } from '@/lib/data';
import { v4 as uuidv4 } from 'uuid';
import { db } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';

export async function getPosts(options?: { userId?: string; songId?: string }): Promise<Post[]> {
  const postsRef = collection(db, 'posts');
  let q = query(postsRef);

  if (options?.userId) {
    q = query(postsRef, where('author.id', '==', options.userId));
  }
  if (options?.songId) {
    q = query(postsRef, where('song.id', '==', options.songId));
  }

  const querySnapshot = await getDocs(q);
  const posts: Post[] = [];
  querySnapshot.forEach((doc) => {
    posts.push({ id: doc.id, ...doc.data() } as Post);
  });
  return posts;
}

export async function createPost(postData: Omit<Post, 'id' | 'createdAt' | 'shares' | 'comments' | 'reactions' | 'likedBy'>): Promise<string> {
  const postCollection = collection(db, 'posts');
  const docRef = await addDoc(postCollection, {
    ...postData,
    createdAt: serverTimestamp(),
    shares: 0,
    comments: [],
    reactions: [],
    likedBy: [],
  });
  return docRef.id;
}

export async function addComment(postId: string, commentData: Omit<Comment, 'id'>): Promise<string> {
    const commentsCollection = collection(db, 'posts', postId, 'comments');
    const docRef = await addDoc(commentsCollection, {
      ...commentData,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
}

export async function updatePost(postId: string, data: Partial<Post>): Promise<void> {
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, data);
}
