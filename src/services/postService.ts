
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, doc, addDoc, query, where, orderBy, serverTimestamp, getDoc, limit, startAfter, documentId } from 'firebase/firestore';
import type { Post, User } from '@/lib/data';
import { getUser } from './userService';

const fromFirestore = async (docSnap: any): Promise<Post> => {
    const data = docSnap.data();
    const author = await getUser(data.author.id) || data.author;
    return {
        id: docSnap.id,
        ...data,
        author,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toLocaleDateString() : 'Just now',
    } as Post;
}

export async function getPosts(authorId?: string, lastVisiblePostId?: string): Promise<Post[]> {
    const postsCol = collection(db, 'posts');
    let q;

    if (authorId) {
        q = query(postsCol, where('author.id', '==', authorId), orderBy('createdAt', 'desc'));
    } else {
        q = query(postsCol, orderBy('createdAt', 'desc'));
    }

    if (lastVisiblePostId) {
        const lastVisibleDoc = await getDoc(doc(db, 'posts', lastVisiblePostId));
        if (lastVisibleDoc.exists()) {
            q = query(q, startAfter(lastVisibleDoc), limit(10));
        }
    } else {
        q = query(q, limit(10));
    }
    
    const postSnapshot = await getDocs(q);
    
    const postList = await Promise.all(postSnapshot.docs.map(doc => fromFirestore(doc)));
    
    return postList;
}

export async function createPost(postData: Omit<Post, 'id' | 'createdAt' | 'shares' | 'comments' | 'reactions'>): Promise<string> {
    const postsCol = collection(db, 'posts');
    
    const docData = {
        ...postData,
        author: { // Store a reference/snapshot, not the whole user object
            id: postData.author.id,
            name: postData.author.name,
            username: postData.author.username,
            avatar: postData.author.avatar,
        },
        createdAt: serverTimestamp(),
        shares: 0,
        comments: [],
        reactions: [],
    };
    
    const docRef = await addDoc(postsCol, docData);
    return docRef.id;
}
