
'use server';

import { databases, Query, DATABASE_ID, USERS_COLLECTION_ID, POSTS_COLLECTION_ID, SONGS_COLLECTION_ID, ALBUMS_COLLECTION_ID } from '@/lib/appwrite';
import type { User, Post, Song, Album } from '@/lib/data';

export async function searchAll(searchQuery: string) {
  // Appwrite's search query needs at least two characters.
  if (searchQuery.length < 2) {
    return { users: [], posts: [], songs: [], albums: [], artists: [] };
  }

  const [usersResponse, postsResponse, songsResponse, albumsResponse, artistsResponse] = await Promise.all([
    databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID, [Query.search('name', searchQuery), Query.limit(10)]),
    databases.listDocuments(DATABASE_ID, POSTS_COLLECTION_ID, [Query.search('content', searchQuery), Query.limit(10)]),
    databases.listDocuments(DATABASE_ID, SONGS_COLLECTION_ID, [Query.search('title', searchQuery), Query.limit(10)]),
    databases.listDocuments(DATABASE_ID, ALBUMS_COLLECTION_ID, [Query.search('title', searchQuery), Query.limit(10)]),
    databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID, [Query.search('name', searchQuery), Query.equal('role', 'artist'), Query.limit(5)]),
  ]);

  return {
    users: usersResponse.documents as User[],
    posts: postsResponse.documents as Post[],
    songs: songsResponse.documents as Song[],
    albums: albumsResponse.documents as Album[],
    artists: artistsResponse.documents as User[],
  };
}
