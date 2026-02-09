
'use server';

import { mockSongs, mockAlbums, mockArtists, mockPlaylists, allMockSongs } from '@/lib/mock-data';
import type { Song, Album, Playlist, User } from '@/lib/data';
import { v4 as uuidv4 } from 'uuid';

export async function getSongs(limit: number, sortBy: string): Promise<Song[]> {
  return mockSongs.slice(0, limit);
}

export async function getAlbums(limit: number, sortBy: string): Promise<Album[]> {
  return mockAlbums.slice(0, limit);
}

export async function getArtists(limit: number, sortBy: string): Promise<User[]> {
  return mockArtists.slice(0, limit);
}

export async function getSongById(id: string): Promise<Song | undefined> {
  return allMockSongs.find(s => s.id === id);
}

export async function getSongsByIds(ids: string[]): Promise<Song[]> {
  return allMockSongs.filter(s => ids.includes(s.id));
}

export async function getAlbumById(id: string): Promise<Album | undefined> {
  return mockAlbums.find(a => a.id === id);
}

export async function getPlaylistById(id: string): Promise<Playlist | undefined> {
  return mockPlaylists.find(p => p.id === id);
}

export async function getMusicFeedForUser(userId: string): Promise<any[]> {
  // Simulate a feed based on followed artists
  return [
    { type: 'new-album', user: mockArtists[0], album: mockAlbums[0], timestamp: '2 days ago', id: 'feed1' },
    { type: 'new-playlist', user: mockUsers[0], playlist: mockPlaylists[0], timestamp: '3 days ago', id: 'feed2' },
    { type: 'new-album', user: mockArtists[1], album: mockAlbums[1], timestamp: '5 days ago', id: 'feed3' },
  ];
}

export async function getSavedAlbums(userId: string): Promise<Album[]> {
    return mockAlbums.slice(0, 2);
}

export async function getSavedPlaylists(userId: string): Promise<Playlist[]> {
    return mockPlaylists.slice(0, 1);
}

export async function getPlaylistsForUser(userId: string): Promise<Playlist[]> {
    return mockPlaylists.filter(p => p.createdBy === userId);
}

export async function createAlbum(albumData: Omit<Album, 'id' | 'songs' | 'streams'>): Promise<string> {
    console.log('(Mock) Creating album:', albumData);
    return `album-${uuidv4()}`;
}

export async function createSong(songData: Omit<Song, 'id' | 'streams' | 'downloads'>): Promise<string> {
    console.log('(Mock) Creating song:', songData);
    return `song-${uuidv4()}`;
}

export async function addSongToPlaylist(playlistId: string, song: Song): Promise<void> {
    console.log(`(Mock) Adding song ${song.id} to playlist ${playlistId}`);
    return;
}
