
'use server';

import type { Song, Album, Playlist, User, MusicFeedItem } from '@/lib/data';
import { db } from '@/lib/firebase';
import { collection, addDoc, doc, updateDoc, arrayUnion, serverTimestamp, query, where, getDocs, orderBy, limit, getDoc, DocumentData } from 'firebase/firestore';
import { getUser } from './userService';

async function docToSong(doc: DocumentData): Promise<Song | null> {
    const data = doc.data();
    if (!data.artist || !data.album) return null;
    return {
        id: doc.id,
        ...data
    } as Song;
}

async function docToAlbum(doc: DocumentData): Promise<Album | null> {
    const data = doc.data();
    if (!data.artist) return null;
    const songs = await Promise.all((data.songs || []).map((s: any) => getSongById(s.id)));
    return {
        id: doc.id,
        ...data,
        songs: songs.filter(Boolean)
    } as Album;
}

async function docToPlaylist(doc: DocumentData): Promise<Playlist | null> {
    const data = doc.data();
    if (!data.createdBy) return null;
    const songs = await Promise.all((data.songs || []).map((s: any) => getSongById(s.id)));
    return {
        id: doc.id,
        ...data,
        songs: songs.filter(Boolean)
    } as Playlist;
}

export async function getSongs(limitCount: number, sortBy: string = 'streams'): Promise<Song[]> {
  const q = query(collection(db, 'songs'), orderBy(sortBy, 'desc'), limit(limitCount));
  const snapshot = await getDocs(q);
  const songs = await Promise.all(snapshot.docs.map(docToSong));
  return songs.filter(Boolean) as Song[];
}

export async function getAlbums(limitCount: number, sortBy: string = 'streams'): Promise<Album[]> {
  const q = query(collection(db, 'albums'), orderBy(sortBy, 'desc'), limit(limitCount));
  const snapshot = await getDocs(q);
  const albums = await Promise.all(snapshot.docs.map(docToAlbum));
  return albums.filter(Boolean) as Album[];
}

export async function getArtists(limitCount: number, sortBy: string = 'monthlyListeners'): Promise<User[]> {
  const q = query(collection(db, 'users'), where('role', '==', 'artist'), orderBy(sortBy, 'desc'), limit(limitCount));
  const snapshot = await getDocs(q);
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as User));
}

export async function getSongById(id: string): Promise<Song | undefined> {
  const docRef = doc(db, 'songs', id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return await docToSong(docSnap) || undefined;
  }
  return undefined;
}

export async function getSongsByIds(ids: string[]): Promise<Song[]> {
  if (ids.length === 0) return [];
  const promises = ids.map(id => getSongById(id));
  const songs = await Promise.all(promises);
  return songs.filter(Boolean) as Song[];
}

export async function getAlbumById(id: string): Promise<Album | undefined> {
  const docRef = doc(db, 'albums', id);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    return await docToAlbum(docSnap) || undefined;
  }
  return undefined;
}

export async function getPlaylistById(id: string): Promise<Playlist | undefined> {
    const docRef = doc(db, 'playlists', id);
    const docSnap = await getDoc(docRef);
    if(docSnap.exists()) {
        return await docToPlaylist(docSnap) || undefined;
    }
    return undefined;
}

export async function getMusicFeedForUser(userId: string): Promise<MusicFeedItem[]> {
  const currentUser = await getUser(userId);
  if (!currentUser || !currentUser.followingIds) return [];
  
  const feedItems: MusicFeedItem[] = [];

  // Fetch latest albums from followed artists
  if (currentUser.followingIds.length > 0) {
    const q = query(collection(db, 'albums'), where('artist.id', 'in', currentUser.followingIds), orderBy('createdAt', 'desc'), limit(10));
    const snapshot = await getDocs(q);
    
    for (const doc of snapshot.docs) {
      const album = await docToAlbum(doc);
      if (album) {
        feedItems.push({
          id: `album-${album.id}`,
          type: 'new-album',
          user: album.artist,
          album: album,
          timestamp: (doc.data().createdAt?.toDate() ?? new Date()).toLocaleDateString(),
        });
      }
    }
  }

  // Sort by date (desc)
  feedItems.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return feedItems;
}

export async function getSavedAlbums(userId: string): Promise<Album[]> {
    const user = await getUser(userId);
    if (!user || !user.savedAlbumIds || user.savedAlbumIds.length === 0) return [];
    const promises = user.savedAlbumIds.map(id => getAlbumById(id));
    const albums = await Promise.all(promises);
    return albums.filter(Boolean) as Album[];
}

export async function getSavedPlaylists(userId: string): Promise<Playlist[]> {
    const user = await getUser(userId);
    if (!user || !user.savedPlaylistIds || user.savedPlaylistIds.length === 0) return [];
    const promises = user.savedPlaylistIds.map(id => getPlaylistById(id));
    const playlists = await Promise.all(promises);
    return playlists.filter(Boolean) as Playlist[];
}

export async function getPlaylistsForUser(userId: string): Promise<Playlist[]> {
    const q = query(collection(db, 'playlists'), where('createdBy', '==', userId));
    const snapshot = await getDocs(q);
    const playlists = await Promise.all(snapshot.docs.map(docToPlaylist));
    return playlists.filter(Boolean) as Playlist[];
}

export async function createAlbum(albumData: Omit<Album, 'id' | 'songs' | 'streams'>): Promise<string> {
    const albumsCollection = collection(db, 'albums');
    const docRef = await addDoc(albumsCollection, {
        ...albumData,
        songs: [], // Initially empty, will be populated with song refs
        streams: 0,
        createdAt: serverTimestamp()
    });
    return docRef.id;
}

export async function createSong(songData: Omit<Song, 'id' | 'streams' | 'downloads'>): Promise<string> {
    const songsCollection = collection(db, 'songs');
    const docRef = await addDoc(songsCollection, {
        ...songData,
        streams: 0,
        downloads: 0
    });
    return docRef.id;
}

export async function addSongToAlbum(albumId: string, song: Song): Promise<void> {
    const albumRef = doc(db, 'albums', albumId);
    // Store reference to song instead of full object if it becomes too large
    const songRef = doc(db, 'songs', song.id);
    await updateDoc(albumRef, {
        songs: arrayUnion(songRef)
    });
}

export async function addSongToPlaylist(playlistId: string, song: Song): Promise<void> {
    const playlistRef = doc(db, 'playlists', playlistId);
    // Store partial song data or reference
    const songDataForPlaylist = {
        id: song.id,
        title: song.title,
        artist: {
            id: song.artist.id,
            name: song.artist.name
        },
        album: {
            id: song.album.id,
            cover: song.album.cover
        },
        duration: song.duration,
        src: song.src,
    };
    await updateDoc(playlistRef, {
        songs: arrayUnion(songDataForPlaylist)
    });
}

export async function createPlaylist(playlistData: Omit<Playlist, 'id' | 'songs'>): Promise<string> {
    const playlistsCollection = collection(db, 'playlists');
    const docRef = await addDoc(playlistsCollection, {
        ...playlistData,
        songs: [], // Initially empty
        createdAt: serverTimestamp(),
    });
    return docRef.id;
}
