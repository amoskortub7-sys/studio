
'use server';

import { db } from '@/lib/firebase';
import { collection, getDocs, getDoc, query, where, orderBy, limit as firestoreLimit, addDoc, serverTimestamp, doc } from 'firebase/firestore';
import type { Song, Album, User, Playlist, MusicFeedItem } from '@/lib/data';
import { getFollowing, getUser } from './userService';

export async function getSongs(limit?: number, sortBy: keyof Song = 'streams'): Promise<Song[]> {
    if (!db) return [];
    const songsRef = collection(db, 'songs');
    const q = query(songsRef, orderBy(sortBy, 'desc'), ...(limit ? [firestoreLimit(limit)] : []));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Song));
}

export async function getAlbums(limit?: number, sortBy: keyof Album = 'streams'): Promise<Album[]> {
    if (!db) return [];
    const albumsRef = collection(db, 'albums');
    const q = query(albumsRef, orderBy(sortBy, 'desc'), ...(limit ? [firestoreLimit(limit)] : []));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Album));
}

export async function getArtists(limit?: number, sortBy: keyof User = 'monthlyListeners'): Promise<User[]> {
    if (!db) return [];
    const artistsRef = collection(db, 'users');
    const q = query(artistsRef, where('role', '==', 'artist'), orderBy(sortBy, 'desc'), ...(limit ? [firestoreLimit(limit)] : []));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
}

export async function getAlbumById(albumId: string): Promise<Album | null> {
    if (!db) return null;
    const albumRef = doc(db, 'albums', albumId);
    const albumSnap = await getDoc(albumRef);

    if (!albumSnap.exists()) return null;

    const albumData = albumSnap.data() as Album;

    // Fetch songs for the album
    const songsRef = collection(db, 'songs');
    const q = query(songsRef, where('album.id', '==', albumId));
    const songsSnapshot = await getDocs(q);
    albumData.songs = songsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Song));

    return albumData;
}

export async function getPlaylistById(playlistId: string): Promise<Playlist | null> {
    if (!db) return null;
    const playlistRef = doc(db, 'playlists', playlistId);
    const playlistSnap = await getDoc(playlistRef);

    if (!playlistSnap.exists()) return null;
    
    return { id: playlistSnap.id, ...playlistSnap.data() } as Playlist;
}

export async function createAlbum(albumData: any): Promise<string> {
    if (!db) throw new Error("Firestore not initialized.");
    const albumRef = collection(db, 'albums');
    const newAlbum = {
        ...albumData,
        createdAt: serverTimestamp(),
        streams: 0,
    };
    const docRef = await addDoc(albumRef, newAlbum);
    return docRef.id;
}


export async function createSong(songData: any): Promise<string> {
    if (!db) throw new Error("Firestore not initialized.");
    const songRef = collection(db, 'songs');
    const newSong = {
        ...songData,
        createdAt: serverTimestamp(),
        streams: 0,
        downloads: 0,
    };
    const docRef = await addDoc(songRef, newSong);
    return docRef.id;
}

export async function getMusicFeedForUser(userId: string): Promise<MusicFeedItem[]> {
    if (!db) return [];
    
    const following = await getFollowing(userId);
    if (following.length === 0) return [];
    
    const followingIds = following.map(f => f.id);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const thirtyDaysAgoTimestamp = Timestamp.fromDate(thirtyDaysAgo);

    const albumsRef = collection(db, 'albums');
    const albumsQuery = query(albumsRef, 
        where('artist.id', 'in', followingIds), 
        where('createdAt', '>=', thirtyDaysAgoTimestamp), 
        orderBy('createdAt', 'desc')
    );
    
    const playlistsRef = collection(db, 'playlists');
    const playlistsQuery = query(playlistsRef, 
        where('createdBy', 'in', followingIds), 
        where('createdAt', '>=', thirtyDaysAgoTimestamp), 
        orderBy('createdAt', 'desc')
    );

    const [albumSnap, playlistSnap] = await Promise.all([getDocs(albumsQuery), getDocs(playlistsQuery)]);
    
    const albumItems: MusicFeedItem[] = albumSnap.docs.map(doc => ({
        id: doc.id,
        type: 'new-album',
        user: doc.data().artist as User,
        album: { id: doc.id, ...doc.data()} as Album,
        timestamp: formatDistanceToNow(doc.data().createdAt.toDate(), { addSuffix: true }),
    }));
    
    const playlistItems: MusicFeedItem[] = playlistSnap.docs.map(doc => ({
        id: doc.id,
        type: 'new-playlist',
        user: following.find(f => f.id === doc.data().createdBy)!, // Should exist
        playlist: { id: doc.id, ...doc.data()} as Playlist,
        timestamp: formatDistanceToNow(doc.data().createdAt.toDate(), { addSuffix: true }),
    }));

    return [...albumItems, ...playlistItems].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

async function getSavedItems<T>(userId: string, itemIdsField: keyof User, collectionName: string): Promise<T[]> {
    if (!db) return [];
    const user = await getUser(userId);
    const itemIds = user?.[itemIdsField] as string[] | undefined;
    
    if (!user || !itemIds || itemIds.length === 0) return [];

    const items: T[] = [];
    // Firestore 'in' query limit is 30
    for (let i = 0; i < itemIds.length; i += 30) {
        const chunk = itemIds.slice(i, i + 30);
        const q = query(collection(db, collectionName), where('__name__', 'in', chunk));
        const snapshot = await getDocs(q);
        items.push(...snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as T)));
    }
    return items;
}

export async function getSavedAlbums(userId: string): Promise<Album[]> {
    return getSavedItems<Album>(userId, 'savedAlbumIds', 'albums');
}

export async function getSavedPlaylists(userId: string): Promise<Playlist[]> {
    return getSavedItems<Playlist>(userId, 'savedPlaylistIds', 'playlists');
}
