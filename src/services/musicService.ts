
'use server';

import { databases, ID, Query } from 'appwrite';
import type { Album, Song, User } from '@/lib/data';

const DATABASE_ID = process.env.NEXT_PUBLIC_APPWRITE_DATABASE_ID!;
const USERS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_USERS_COLLECTION_ID!;
const SONGS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_SONGS_COLLECTION_ID!;
const ALBUMS_COLLECTION_ID = process.env.NEXT_PUBLIC_APPWRITE_ALBUMS_COLLECTION_ID!;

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
