
'use server';

import { mockUsers, mockPosts, mockSongs, mockAlbums, mockArtists } from '@/lib/mock-data';

export async function searchAll(query: string) {
  const lowerQuery = query.toLowerCase();
  
  const users = mockUsers.filter(u => u.name.toLowerCase().includes(lowerQuery) || u.username.toLowerCase().includes(lowerQuery));
  const posts = mockPosts.filter(p => p.content.toLowerCase().includes(lowerQuery));
  const songs = mockSongs.filter(s => s.title.toLowerCase().includes(lowerQuery));
  const albums = mockAlbums.filter(a => a.title.toLowerCase().includes(lowerQuery));
  const artists = mockArtists.filter(a => a.name.toLowerCase().includes(lowerQuery));

  return {
    users,
    posts,
    songs,
    albums,
    artists
  };
}
