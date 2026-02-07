
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, getDoc, query, where, orderBy, addDoc, serverTimestamp, updateDoc, doc, arrayUnion, deleteDoc, QueryConstraint } from 'firebase/firestore';
import type { Post, Comment } from '@/lib/data';
import { createCommentNotification, createMentionNotification } from './notificationService';

export async function getPosts(options?: { authorId?: string; songId?: string }): Promise<Post[]> {
    if (!db) {
        console.warn("Firestore not initialized.");
        return [];
    }

    const postsRef = collection(db, 'posts');
    const constraints: QueryConstraint[] = [orderBy('createdAt', 'desc')];

    if (options?.authorId) {
        constraints.push(where('author.id', '==', options.authorId));
    }
    if (options?.songId) {
        constraints.push(where('song.id', '==', options.songId));
    }

    const q = query(postsRef, ...constraints);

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
        ...(postData.author.isSuperAdmin && { isBoosted: true }),
    };
    const docRef = await addDoc(postsRef, newPost);
    
    // Check for mentions in content
    const mentionRegex = /@([\w_]+)/g;
    const mentions = postData.content.match(mentionRegex);
    if (mentions) {
        const uniqueMentions = [...new Set(mentions.map((m:string) => m.substring(1)))];
        const fullPostDataForNotification = { id: docRef.id, ...newPost } as Post; // create a full post object
        for (const username of uniqueMentions) {
            await createMentionNotification(postData.author, username, fullPostDataForNotification);
        }
    }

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

    const postSnap = await getDoc(postRef);
    if (postSnap.exists()) {
        const post = postSnap.data() as Post;
        await createCommentNotification(commentData.author, {id: postSnap.id, ...post}, commentData.content);
    }
}

export async function deletePost(postId: string) {
    if (!db) throw new Error("Firestore not initialized.");
    const postRef = doc(db, 'posts', postId);
    await deleteDoc(postRef);
}


export async function initiateBoost(input: { userId: string, postId: string, budget: number }): Promise<{ success: boolean, message?: string }> {
    // This is a mock function. In a real app, this would involve
    // debiting the user's account and updating the post's boost status.
    // For this demo, we'll assume the transaction is successful if the budget is > 0.
    if (input.budget > 0) {
        // Here you would add logic to deduct currency from user's balance.
        // For now, just returning success.
        console.log(`Boost initiated for post ${input.postId} with budget ${input.budget}`);
        return { success: true };
    }
    return { success: false, message: "Invalid budget." };
}
