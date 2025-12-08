import { isTippingEligible } from './utils';
import type { User, Song } from './data';

// Helper to create a mock user
const createMockUser = (followers: number, createdAt: Date): User => ({
  id: 'test-user',
  name: 'Test Creator',
  username: 'testcreator',
  followers,
  createdAt,
  // Fill in other required User properties with dummy data
  avatar: { id: '', description: '', imageUrl: '', imageHint: '' },
  coverPhoto: { id: '', description: '', imageUrl: '', imageHint: '' },
  bio: '',
  role: 'artist',
  following: 0,
  gold: 0,
  diamonds: 0,
});

// Helper to create mock songs
const createMockSongs = (artist: User, streams: number[], downloads: number[]): Song[] => {
  return streams.map((streamCount, index) => ({
    id: `song-${index}`,
    title: `Song ${index}`,
    artist,
    streams: streamCount,
    downloads: downloads[index] || 0,
    // Fill in other required Song properties with dummy data
    album: { id: 'album-1', title: 'Test Album', artist, cover: { id: '', description: '', imageUrl: '', imageHint: '' } },
    duration: '3:00',
    src: '',
  }));
};

describe('isTippingEligible', () => {
  const sixtyDaysAgo = new Date();
  sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 61);

  const twentyDaysAgo = new Date();
  twentyDaysAgo.setDate(twentyDaysAgo.getDate() - 21);

  it('should return true for a fully eligible creator', () => {
    const eligibleCreator = createMockUser(15000, sixtyDaysAgo);
    const songs = createMockSongs(eligibleCreator, Array(10).fill(6000), []);
    expect(isTippingEligible(eligibleCreator, songs)).toBe(true);
  });
  
  it('should return true for a creator eligible via downloads', () => {
    const eligibleCreator = createMockUser(12000, sixtyDaysAgo);
    const songs = createMockSongs(eligibleCreator, [], [500, 500]); // 1000 total downloads
    expect(isTippingEligible(eligibleCreator, songs)).toBe(true);
  });

  it('should return false if follower count is too low', () => {
    const creator = createMockUser(9999, sixtyDaysAgo);
    const songs = createMockSongs(creator, Array(10).fill(6000), []);
    expect(isTippingEligible(creator, songs)).toBe(false);
  });

  it('should return false if account is too new', () => {
    const creator = createMockUser(15000, twentyDaysAgo);
    const songs = createMockSongs(creator, Array(10).fill(6000), []);
    expect(isTippingEligible(creator, songs)).toBe(false);
  });

  it('should return false if content performance is too low', () => {
    const creator = createMockUser(15000, sixtyDaysAgo);
    // 9 songs with 5k+ plays, and less than 1k total downloads
    const songs = createMockSongs(creator, [...Array(9).fill(5000), 4000], [100, 200]);
    expect(isTippingEligible(creator, songs)).toBe(false);
  });
  
  it('should return false for a brand new user', () => {
    const creator = createMockUser(10, new Date());
    const songs: Song[] = [];
    expect(isTippingEligible(creator, songs)).toBe(false);
  });
});
