
'use server';

import type { Song, Album, Playlist, User, MusicFeedItem } from '@/lib/data';
import { databases, Query, ID, DATABASE_ID, SONGS_COLLECTION_ID, ALBUMS_COLLECTION_ID, PLAYLISTS_COLLECTION_ID } from '@/lib/appwrite';
import { getUser } from './userService';

async function docToSong(doc: any): Promise<Song | null> {
    if (!doc.artist || !doc.album) return null;
    return {
        id: doc.$id,
        ...doc,
        createdAt: new Date(doc.createdAt),
    } as Song;
}

async function docToAlbum(doc: any): Promise<Album | null> {
    if (!doc.artist) return null;
    const songs = await Promise.all((doc.songs || []).map((s: any) => getSongById(s.id || s.$id)));
    return {
        id: doc.$id,
        ...doc,
        songs: songs.filter(Boolean) as Song[],
        createdAt: new Date(doc.createdAt),
    } as Album;
}

async function docToPlaylist(doc: any): Promise<Playlist | null> {
    if (!doc.createdBy) return null;
    const songs = await Promise.all((doc.songs || []).map((s: any) => getSongById(s.id || s.$id)));
    return {
        id: doc.$id,
        ...doc,
        songs: songs.filter(Boolean) as Song[],
        createdAt: new Date(doc.createdAt),
    } as Playlist;
}

export async function getSongs(limitCount: number, sortBy: string = 'streams'): Promise<Song[]> {
  const response = await databases.listDocuments(DATABASE_ID, SONGS_COLLECTION_ID, [Query.orderDesc(sortBy), Query.limit(limitCount)]);
  const songs = await Promise.all(response.documents.map(docToSong));
  return songs.filter(Boolean) as Song[];
}

export async function getAlbums(limitCount: number, sortBy: string = '$createdAt'): Promise<Album[]> {
  const sortMethod = sortBy === 'streams' ? Query.orderDesc(sortBy) : Query.orderDesc('$createdAt');
  const response = await databases.listDocuments(DATABASE_ID, ALBUMS_COLLECTION_ID, [sortMethod, Query.limit(limitCount)]);
  const albums = await Promise.all(response.documents.map(docToAlbum));
  return albums.filter(Boolean) as Album[];
}

export async function getArtists(limitCount: number, sortBy: string = 'monthlyListeners'): Promise<User[]> {
  const response = await databases.listDocuments(DATABASE_ID, USERS_COLLECTION_ID, [Query.equal('role', 'artist'), Query.orderDesc(sortBy), Query.limit(limitCount)]);
  return response.documents as User[];
}

export async function getSongById(id: string): Promise<Song | undefined> {
  try {
    const doc = await databases.getDocument(DATABASE_ID, SONGS_COLLECTION_ID, id);
    return await docToSong(doc) || undefined;
  } catch (error) {
    if ((error as any).code === 404) return undefined;
    throw error;
  }
}

export async function getSongsByIds(ids: string[]): Promise<Song[]> {
  if (ids.length === 0) return [];
  const response = await databases.listDocuments(DATABASE_ID, SONGS_COLLECTION_ID, [Query.equal('$id', ids)]);
  const songs = await Promise.all(response.documents.map(docToSong));
  return songs.filter(Boolean) as Song[];
}

export async function getAlbumById(id: string): Promise<Album | undefined> {
  try {
    const doc = await databases.getDocument(DATABASE_ID, ALBUMS_COLLECTION_ID, id);
    return await docToAlbum(doc) || undefined;
  } catch (error) {
    if ((error as any).code === 404) return undefined;
    throw error;
  }
}

export async function getPlaylistById(id: string): Promise<Playlist | undefined> {
    try {
        const doc = await databases.getDocument(DATABASE_ID, PLAYLISTS_COLLECTION_ID, id);
        return await docToPlaylist(doc) || undefined;
    } catch (error) {
        if ((error as any).code === 404) return undefined;
        throw error;
    }
}

export async function getMusicFeedForUser(userId: string): Promise<MusicFeedItem[]> {
  const currentUser = await getUser(userId);
  if (!currentUser || !currentUser.followingIds || currentUser.followingIds.length === 0) return [];
  
  const feedItems: MusicFeedItem[] = [];

  const response = await databases.listDocuments(DATABASE_ID, ALBUMS_COLLECTION_ID, [
    Query.equal('artist.id', currentUser.followingIds),
    Query.orderDesc('$createdAt'),
    Query.limit(10)
  ]);
  
  for (const doc of response.documents) {
    const album = await docToAlbum(doc);
    if (album) {
      feedItems.push({
        id: `album-${album.id}`,
        type: 'new-album',
        user: album.artist,
        album: album,
        timestamp: new Date(doc.$createdAt).toLocaleDateString(),
      });
    }
  }

  feedItems.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  return feedItems;
}

export async function getSavedAlbums(userId: string): Promise<Album[]> {
    const user = await getUser(userId);
    if (!user || !user.savedAlbumIds || user.savedAlbumIds.length === 0) return [];
    
    const response = await databases.listDocuments(DATABASE_ID, ALBUMS_COLLECTION_ID, [
        Query.equal('$id', user.savedAlbumIds)
    ]);

    const albums = await Promise.all(response.documents.map(docToAlbum));
    return albums.filter(Boolean) as Album[];
}

export async function getSavedPlaylists(userId: string): Promise<Playlist[]> {
    const user = await getUser(userId);
    if (!user || !user.savedPlaylistIds || user.savedPlaylistIds.length === 0) return [];

    const response = await databases.listDocuments(DATABASE_ID, PLAYLISTS_COLLECTION_ID, [
        Query.equal('$id', user.savedPlaylistIds)
    ]);
    const playlists = await Promise.all(response.documents.map(docToPlaylist));
    return playlists.filter(Boolean) as Playlist[];
}

export async function getPlaylistsForUser(userId: string): Promise<Playlist[]> {
    const response = await databases.listDocuments(DATABASE_ID, PLAYLISTS_COLLECTION_ID, [
      Query.equal('createdBy', userId)
    ]);
    const playlists = await Promise.all(response.documents.map(docToPlaylist));
    return playlists.filter(Boolean) as Playlist[];
}

export async function createAlbum(albumData: Omit<Album, 'id' | 'songs' | 'streams' | 'createdAt'>): Promise<string> {
    const doc = await databases.createDocument(DATABASE_ID, ALBUMS_COLLECTION_ID, ID.unique(), {
        ...albumData,
        songs: [],
        streams: 0,
        createdAt: new Date().toISOString()
    });
    return doc.$id;
}

export async function createSong(songData: Omit<Song, 'id' | 'streams' | 'downloads'>): Promise<string> {
    const doc = await databases.createDocument(DATABASE_ID, SONGS_COLLECTION_ID, ID.unique(), {
        ...songData,
        streams: 0,
        downloads: 0
    });
    return doc.$id;
}

export async function addSongToAlbum(albumId: string, song: Song): Promise<void> {
    const album = await databases.getDocument(DATABASE_ID, ALBUMS_COLLECTION_ID, albumId);
    const songs = album.songs || [];
    const songRef = { $id: song.id, $collection: SONGS_COLLECTION_ID };
    await databases.updateDocument(DATABASE_ID, ALBUMS_COLLECTION_ID, albumId, {
        songs: [...songs, songRef]
    });
}

export async function addSongToPlaylist(playlistId: string, song: Song): Promise<void> {
    const playlist = await databases.getDocument(DATABASE_ID, PLAYLISTS_COLLECTION_ID, playlistId);
    const songs = playlist.songs || [];
    const songDataForPlaylist = {
        id: song.id,
        title: song.title,
        artist: { id: song.artist.id, name: song.artist.name },
        album: { id: song.album.id, cover: song.album.cover },
        duration: song.duration,
        src: song.src,
    };
    await databases.updateDocument(DATABASE_ID, PLAYLISTS_COLLECTION_ID, playlistId, {
        songs: [...songs, songDataForPlaylist]
    });
}

export async function createPlaylist(playlistData: Omit<Playlist, 'id' | 'songs' | 'createdAt'>): Promise<string> {
    const doc = await databases.createDocument(DATABASE_ID, PLAYLISTS_COLLECTION_ID, ID.unique(), {
        ...playlistData,
        songs: [],
        createdAt: new Date().toISOString(),
    });
    return doc.$id;
}
