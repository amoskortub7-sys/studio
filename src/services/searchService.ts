
'use server';

import { db } from '@/lib/firebase';
import type { User, Post, Song, Album } from '@/lib/data';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';

// Helper function to perform a basic prefix search on a field
async function prefixSearch<T>(collectionName: string, field: string, searchQuery: string, limitCount: number = 10): Promise<T[]> {
  const ref = collection(db, collectionName);
  const q = query(
    ref,
    where(field, '>=', searchQuery),
    where(field, '<=', searchQuery + '\uf8ff'),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T));
}

export async function searchAll(searchQuery: string) {
  const lowerQuery = searchQuery.toLowerCase();
  
  // Note: Firestore is case-sensitive. For a real app, you'd store a lower-case version
  // of searchable fields or use a dedicated search service like Algolia.
  // For this prototype, we'll search on the original casing, which might miss some results.

  const [users, posts, songs, albums, artists] = await Promise.all([
    prefixSearch<User>('users', 'name', searchQuery),
    prefixSearch<Post>('posts', 'content', searchQuery),
    prefixSearch<Song>('songs', 'title', searchQuery),
    prefixSearch<Album>('albums', 'title', searchQuery),
    prefixSearch<User>('users', 'name', searchQuery, 5) // Artists are just users with a specific role
  ]);

  return {
    users,
    posts,
    songs,
    albums,
    artists: artists.filter(a => a.role === 'artist'),
  };
}
