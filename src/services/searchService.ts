
'use server';

import { db } from '@/lib/firebase';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import type { User, Post, Song, Album } from '@/lib/data';

// A simple search function for Firestore.
// Note: Firestore is not a full-text search engine. For advanced search,
// a dedicated service like Algolia or Typesense integrated via Firebase Functions is recommended.
// This implementation provides basic "starts with" search on specific fields.

export async function searchAll(searchText: string) {
    if (!db) return { users: [], posts: [], songs: [], albums: [], artists: [] };
    
    const lowerCaseQuery = searchText.toLowerCase();
    const strFront = lowerCaseQuery;
    const strEnd = lowerCaseQuery + '\uf8ff';

    const usersRef = collection(db, 'users');
    const postsRef = collection(db, 'posts');
    const songsRef = collection(db, 'songs');
    const albumsRef = collection(db, 'albums');

    const usersQuery = query(usersRef, 
        orderBy('username'), 
        where('username', '>=', strFront), 
        where('username', '<=', strEnd), 
        limit(10)
    );

    const postsQuery = query(postsRef,
        orderBy('content'),
        where('content', '>=', strFront),
        where('content', '<=', strEnd),
        limit(10)
    );

    const songsQuery = query(songsRef,
        orderBy('title'),
        where('title', '>=', strFront),
        where('title', '<=', strEnd),
        limit(10)
    );
    
    const albumsQuery = query(albumsRef,
        orderBy('title'),
        where('title', '>=', strFront),
        where('title', '<=', strEnd),
        limit(10)
    );
    
     const artistsQuery = query(usersRef, 
        where('role', '==', 'artist'),
        orderBy('name'), 
        where('name', '>=', strFront), 
        where('name', '<=', strEnd), 
        limit(10)
    );


    const [usersSnap, postsSnap, songsSnap, albumsSnap, artistsSnap] = await Promise.all([
        getDocs(usersQuery),
        getDocs(postsQuery),
        getDocs(songsQuery),
        getDocs(albumsQuery),
        getDocs(artistsQuery),
    ]);

    const users = usersSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
    const posts = postsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
    const songs = songsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Song));
    const albums = albumsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Album));
    const artists = artistsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));

    return { users, posts, songs, albums, artists };
}
