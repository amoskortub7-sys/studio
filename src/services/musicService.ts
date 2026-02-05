
'use server';

import { databases, ID, Query } from 'appwrite';
import type { Album, Song, User, Playlist } from '@/lib/data';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
const USERS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_USERS_COLLECTION_ID!;
const SONGS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_SONGS_COLLECTION_ID!;
const ALBUMS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_ALBUMS_COLLECTION_ID!;
const PLAYLISTS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_PLAYLISTS_COLLECTION_ID!;

const fromAppwriteSong = (doc: any): Song => {
    const { $id, $createdAt, ...data } = doc;
    return {
        id: $id,
        ...data,
    } as Song;
};

const fromAppwriteAlbum = (doc: any): Album => {
    const { $id, $createdAt, ...data } = doc;
    return {
        id: $id,
        ...data,
    } as Album;
};

const fromAppwritePlaylist = (doc: any): Playlist => {
    const { $id, $createdAt, ...data } = doc;
    return {
        id: $id,
        ...data,
    } as Playlist;
};

export async function getSongs(limit: number = 50, sortBy: keyof Song = 'streams'): Promise<Song[]> {
    const response = await databases.listDocuments(DATABASE_ID, SONGS_COLLECTION_ID, [
        Query.limit(limit),
        Query.orderDesc(sortBy),
    ]);
    return response.documents.map(fromAppwriteSong);
}

export async function getAlbums(limit: number = 20, sortBy: '$createdAt' | 'streams' = '$createdAt'): Promise<Album[]> {
    const response = await databases.listDocuments(DATABASE_ID, ALBUMS_COLLECTION_ID, [
        Query.limit(limit),
        Query.orderDesc(sortBy),
    ]);
    return response.documents.map(fromAppwriteAlbum);
}

export async function getArtists(limit: number = 50, sortBy: 'monthlyListeners' = 'monthlyListeners'): Promise<User[]> {
    const response = await databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID, [
        Query.equal('role', 'artist'),
        Query.limit(limit),
        Query.orderDesc(sortBy),
    ]);
    // The user service's fromAppwrite can be used if it's compatible
    return response.documents as User[];
}

export async function getAlbumById(albumId: string): Promise<Album | null> {
    try {
        const doc = await databases.getDocument(DATABASE_ID, ALBUMS_COLLECTION_ID, albumId);
        // We need to fetch songs for the album
        const songsRes = await databases.listDocuments(DATABASE_ID, SONGS_COLLECTION_ID, [
            Query.equal('album.id', albumId)
        ]);
        const album = fromAppwriteAlbum(doc);
        album.songs = songsRes.documents.map(fromAppwriteSong);
        return album;
    } catch (error) {
        console.error(`Failed to get album ${albumId}`, error);
        return null;
    }
}

export async function getPlaylistById(playlistId: string): Promise<Playlist | null> {
    try {
        const doc = await databases.getDocument(DATABASE_ID, PLAYLISTS_COLLECTION_ID, playlistId);
        // Assuming songs are embedded in the playlist document based on data model
        return fromAppwritePlaylist(doc);
    } catch (error) {
        console.error(`Failed to get playlist ${playlistId}`, error);
        return null;
    }
}
