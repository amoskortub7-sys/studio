import { openDB, type DBSchema } from 'idb';
import type { Song } from './data';

const DB_NAME = 'VIMoreOfflineDB';
const DB_VERSION = 1;
const STORE_NAME = 'downloadedSongs';

interface VIMoreDB extends DBSchema {
  [STORE_NAME]: {
    key: string;
    value: Song;
  };
}

async function openDBConnection() {
  if (typeof window === 'undefined') {
    // Return a mock implementation or throw an error on the server
    return {
      get: async () => undefined,
      getAll: async () => [],
      put: async () => '',
      delete: async () => {},
    } as any;
  }
  return openDB<VIMoreDB>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    },
  });
}

export async function addSongToOfflineLibrary(song: Song) {
  const db = await openDBConnection();
  await db.put(STORE_NAME, song);
}

export async function getOfflineSongs(): Promise<Song[]> {
  const db = await openDBConnection();
  return db.getAll(STORE_NAME);
}

export async function isSongOffline(songId: string): Promise<boolean> {
  const db = await openDBConnection();
  const song = await db.get(STORE_NAME, songId);
  return !!song;
}

export async function removeSongFromOfflineLibrary(songId: string) {
    const db = await openDBConnection();
    await db.delete(STORE_NAME, songId);
}
