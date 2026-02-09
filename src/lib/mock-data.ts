
// This file is new and contains all the mock data for the prototype.
// It was previously part of data.ts but has been separated for clarity.
import type { User, Album, Song, Playlist, Post, Story, StoryHighlight, Comment, Conversation, AppNotification, TrendingItem, ImagePlaceholder } from './data';
import { getImage } from './data';

// --- USERS ---
export const mockUsers: User[] = [
  {
    id: 'u1',
    name: 'Alex Doe',
    username: 'alexdoe',
    email: 'alex@example.com',
    avatar: getImage('profile1'),
    coverPhoto: getImage('cover1'),
    bio: 'Photographer & Dreamer. Capturing moments from around the world. 🌍✨',
    role: 'user',
    isVerified: true,
    isOnline: true,
    followers: 12500,
    following: 340,
    gold: 500,
    diamonds: 120,
    createdAt: new Date(2023, 5, 10),
  },
  {
    id: 'u2',
    name: 'Jane Smith',
    username: 'janesmith',
    email: 'jane@example.com',
    avatar: getImage('profile2'),
    coverPhoto: getImage('cover2'),
    bio: 'Building the future of the web. Coder, blogger, and coffee enthusiast.',
    role: 'user',
    isOnline: false,
    followers: 8200,
    following: 500,
    gold: 250,
    diamonds: 30,
    createdAt: new Date(2023, 7, 21),
  },
  {
    id: 'u3',
    name: 'Chris Lee',
    username: 'chrislee',
    email: 'chris@example.com',
    avatar: getImage('profile3'),
    coverPhoto: getImage('cover3'),
    bio: 'Chef | Food Critic | Traveler. Exploring the world one bite at a time.',
    role: 'user',
    isOnline: true,
    followers: 45000,
    following: 120,
    gold: 1200,
    diamonds: 300,
    createdAt: new Date(2022, 1, 15),
  },
  {
    id: 'u4',
    name: 'Mia Wong',
    username: 'miawong',
    email: 'mia@example.com',
    avatar: getImage('profile4'),
    coverPhoto: getImage('cover4'),
    bio: 'Artist & Designer. Creating colorful things.',
    role: 'artist',
    isVerified: true,
    followers: 150000,
    following: 1,
    gold: 10000,
    diamonds: 2500,
    creatorBalance: { gold: 10000, diamonds: 2500 },
    createdAt: new Date(2021, 11, 30),
  },
  {
    id: 'u5',
    name: 'Leo Garcia',
    username: 'leogarcia',
    email: 'leo@example.com',
    avatar: getImage('profile5'),
    coverPhoto: getImage('cover5'),
    bio: 'Musician | Producer. Making sounds in my bedroom studio.',
    role: 'artist',
    followers: 75000,
    following: 80,
    gold: 5000,
    diamonds: 1200,
    creatorBalance: { gold: 5000, diamonds: 1200 },
    createdAt: new Date(2022, 9, 5),
  },
];

export const mockArtists: User[] = mockUsers.filter(u => u.role === 'artist');

// --- MUSIC ---
export let mockAlbums: Album[] = []; // Will be populated later
export let mockSongs: Song[] = []; // Will be populated later
export let allMockSongs: Song[] = []; // Will be populated later

const createAlbumSongs = (albumId: string, titlePrefix: string, artist: User, albumData: Omit<Album, 'songs'>) => {
    const songs: Song[] = [];
    for (let i = 1; i <= 10; i++) {
        const song: Song = {
            id: `${albumId}-s${i}`,
            title: `${titlePrefix} Song ${i}`,
            artist,
            album: albumData,
            duration: `3:${i.toString().padStart(2, '0')}`,
            src: `https://storage.googleapis.com/static.a-studio.dev/music/song${i}.mp3`,
            isUsableAsSound: i % 2 === 0,
            streams: Math.floor(Math.random() * 100000),
            downloads: Math.floor(Math.random() * 5000),
        };
        songs.push(song);
    }
    return songs;
}

mockAlbums = [
    { id: 'album1', title: 'Cosmic Dream', artist: mockArtists[0], cover: getImage('album-art-1'), songs: [], streams: 1234567 },
    { id: 'album2', title: 'Mountain Echoes', artist: mockArtists[1], cover: getImage('album-art-2'), songs: [], streams: 987654 },
    { id: 'album3', title: 'Shapes & Colors', artist: mockArtists[0], cover: getImage('album-art-3'), songs: [], streams: 543210 },
    { id: 'album4', title: 'Nostalgia', artist: mockArtists[1], cover: getImage('album-art-4'), songs: [], streams: 876543 },
    { id: 'album5', title: 'Neon Nights', artist: mockArtists[0], cover: getImage('album-art-5'), songs: [], streams: 1543219 },
    { id: 'album6', title: 'Vortex', artist: mockArtists[1], cover: getImage('album-art-6'), songs: [], streams: 456789 },
];

mockAlbums[0].songs = createAlbumSongs('album1', 'Cosmic', mockArtists[0], mockAlbums[0]);
mockAlbums[1].songs = createAlbumSongs('album2', 'Mountain', mockArtists[1], mockAlbums[1]);
mockAlbums[2].songs = createAlbumSongs('album3', 'Shape', mockArtists[0], mockAlbums[2]);
mockAlbums[3].songs = createAlbumSongs('album4', 'Nostalgic', mockArtists[1], mockAlbums[3]);
mockAlbums[4].songs = createAlbumSongs('album5', 'Neon', mockArtists[0], mockAlbums[4]);
mockAlbums[5].songs = createAlbumSongs('album6', 'Vortex', mockArtists[1], mockAlbums[5]);

allMockSongs = mockAlbums.flatMap(a => a.songs);
mockSongs = allMockSongs;

export const mockPlaylists: Playlist[] = [
    { id: 'pl1', title: 'Chill Vibes', description: 'Your go-to for relaxing and unwinding.', createdBy: 'u1', cover: getImage('playlist-1'), songs: mockSongs.slice(0, 5) },
    { id: 'pl2', title: 'Workout Bangers', description: 'High-energy tracks to power your workout.', createdBy: 'u2', cover: getImage('playlist-2'), songs: mockSongs.slice(5, 10) },
    { id: 'pl3', title: 'Lofi Beats', description: 'Instrumental beats for study, work, or sleep.', createdBy: 'u1', cover: getImage('playlist-3'), songs: mockSongs.slice(10, 15) },
];

// --- SOCIAL ---
export const mockComments: Comment[] = [
    { id: 'c1', author: mockUsers[1], content: 'This looks amazing!', createdAt: new Date(Date.now() - 3600000) },
    { id: 'c2', author: mockUsers[2], content: 'Wow, great shot!', createdAt: new Date(Date.now() - 7200000) },
];

export const mockPosts: Post[] = [
  {
    id: 'p1',
    author: mockUsers[0],
    content: 'Loving the views in Santorini! This place is magical. ✨ #travel #greece #sunset',
    images: [getImage('post1'), getImage('post4'), getImage('post5')],
    createdAt: new Date(Date.now() - 86400000), // 1 day ago
    comments: mockComments,
    shares: 15,
    reactions: [{ user: mockUsers[1], type: 'like' }, { user: mockUsers[2], type: 'wow' }],
    likedBy: [{userId: 'u2', type: 'like'}]
  },
  {
    id: 'p2',
    author: mockUsers[2],
    content: 'My latest sourdough creation. The crust on this one is perfect! 🍞 #baking #sourdough #homemade',
    images: [getImage('post2')],
    createdAt: new Date(Date.now() - 172800000), // 2 days ago
    comments: [],
    shares: 5,
    reactions: [{ user: mockUsers[0], type: 'like' }],
  },
  {
    id: 'p3',
    author: mockUsers[1],
    content: 'Found this incredible brutalist building today. The raw concrete and sharp angles are so inspiring. #architecture #brutalism #design',
    images: [getImage('post3')],
    createdAt: new Date(Date.now() - 259200000), // 3 days ago
    comments: [],
    shares: 2,
    reactions: [],
  },
];

export const mockFollowers: User[] = [mockUsers[2], mockUsers[3]];
export const mockFriends: User[] = [mockUsers[4], mockUsers[1]];
export const isUserVerified = (user: User) => user.isVerified || user.isSuperAdmin;
export const isSuperAdmin = (user: User) => user.isSuperAdmin;


export const mockHighlights: StoryHighlight[] = [
  { id: 'h1', title: 'Travel', cover: getImage('post1'), pages: [] },
  { id: 'h2', title: 'Food', cover: getImage('post2'), pages: [] },
  { id: 'h3', title: 'Art', cover: getImage('post3'), pages: [] },
];

export const mockStories: Story[] = [
  {
    id: 's1',
    userId: 'u1',
    user: { id: 'u1', name: 'Alex Doe', avatar: getImage('profile1') },
    pages: [{ id: 'sp1', image: getImage('post1'), duration: 5 }],
    createdAt: new Date(Date.now() - 3600000),
    expiresAt: new Date(Date.now() + 82800000),
  },
  {
    id: 's2',
    userId: 'u2',
    user: { id: 'u2', name: 'Jane Smith', avatar: getImage('profile2') },
    pages: [{ id: 'sp2-1', image: getImage('story2-1'), duration: 5 }, { id: 'sp2-2', image: getImage('story2-2'), duration: 5 }],
    createdAt: new Date(Date.now() - 7200000),
    expiresAt: new Date(Date.now() + 79200000),
  },
  {
    id: 's3',
    userId: 'u3',
    user: { id: 'u3', name: 'Chris Lee', avatar: getImage('profile3') },
    pages: [{ id: 'sp3-1', image: getImage('story3-1'), duration: 7 }],
    createdAt: new Date(Date.now() - 10800000),
    expiresAt: new Date(Date.now() + 75600000),
  },
   {
    id: 's4',
    userId: 'u4',
    user: { id: 'u4', name: 'Mia Wong', avatar: getImage('profile4') },
    pages: [
        { id: 'sp4-1', image: getImage('story4-1'), duration: 5 },
        { id: 'sp4-2', image: getImage('story4-2'), duration: 8 },
        { id: 'sp4-3', image: getImage('story4-3'), duration: 4 },
    ],
    createdAt: new Date(Date.now() - 14400000),
    expiresAt: new Date(Date.now() + 72000000),
  },
];


export const mockConversations: Conversation[] = [
    {
        id: 'convo1',
        type: 'direct',
        participants: [mockUsers[0], mockUsers[1]],
        messages: [
            { id: 'm1', sender: mockUsers[1], content: 'Hey, how are you?', timestamp: new Date(Date.now() - 100000), status: 'read', reactions: [] },
            { id: 'm2', sender: mockUsers[0], content: "I'm good, thanks! Just working on the VIMore app. You?", timestamp: new Date(Date.now() - 90000), status: 'delivered', reactions: [] },
        ],
        unreadCount: 0,
        lastMessageTimestamp: new Date(Date.now() - 90000),
        lastMessageContent: "I'm good, thanks! Just working on the VIMore app. You?",
    },
    {
        id: 'convo2',
        type: 'group',
        name: 'Design Team',
        participants: [mockUsers[0], mockUsers[1], mockUsers[3]],
        messages: [
            { id: 'm3', sender: mockUsers[3], content: 'Here is the new design for the profile page.', timestamp: new Date(Date.now() - 200000), status: 'read', reactions: [] },
        ],
        unreadCount: 1,
        lastMessageTimestamp: new Date(Date.now() - 200000),
        lastMessageContent: "Here is the new design for the profile page.",
    }
];

export const mockNotifications: AppNotification[] = [
    { id: 'n1', type: 'follow', userId: 'u1', user: mockUsers[2], read: false, timestamp: new Date(Date.now() - 1800000) },
    { id: 'n2', type: 'like', userId: 'u1', user: mockUsers[1], post: mockPosts[0], read: false, timestamp: new Date(Date.now() - 3600000) },
    { id: 'n3', type: 'comment', userId: 'u1', user: mockUsers[3], post: mockPosts[0], comment: "Beautiful!", read: true, timestamp: new Date(Date.now() - 86400000 * 2) },
    { id: 'n4', type: 'new_release', userId: 'u1', artist: mockArtists[1], album: mockAlbums[1], read: true, timestamp: new Date(Date.now() - 86400000 * 3) },
];

export const mockTrendingItems: TrendingItem[] = [
  { id: 't1', type: 'hashtag', postsCount: 125000, url: '/search?q=summerfit' },
  { id: 't2', type: 'sound', postsCount: 89000, url: '/sounds/s1' },
];

