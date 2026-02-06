
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, orderBy, addDoc, serverTimestamp, updateDoc, doc, arrayUnion } from 'firebase/firestore';
import type { Post, Comment } from '@/lib/data';


export async function getPosts(authorId?: string): Promise<Post[]> {
    if (!db) {
        console.warn("Firestore not initialized.");
        return [];
    }

    const postsRef = collection(db, 'posts');
    let q;

    if (authorId) {
        q = query(postsRef, where('author.id', '==', authorId), orderBy('createdAt', 'desc'));
    } else {
        q = query(postsRef, orderBy('createdAt', 'desc'));
    }

    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
}


export async function createPost(postData: any): Promise<string> {
    if (!db) throw new Error("Firestore not initialized.");
    
    const postsRef = collection(db, 'posts');
    const newPost = {
        ...postData,
        createdAt: serverTimestamp(), // Use server-side timestamp
        shares: 0,
        comments: [],
        reactions: [],
    };
    const docRef = await addDoc(postsRef, newPost);
    return docRef.id;
}

export async function updatePost(postId: string, data: Partial<Post>) {
    if (!db) throw new Error("Firestore not initialized.");
    const postRef = doc(db, 'posts', postId);
    await updateDoc(postRef, data);
}

export async function addComment(postId: string, commentData: Omit<Comment, 'id'>) {
    if (!db) throw new Error("Firestore not initialized.");
    const postRef = doc(db, 'posts', postId);

    // Firestore doesn't support adding non-plain objects with arrayUnion,
    // so we need to convert the User object to a plain object if it's a class instance.
    const plainCommentData = {
        ...commentData,
        author: { ...commentData.author }
    };
    
    await updateDoc(postRef, {
        comments: arrayUnion(plainCommentData)
    });
}


export async function initiateBoost(input: any) { throw new Error("Service not migrated to Firebase yet."); }
