'use server';

// This service is being migrated from Appwrite to Firebase (Firestore).
// All functions will be rewritten to use the Firebase SDK.

export async function getSongs(limit?: number, sortBy?: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function getAlbums(limit?: number, sortBy?: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function getArtists(limit?: number, sortBy?: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function getAlbumById(albumId: string) { throw new Error("Service not migrated to Firebase yet."); }
export async function getPlaylistById(playlistId: string) { throw new Error("Service not migrated to Firebase yet."); }
export async function createAlbum(albumData: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function createSong(songData: any) { throw new Error("Service not migrated to Firebase yet."); }
export async function getMusicFeedForUser(userId: string) { throw new Error("Service not migrated to Firebase yet."); }
export async function getSavedAlbums(userId: string) { throw new Error("Service not migrated to Firebase yet."); }
export async function getSavedPlaylists(userId: string) { throw new Error("Service not migrated to Firebase yet."); }
