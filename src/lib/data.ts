

import type { ImagePlaceholder } from './placeholder-images';
import { PlaceHolderImages } from './placeholder-images';
import { Award, Users2, VideoIcon, MessageCircle, Repeat, Heart, Calendar, Crown, Star, Zap, Video, Users, ReceiptText, Bell } from 'lucide-react';
import { goldPackages, diamondPackages } from './monetization-config';

export const getImage = (id: string): ImagePlaceholder =>
  PlaceHolderImages.find((img) => img.id === id) ?? PlaceHolderImages[0];

export type User = {
  id: string;
  name: string;
  username: string;
  avatar: ImagePlaceholder;
  coverPhoto: ImagePlaceholder;
  bio: string;
  role: 'user' | 'artist';
  adminRole?: 'financial' | 'moderator';
  isVerified?: boolean;
  lastVerified?: Date;
  isOnline?: boolean;
  pronouns?: string;
  work?: string;
  education?: string;
  homeTown?: string;
  website?: string;
  relationshipStatus?: string;
  followers: number;
  following: number;
  highlights?: StoryHighlight[];
  gold: number;
  diamonds: number;
  subscriptions?: string[]; // Array of creator IDs
  savedPostIds?: string[]; // Array of saved post IDs
  creatorBalance?: { gold: number; diamonds: number; };
  createdAt: Date;
  // For tipping eligibility
  totalPlays?: number;
  totalDownloads?: number;
};

export type Transaction = {
    id: string;
    date: Date;
    package: string;
    currency: 'gold' | 'diamond';
    amount: number;
    price: string;
    transactionCode: string;
    status: 'Completed' | 'Pending' | 'Rejected';
};

export type SupportTicket = {
    id: string;
    user: User;
    subject: string;
    message: string;
    timestamp: Date;
    status: 'open' | 'in_progress' | 'resolved';
    response?: string;
    resolvedAt?: Date;
}

export type Earning = {
  id: string;
  type: 'gift' | 'unlock' | 'subscription' | 'tip';
  from: User;
  amount: number;
  currency: 'gold' | 'diamond';
  post?: Post;
  timestamp: Date;
};

export type Artist = {
  id: string;
  name: string;
  avatar: ImagePlaceholder;
  monthlyListeners: number;
};

export type Song = {
  id: string;
  title: string;
  artist: User; // Changed from Artist to User to access full user data
  album: Omit<Album, 'songs'>;
  duration: string; // "m:ss"
  src: string; // audio file source
  isUsableAsSound?: boolean;
  streams: number;
  downloads: number;
};

export type Album = {
  id: string;
  title: string;
  artist: User; // Changed from Artist to User
  cover: ImagePlaceholder;
  songs: Song[];
  streams: number;
};

export type Playlist = {
  id:string;
  title: string;
  description: string;
  cover: ImagePlaceholder;
  createdBy: string; // User ID
  songs: Song[];
};

export type StoryHighlight = {
  id: string;
  title: string;
  cover: ImagePlaceholder;
  pages: StoryPage[];
};

export type StoryPage = {
  id: string;
  image: ImagePlaceholder;
  video?: string;
  duration: number; // in seconds
};

export type Story = {
  id:string;
  user: User;
  pages: StoryPage[];
  createdAt: string;
}

export type Poll = {
  question: string;
  options: { text: string; votes: number }[];
  totalVotes: number;
}

export type LinkPreview = {
  url: string;
  title: string;
  description: string;
  image: ImagePlaceholder;
}

export type Comment = {
  id: string;
  author: User;
  content: string;
  createdAt: string;
};

export type PostReaction = {
  user: User;
  type: 'like' | 'angry' | 'sad' | 'funny' | 'wow';
}

export type Post = {
  id: string;
  postType?: 'standard' | 'profile_update' | 'cover_update';
  author: User;
  coAuthors?: User[];
  content: string;
  images?: ImagePlaceholder[];
  video?: string;
  song?: Song;
  poll?: Poll;
  background?: string;
  linkPreview?: LinkPreview;
  reactions?: PostReaction[];
  comments: Comment[];
  shares: number;
  createdAt: string;
  isPinned?: boolean;
  isBoosted?: boolean;
  isSponsored?: boolean;
  unlockPrice?: number; // In Gold
};

export type MessageReaction = {
  userId: string;
  emoji: string;
};

export type VoiceMemo = {
  src: string;
  duration: number; // in seconds
};

export type Message = {
  id: string;
  sender: User;
  content: string;
  image?: ImagePlaceholder;
  voiceMemo?: VoiceMemo;
  poll?: Poll;
  timestamp: Date;
  status: 'sent' | 'delivered' | 'read';
  reactions: MessageReaction[];
};

export type ConversationTheme = {
  name: string;
  displayName: string;
  color: {
    primary: string;
    primaryForeground: string;
  };
  previewImage: string;
  backgroundImage?: string;
};

export type Conversation = {
  id: string;
  type: 'direct' | 'group';
  name?: string; // Group name
  avatar?: ImagePlaceholder; // Group avatar
  participants: User[];
  adminIds?: string[]; // For group chats
  messages: Message[];
  unreadCount: number;
  isPinned?: boolean;
  isMuted?: boolean;
  theme?: ConversationTheme;
  pinnedMessageId?: string | null;
  nicknames?: { [userId: string]: string };
};

type NewAlbumFeedItem = {
  id: string;
  type: 'new-album';
  user: User;
  album: Album;
  timestamp: string;
};

type NewPlaylistFeedItem = {
  id: string;
  type: 'new-playlist';
  user: User;
  playlist: Playlist;
  timestamp: string;
};

export type MusicFeedItem = NewAlbumFeedItem | NewPlaylistFeedItem;

export type CreatorAnalyticsData = {
    date: string;
    views: number;
    threeSecondViews: number;
    interactions: number;
    followerChange: number;
};

export type GuideArticleContent = {
    id: string;
    title: string;
    icon: React.ElementType;
    content: string;
}

export type TrendingItem = {
    id: string;
    type: 'sound' | 'hashtag';
    title: string;
    postsCount: number;
    url: string;
}

export type Challenge = {
  id: string;
  text: string;
  isCompleted: boolean;
};

export type Badge = {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  progress: number;
};

export type Gift = {
  id: string;
  name: string;
  icon: string; // Emoji
  price: number;
  currency: 'gold' | 'diamond';
}

// --- Notification Types ---

type BaseNotification = {
  id: string;
  timestamp: Date;
  read: boolean;
};

export type LikeNotification = BaseNotification & {
  type: 'like';
  user: User;
  post: Post;
};

export type CommentNotification = BaseNotification & {
  type: 'comment';
  user: User;
  post: Post;
  comment: string;
};

export type FollowNotification = BaseNotification & {
  type: 'follow';
  user: User;
};

export type MentionNotification = BaseNotification & {
  type: 'mention';
  user: User;
  post: Post;
};

export type NewReleaseNotification = BaseNotification & {
  type: 'new_release';
  artist: User; // Changed from Artist
  album: Album;
};

export type AppNotification =
  | LikeNotification
  | CommentNotification
  | FollowNotification
  | MentionNotification
  | NewReleaseNotification;
  
// --- End Notification Types ---


export let mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'Alex Doe',
    username: 'alexdoe',
    avatar: getImage('profile1'),
    coverPhoto: getImage('cover1'),
    bio: 'Photographer & wanderer. Capturing moments from around the world.',
    role: 'artist',
    isVerified: true,
    isOnline: true,
    pronouns: 'he/him',
    work: 'Freelance Photographer',
    education: 'University of Arts',
    homeTown: 'San Francisco, CA',
    website: 'https://unsplash.com',
    relationshipStatus: 'In a relationship',
    followers: 55000,
    following: 340,
    highlights: [
        { id: 'h1', title: 'Travel', cover: getImage('post1'), pages: [] },
        { id: 'h2', title: 'Portraits', cover: getImage('profile2'), pages: [] },
    ],
    gold: 5250,
    diamonds: 120,
    subscriptions: ['user-4'],
    savedPostIds: ['post-2', 'post-3'],
    creatorBalance: { gold: 12500, diamonds: 88 },
    createdAt: new Date(new Date().setDate(new Date().getDate() - 900)),
    totalPlays: 1500000,
    totalDownloads: 1200
  },
  {
    id: 'user-2',
    name: 'Jane Smith',
    username: 'janesmith',
    adminRole: 'financial',
    avatar: getImage('profile2'),
    coverPhoto: getImage('cover2'),
    bio: 'Tech enthusiast and developer. Building the future, one line of code at a time.',
    role: 'artist',
    isOnline: true,
    pronouns: 'she/her',
    work: 'Software Engineer at Genkit',
    education: 'MIT',
    homeTown: 'Boston, MA',
    website: 'https://github.com',
    relationshipStatus: 'Single',
    followers: 12000,
    following: 120,
    gold: 200,
    diamonds: 5,
    creatorBalance: { gold: 100, diamonds: 2 },
    createdAt: new Date(new Date().setDate(new Date().getDate() - 200)),
    totalPlays: 3200000,
    totalDownloads: 800
  },
  {
    id: 'user-3',
    name: 'Chris Lee',
    username: 'chrislee',
    adminRole: 'moderator',
    avatar: getImage('profile3'),
    coverPhoto: getImage('cover3'),
    bio: 'Chef and food blogger. Exploring flavors and sharing recipes.',
    role: 'artist',
    isVerified: true,
    isOnline: false,
    pronouns: 'he/him',
    work: 'Owner at "The Foodie\'s Corner"',
    education: 'The Culinary Institute of America',
    homeTown: 'New York, NY',
    relationshipStatus: 'Married',
    followers: 8500,
    following: 6100,
    highlights: [
        { id: 'h3', title: 'Food', cover: getImage('post2'), pages: [] },
        { id: 'h4', title: 'Recipes', cover: getImage('story3-1'), pages: [] },
    ],
    gold: 15000,
    diamonds: 300,
    creatorBalance: { gold: 1200, diamonds: 8 },
    createdAt: new Date(new Date().setDate(new Date().getDate() - 50)),
     totalPlays: 850000,
    totalDownloads: 300
  },
  {
    id: 'user-4',
    name: 'Mia Wong',
    username: 'miawong',
    avatar: getImage('profile4'),
    coverPhoto: getImage('cover4'),
    bio: 'Artist and designer. Creating visual stories.',
    role: 'artist',
    isOnline: true,
    pronouns: 'they/them',
    work: 'Graphic Designer at Studio Ghibli',
    education: 'Rhode Island School of Design',
    homeTown: 'Kyoto, Japan',
    relationshipStatus: 'Single',
    followers: 52000,
    following: 50,
    gold: 800,
    diamonds: 50,
    creatorBalance: { gold: 2000, diamonds: 0 },
    createdAt: new Date(new Date().setDate(new Date().getDate() - 800)),
    totalPlays: 5200000,
    totalDownloads: 5000
  },
  {
    id: 'user-5',
    name: 'Leo Garcia',
    username: 'leogarcia',
    avatar: getImage('profile5'),
    coverPhoto: getImage('cover5'),
    bio: 'Musician and sound engineer. Living life in stereo.',
    role: 'artist',
    isOnline: false,
    pronouns: 'he/him',
    work: 'Audio Engineer at Abbey Road Studios',
    education: 'Berklee College of Music',
    homeTown: 'London, UK',
    relationshipStatus: 'In a relationship',
    followers: 800,
    following: 750,
    gold: 1200,
    diamonds: 25,
    createdAt: new Date(new Date().setDate(new Date().getDate() - 25)),
    totalPlays: 78000,
    totalDownloads: 50,
  },
];

export let allMockThemes: ConversationTheme[] = [
  { name: 'default', displayName: 'Default', color: { primary: 'hsl(var(--primary))', primaryForeground: 'hsl(var(--primary-foreground))' }, previewImage: 'https://picsum.photos/seed/default-theme/400/400' },
  { name: 'love', displayName: 'Love ❤️', color: { primary: '#e91e63', primaryForeground: '#ffffff' }, previewImage: 'https://picsum.photos/seed/love-theme/400/400' },
  { name: 'family', displayName: 'Family 👨‍👩‍👧‍👦', color: { primary: '#4caf50', primaryForeground: '#ffffff' }, previewImage: 'https://picsum.photos/seed/family-theme/400/400' },
  { name: 'best-friends', displayName: 'Best Friends 🤞', color: { primary: '#ff9800', primaryForeground: '#ffffff' }, previewImage: 'https://picsum.photos/seed/friends-theme/400/400' },
  { name: 'football', displayName: 'Football ⚽️', color: { primary: '#009688', primaryForeground: '#ffffff' }, previewImage: 'https://picsum.photos/seed/football-theme/400/400' },
  { name: 'city', displayName: 'City 🏙️', color: { primary: '#2196f3', primaryForeground: '#ffffff' }, previewImage: 'https://picsum.photos/seed/city-theme/400/400' },
  { name: 'royal', displayName: 'Royal 👑', color: { primary: '#673ab7', primaryForeground: '#ffffff' }, previewImage: 'https://picsum.photos/seed/royal-theme/400/400' },
  { name: 'basketball', displayName: 'Basketball 🏀', color: { primary: '#ff5722', primaryForeground: '#ffffff' }, previewImage: 'https://picsum.photos/seed/basketball-theme/400/400' },
];


export const mockTransactions: Transaction[] = [
    { id: 'txn-1', date: new Date(new Date().setDate(new Date().getDate() - 2)), package: 'Hot', currency: 'gold', amount: 500, price: '$6.00 USD', transactionCode: 'VIM-A4C8', status: 'Completed' },
    { id: 'txn-2', date: new Date(new Date().setDate(new Date().getDate() - 5)), package: 'Regular', currency: 'diamond', amount: 25, price: '$15.00 USD', transactionCode: 'VIM-B9D1', status: 'Completed' },
    { id: 'txn-3', date: new Date(new Date().setDate(new Date().getDate() - 10)), package: 'VIP', currency: 'gold', amount: 2000, price: '$24.00 USD', transactionCode: 'VIM-C2E7', status: 'Rejected' },
    { id: 'txn-4', date: new Date(), package: 'Regular', currency: 'gold', amount: 200, price: '500 LD', transactionCode: 'VIM-F8G3', status: 'Pending' },
];

export const mockArtists: User[] = mockUsers.filter(u => u.role === 'artist');

const mockAudioSrc = 'https://storage.googleapis.com/static.a-studio.dev/alpha/music/empty-mind-182470.mp3';

const createAlbum = (id: string, title: string, artist: User, cover: ImagePlaceholder): Album => {
    const songCount = 8 + (parseInt(id.replace('album-', '')) % 8); // Deterministic song count 8-15
    let totalAlbumStreams = 0;
    const album: Omit<Album, 'songs' | 'streams'> = { id, title, artist, cover };
    const songs: Song[] = Array.from({ length: songCount }, (_, i) => {
      const songStreams = (10 - i) * 100000 + (parseInt(id.replace('album-', '')) * 1000); // Deterministic streams
      totalAlbumStreams += songStreams;
      return {
        id: `${id}-song-${i + 1}`,
        title: `Track ${i + 1}`,
        artist,
        album: album as Omit<Album, 'songs'>,
        duration: `${Math.floor(songStreams / 600000)}:${((songStreams / 10000) % 60).toFixed(0).padStart(2, '0')}`,
        src: mockAudioSrc,
        isUsableAsSound: (i % 3) !== 0, // Deterministic usability
        streams: songStreams,
        downloads: Math.floor(songStreams / 100),
      };
    });
    return { ...album, songs, streams: totalAlbumStreams };
};

export const mockAlbums: Album[] = [
  createAlbum('album-1', 'Galactic Tides', mockArtists[0], getImage('album-art-1')),
  createAlbum('album-2', 'Electric Petals', mockArtists[1], getImage('album-art-2')),
  createAlbum('album-3', 'Helios', mockArtists[2], getImage('album-art-3')),
  createAlbum('album-4', 'Nocturnes', mockArtists[3], getImage('album-art-4')),
  createAlbum('album-5', 'Future Memories', mockArtists[1], getImage('album-art-5')),
  createAlbum('album-6', 'Chromatic Dreams', mockArtists[0], getImage('album-art-6')),
];

export let allMockSongs: Song[] = mockAlbums.flatMap(album => album.songs);

export const mockPlaylists: Playlist[] = [
    { 
        id: 'playlist-1', 
        title: 'Chill Vibes', 
        description: 'Your favorite tracks to relax and unwind.', 
        cover: getImage('playlist-1'), 
        createdBy: 'user-2', // Jane Smith
        songs: allMockSongs.slice(0, 15) // Deterministic songs
    },
    { 
        id: 'playlist-2', 
        title: 'Workout Bangers', 
        description: 'High-energy tracks to power your workout.', 
        cover: getImage('playlist-2'), 
        createdBy: 'user-1', // Alex Doe
        songs: allMockSongs.slice(15, 30)
    },
    { 
        id: 'playlist-3', 
        title: 'Lofi Beats', 
        description: 'Instrumental beats for study, work, or focus.', 
        cover: getImage('playlist-3'), 
        createdBy: 'user-4', // Mia Wong
        songs: allMockSongs.slice(30, 45)
    },
];

export const mockMusicFeed: MusicFeedItem[] = [
  {
    id: 'feed-1',
    type: 'new-album',
    user: mockUsers[0],
    album: mockAlbums[0],
    timestamp: '2 hours ago',
  },
  {
    id: 'feed-2',
    type: 'new-playlist',
    user: mockUsers[2],
    playlist: mockPlaylists[1],
    timestamp: '8 hours ago',
  },
  {
    id: 'feed-3',
    type: 'new-album',
    user: mockUsers[1],
    album: mockAlbums[1],
    timestamp: '1 day ago',
  },
  {
    id: 'feed-4',
    type: 'new-playlist',
    user: mockUsers[3],
    playlist: mockPlaylists[2],
    timestamp: '2 days ago',
  },
    {
    id: 'feed-5',
    type: 'new-album',
    user: mockUsers[3],
    album: mockAlbums[3],
    timestamp: '3 days ago',
  },
];


export const mockRecentlyPlayed: (Album | Playlist)[] = [
    mockAlbums[0],
    mockPlaylists[0],
    mockAlbums[2],
    mockPlaylists[1],
    mockAlbums[3],
    mockPlaylists[2],
];


export const mockMadeForYou: Playlist[] = mockPlaylists;


export const mockStories: Story[] = [
  {
    id: 'story-2',
    user: mockUsers[1],
    createdAt: '2h ago',
    pages: [
      { id: 'page-2-1', image: getImage('story2-1'), duration: 10 },
      { id: 'page-2-2', image: getImage('story2-2'), duration: 8 },
    ],
  },
  {
    id: 'story-3',
    user: mockUsers[2],
    createdAt: '5h ago',
    pages: [
      { id: 'page-3-1', image: getImage('story3-1'), duration: 12 },
    ],
  },
    {
    id: 'story-4',
    user: mockUsers[3],
    createdAt: '8h ago',
    pages: [
      { id: 'page-4-1', image: getImage('story4-1'), duration: 10 },
      { id: 'page-4-2', image: getImage('story4-2'), duration: 10 },
      { id: 'page-4-3', image: getImage('story4-3'), duration: 10 },
    ],
  },
];

export let mockPosts: Post[] = [
    {
    id: 'post-intro',
    author: mockUsers[4],
    content: 'This is a potentially harmful post with bullying language. I hate this product, it is the worst thing ever made.',
    background: 'bg-gradient-to-br from-purple-400 to-pink-600',
    reactions: [
        { user: mockUsers[0], type: 'like' },
        { user: mockUsers[1], type: 'like' },
        { user: mockUsers[2], type: 'angry' },
    ],
    comments: [],
    shares: 4,
    createdAt: '1h ago',
    postType: 'standard',
  },
  {
    id: 'post-locked-1',
    author: mockUsers[0],
    content: 'Here is my secret recipe for the best pizza dough. It took me years to perfect! Only for my true supporters.',
    images: [getImage('story3-1')],
    unlockPrice: 50,
    reactions: [],
    comments: [],
    shares: 2,
    createdAt: '1h ago',
    postType: 'standard',
  },
  {
    id: 'post-1',
    author: mockUsers[1],
    content: 'Just shipped a new feature for our app! It feels great to see hard work pay off. #coding #developerlife',
    reactions: [
        { user: mockUsers[0], type: 'like' },
        { user: mockUsers[2], type: 'like' },
        { user: mockUsers[3], type: 'like' },
        { user: mockUsers[4], type: 'like' },
    ],
    comments: [
        { id: 'comment-1', author: mockUsers[0], content: 'Congrats Jane! That\'s awesome news.', createdAt: '1h ago' },
        { id: 'comment-2', author: mockUsers[2], content: 'Woot woot! Way to go!', createdAt: '45m ago' },
    ],
    shares: 8,
    createdAt: '2h ago',
    isPinned: true,
    postType: 'standard',
    poll: {
      question: 'Which VS Code theme is the best?',
      options: [
        { text: 'Dark+ (default)', votes: 78 },
        { text: 'One Dark Pro', votes: 123 },
        { text: 'Synthwave \'84', votes: 95 },
        { text: 'Other (comment below)', votes: 31 },
      ],
      totalVotes: 327
    }
  },
  {
    id: 'post-2',
    author: mockUsers[0],
    coAuthors: [mockUsers[3]],
    content: 'Chasing sunsets in Santorini. This place is magical! ✨',
    images: [getImage('post1'), getImage('post4'), getImage('post5'), getImage('story2-1'), getImage('story2-2')],
    reactions: [
        { user: mockUsers[1], type: 'like' },
        { user: mockUsers[2], type: 'like' },
        { user: mockUsers[4], type: 'like' },
    ],
    comments: [
        { id: 'comment-3', author: mockUsers[1], content: 'Stunning shots, Alex!', createdAt: '1d ago' },
    ],
    shares: 23,
    createdAt: '1d ago',
    isPinned: true,
    postType: 'standard',
  },
   {
    id: 'post-link',
    author: mockUsers[1],
    content: 'Check out this article on the new Next.js features. Some really interesting updates for developers!',
    linkPreview: {
      url: 'https://nextjs.org',
      title: 'Next.js by Vercel - The React Framework for Production',
      description: 'Production grade React applications that scale. The world’s leading companies use Next.js by Vercel to build static and dynamic websites and web applications.',
      image: getImage('link-nextjs'),
    },
    reactions: [
        { user: mockUsers[3], type: 'like' },
        { user: mockUsers[4], type: 'like' },
    ],
    comments: [],
    shares: 9,
    createdAt: '2d ago',
    postType: 'standard',
  },
  {
    id: 'post-3',
    author: mockUsers[2],
    content: 'Perfected my sourdough recipe this weekend. The crust, the crumb... *chef\'s kiss* 🤌',
    images: [getImage('post2')],
    reactions: [
        { user: mockUsers[0], type: 'like' },
        { user: mockUsers[1], type: 'like' },
        { user: mockUsers[3], type: 'like' },
    ],
    comments: [],
    shares: 15,
    createdAt: '3d ago',
    postType: 'standard',
  },
    {
    id: 'post-4',
    author: mockUsers[3],
    content: 'Found some amazing brutalist architecture on my walk today. So much inspiration.',
    images: [getImage('post3')],
    reactions: [
        { user: mockUsers[0], type: 'like' },
        { user: mockUsers[2], type: 'like' },
    ],
    comments: [],
    shares: 11,
    createdAt: '4d ago',
    postType: 'standard',
  },
    {
    id: 'post-5',
    author: mockUsers[4],
    content: 'My first attempt at pottery! It\'s harder than it looks, but so rewarding.',
    video: 'https://storage.googleapis.com/static.a-studio.dev/videos/pottery.mp4',
    song: allMockSongs[5],
    reactions: [
        { user: mockUsers[1], type: 'like' },
        { user: mockUsers[3], type: 'like' },
    ],
    comments: [],
    shares: 20,
    createdAt: '5d ago',
    postType: 'standard',
  },
    {
    id: 'post-avatar-change',
    postType: 'profile_update',
    author: mockUsers[0],
    content: `${mockUsers[0].name} updated their profile picture.`,
    images: [mockUsers[0].avatar],
    reactions: [],
    comments: [],
    shares: 0,
    createdAt: 'Just now',
  },
  {
    id: 'post-cover-change',
    postType: 'cover_update',
    author: mockUsers[0],
    content: `${mockUsers[0].name} updated their cover photo.`,
    images: [mockUsers[0].coverPhoto],
    reactions: [],
    comments: [],
    shares: 0,
    createdAt: 'Just now',
  }
];

const now = new Date();
const yesterday = new Date(now);
yesterday.setDate(yesterday.getDate() - 1);
const twoDaysAgo = new Date(now);
twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

const currentUser = mockUsers[0];

const messagesUser2: Message[] = [
    { id: 'msg-1-1', sender: mockUsers[1], content: 'Hey Alex! Loved your photos from Santorini.', timestamp: new Date(new Date(yesterday).setHours(10, 0)), status: 'read', reactions: [{userId: 'user-1', emoji: '❤️'}] },
    { id: 'msg-1-2', sender: currentUser, content: 'Thanks, Jane! It was an amazing trip.', timestamp: new Date(new Date(yesterday).setHours(10, 1)), status: 'read', reactions: [] },
    { id: 'msg-1-3', sender: mockUsers[1], content: 'We should catch up soon!', timestamp: new Date(new Date(yesterday).setHours(10, 1)), status: 'read', reactions: [] },
    { id: 'msg-1-4', sender: mockUsers[1], content: 'I was thinking we could grab coffee sometime next week?', timestamp: new Date(new Date(yesterday).setHours(10, 2)), status: 'delivered', reactions: [] },
    { id: 'msg-1-5', sender: currentUser, content: '', voiceMemo: { src: mockAudioSrc, duration: 8 }, timestamp: new Date(new Date(yesterday).setHours(10, 3)), status: 'read', reactions: [] },
];

const messagesUser3: Message[] = [
    { id: 'msg-2-1', sender: currentUser, content: 'Hey Chris, your sourdough looks incredible!', timestamp: new Date(new Date(twoDaysAgo).setHours(14, 30)), status: 'read', reactions: [] },
    { id: 'msg-2-2', sender: mockUsers[2], content: 'Thanks! Happy to share the recipe if you want.', timestamp: new Date(new Date(twoDaysAgo).setHours(15, 0)), status: 'read', reactions: [] },
];

const messagesUser4: Message[] = [
    { id: 'msg-3-1', sender: mockUsers[3], content: 'Long time no see!', timestamp: new Date(new Date(twoDaysAgo).setHours(9, 0)), status: 'read', reactions: [] },
];

const groupMessages: Message[] = [
  { id: 'group-msg-1', sender: mockUsers[1], content: 'Hey everyone! Project meeting tomorrow at 10am?', timestamp: new Date(new Date(now).setHours(9, 30)), status: 'read', reactions: [] },
  { id: 'group-msg-2', sender: mockUsers[2], content: 'Sounds good to me!', timestamp: new Date(new Date(now).setHours(9, 32)), status: 'read', reactions: [{ userId: 'user-1', emoji: '👍' }] },
  { id: 'group-msg-3', sender: currentUser, content: 'I can make it. See you all then.', timestamp: new Date(new Date(now).setHours(9, 35)), status: 'delivered', reactions: [] },
];


export let mockConversations: Conversation[] = [
    { id: 'convo-group-1', type: 'group', name: 'Project Team', adminIds: ['user-1', 'user-2'], avatar: getImage('album-art-3'), participants: [currentUser, mockUsers[1], mockUsers[2]], messages: groupMessages, unreadCount: 0, isPinned: false, isMuted: false, theme: allMockThemes.find(t => t.name === 'default'), nicknames: { 'user-2': 'Frontend Lead'} },
    { id: 'convo-1', type: 'direct', participants: [currentUser, mockUsers[1]], messages: messagesUser2, unreadCount: 1, isPinned: true, isMuted: false, theme: allMockThemes.find(t => t.name === 'default') },
    { id: 'convo-2', type: 'direct', participants: [currentUser, mockUsers[2]], messages: messagesUser3, unreadCount: 0, isPinned: false, isMuted: true },
    { id: 'convo-3', type: 'direct', participants: [currentUser, mockUsers[3]], messages: messagesUser4, unreadCount: 0, isPinned: false, isMuted: false, theme: allMockThemes.find(t => t.name === 'royal') },
    { id: 'convo-4', type: 'direct', participants: [currentUser, mockUsers[4]], messages: [], unreadCount: 0, isPinned: false, isMuted: false },
];

// --- My Library Mock Data ---
// This simulates data that would be stored per user in a real database.
// We are simulating for the current user, Alex Doe (user-1).

export const mockSavedPlaylists: string[] = ['playlist-1', 'playlist-3'];
export const mockSavedAlbums: string[] = ['album-2', 'album-4'];
export const mockDownloadedSongIds: string[] = [allMockSongs[5].id, allMockSongs[10].id, allMockSongs[15].id];


// --- Friends Page Mock Data ---
// For the current user (user-1, Alex Doe)

// People Alex may know (not following, not followers)
export const mockSuggestions: User[] = [mockUsers[4]]; // Leo Garcia

// People who follow Alex
export const mockFollowers: User[] = [mockUsers[2]]; // Chris Lee

// People Alex is friends with (mutuals)
export let mockFriends: User[] = [mockUsers[1], mockUsers[3]]; // Jane Smith, Mia Wong


// --- Creator Analytics Mock Data ---

function generateAnalyticsData(days: number): CreatorAnalyticsData[] {
  const data: CreatorAnalyticsData[] = [];
  const today = new Date();
  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    
    // Simulate some trend and randomness
    const trend = Math.cos(i / 10) * 50 + (days - i);
    
    data.push({
      date: date.toISOString().split('T')[0],
      views: Math.floor(trend * (Math.random() * 500 + 800)),
      threeSecondViews: Math.floor(trend * (Math.random() * 300 + 400)),
      interactions: Math.floor(trend * (Math.random() * 50 + 20)),
      followerChange: Math.floor((Math.random() - 0.4) * trend / 20),
    });
  }
  return data.reverse();
}

export const mockCreatorAnalytics: CreatorAnalyticsData[] = generateAnalyticsData(56);

export const mockTrendingItems: TrendingItem[] = [
    { id: 'trend-1', type: 'sound', title: 'Galactic Tides - Track 3', postsCount: 183000, url: `/sounds/${mockAlbums[0].songs[2].id}` },
    { id: 'trend-2', type: 'hashtag', title: '#SummerVibes', postsCount: 2500000, url: '/search?q=SummerVibes' },
    { id: 'trend-3', type: 'sound', title: 'Electric Petals - Track 1', postsCount: 98000, url: `/sounds/${mockAlbums[1].songs[0].id}` },
    { id: 'trend-4', type: 'hashtag', title: '#DIYProjects', postsCount: 1200000, url: '/search?q=DIYProjects' },
];
    
// --- New Dashboard Mock Data ---

export const mockAudienceData = {
  locations: [
    { name: 'USA', value: 45 },
    { name: 'Brazil', value: 20 },
    { name: 'India', value: 15 },
    { name: 'UK', value: 10 },
    { name: 'Other', value: 10 },
  ],
  ageGender: [
    { name: '18-24', male: 30, female: 40, other: 5 },
    { name: '25-34', male: 50, female: 60, other: 8 },
    { name: '35-44', male: 25, female: 30, other: 3 },
    { name: '45+', male: 10, female: 15, other: 1 },
  ],
};

export const mockTrafficSourceData = [
  { name: 'For You Feed', value: 55 },
  { name: 'Following Feed', value: 25 },
  { name: 'Profile', value: 10 },
  { name: 'Search', value: 5 },
  { name: 'Other', value: 5 },
];

export const mockHeatmapData = [
    { time: '12AM', activity: [10, 12, 15, 13, 18, 25, 30] },
    { time: '3AM', activity: [5, 6, 8, 7, 9, 15, 20] },
    { time: '6AM', activity: [20, 25, 30, 35, 40, 50, 55] },
    { time: '9AM', activity: [60, 65, 70, 75, 80, 85, 80] },
    { time: '12PM', activity: [85, 88, 90, 85, 82, 80, 75] },
    { time: '3PM', activity: [70, 72, 75, 78, 80, 75, 70] },
    { time: '6PM', activity: [90, 95, 100, 98, 95, 92, 90] },
    { time: '9PM', activity: [50, 55, 60, 65, 70, 65, 60] },
];

export const mockBadges: Badge[] = [
    { id: 'b1', title: 'Creator I', description: 'Reach 1,000 followers', icon: Users2, progress: 100 },
    { id: 'b2', title: 'Creator II', description: 'Reach 10,000 followers', icon: Crown, progress: 18 },
    { id: 'b3', title: 'Creator III', description: 'Reach 100,000 followers', icon: Star, progress: 1.8 },
    { id: 'b4', title: 'Collaborator', description: 'Collaborate with 5 creators', icon: Users, progress: 40 },
    { id: 'b5', title: 'Trendsetter', description: 'Start a trend with an original sound', icon: Zap, progress: 0 },
    { id: 'b6', title: 'Engager', description: 'Receive 1,000 comments', icon: MessageCircle, progress: 78 },
    { id: 'b7', title: 'Power Poster', description: 'Post content every day for 30 days', icon: Calendar, progress: 25 },
    { id: 'b8', title: 'Reel Rookie', description: 'Post 10 reels', icon: VideoIcon, progress: 100 },
    { id: 'b9', 'title': 'Reel Pro', 'description': 'Get 1,000,000 total reel views', 'icon': Video, 'progress': 55},
    { id: 'b10', title: 'Loyal', description: 'Maintain a daily login streak for 7 days', icon: Heart, progress: 100 },
];

export const mockEarnings: Earning[] = [
    { id: 'earn-1', type: 'gift', from: mockUsers[1], amount: 200, currency: 'gold', timestamp: new Date(new Date().setDate(new Date().getDate() - 1)) },
    { id: 'earn-2', type: 'subscription', from: mockUsers[2], amount: 8, currency: 'diamond', timestamp: new Date(new Date().setDate(new Date().getDate() - 2)) },
    { id: 'earn-3', type: 'unlock', from: mockUsers[3], post: mockPosts[1], amount: 40, currency: 'gold', timestamp: new Date(new Date().setDate(new Date().getDate() - 3)) },
    { id: 'earn-4', type: 'gift', from: mockUsers[4], amount: 50, currency: 'gold', timestamp: new Date(new Date().setDate(new Date().getDate() - 4)) },
];


export const mockGoldGifts: Gift[] = [
    { id: 'g1', name: 'Rose', icon: '🌹', price: 2, currency: 'gold' },
    { id: 'g2', name: 'Heart', icon: '❤️', price: 5, currency: 'gold' },
    { id: 'g3', name: 'Lollipop', icon: '🍭', price: 5, currency: 'gold' },
    { id: 'g4', name: 'Popcorn', icon: '🍿', price: 8, currency: 'gold' },
    { id: 'g5', name: 'Cookie', icon: '🍪', price: 8, currency: 'gold' },
    { id: 'g6', name: 'Star', icon: '⭐', price: 10, currency: 'gold' },
    { id: 'g7', name: 'Thumbs Up', icon: '👍', price: 10, currency: 'gold' },
    { id: 'g8', name: 'Donut', icon: '🍩', price: 12, currency: 'gold' },
    { id: 'g9', name: 'Ice Cream', icon: '🍦', price: 15, currency: 'gold' },
    { id: 'g10', name: 'Pizza', icon: '🍕', price: 20, currency: 'gold' },
    { id: 'g11', name: 'Bouquet', icon: '💐', price: 25, currency: 'gold' },
    { id: 'g12', name: 'Cake', icon: '🎂', price: 30, currency: 'gold' },
    { id: 'g13', name: 'Boba Tea', icon: '🧋', price: 30, currency: 'gold' },
    { id: 'g14', name: 'Teddy Bear', icon: '🧸', price: 35, currency: 'gold' },
    { id: 'g15', name: 'Confetti', icon: '🎉', price: 40, currency: 'gold' },
    { id: 'g16', name: 'Sparkles', icon: '✨', price: 45, currency: 'gold' },
    { id: 'g17', name: 'Balloon', icon: '🎈', price: 45, currency: 'gold' },
    { id: 'g18', name: 'Soccer Ball', icon: '⚽', price: 50, currency: 'gold' },
    { id: 'g19', name: 'Basketball', icon: '🏀', price: 50, currency: 'gold' },
    { id: 'g20', name: 'Game Controller', icon: '🎮', price: 55, currency: 'gold' },
    { id: 'g21', name: 'Microphone', icon: '🎤', price: 60, currency: 'gold' },
    { id: 'g22', name: 'Headphones', icon: '🎧', price: 65, currency: 'gold' },
    { id: 'g23', name: 'Guitar', icon: '🎸', price: 70, currency: 'gold' },
    { id: 'g24', name: 'Saxophone', icon: '🎷', price: 75, currency: 'gold' },
    { id: 'g25', name: 'Piano', icon: '🎹', price: 80, currency: 'gold' },
    { id: 'g26', name: 'Violin', icon: '🎻', price: 85, currency: 'gold' },
    { id: 'g27', name: 'Telescope', icon: '🔭', price: 90, currency: 'gold' },
    { id: 'g28', name: 'Microscope', icon: '🔬', price: 95, currency: 'gold' },
    { id: 'g29', name: 'Money Bag', icon: '💰', price: 100, currency: 'gold' },
    { id: 'g30', name: 'Money Wings', icon: '💸', price: 100, currency: 'gold' },
    { id: 'g31', name: 'Bomb', icon: '💣', price: 105, currency: 'gold' },
    { id: 'g32', name: 'Fire', icon: '🔥', price: 105, currency: 'gold' },
    { id: 'g33', name: 'Trophy', icon: '🏆', price: 110, currency: 'gold' },
    { id: 'g34', name: 'Medal', icon: '🏅', price: 110, currency: 'gold' },
    { id: 'g35', name: 'Dumbbell', icon: '🏋️', price: 115, currency: 'gold' },
    { id: 'g36', name: 'Boxing Glove', icon: '🥊', price: 115, currency: 'gold' },
    { id: 'g37', name: 'Magic Wand', icon: '🪄', price: 120, currency: 'gold' },
    { id: 'g38', name: 'Top Hat', icon: '🎩', price: 120, currency: 'gold' },
    { id: 'g39', name: 'Lipstick', icon: '💄', price: 125, currency: 'gold' },
    { id: 'g40', name: 'Ring', icon: '💍', price: 130, currency: 'gold' },
    { id: 'g41', name: 'Gem Stone', icon: '💎', price: 135, currency: 'gold' },
    { id: 'g42', name: 'Crown', icon: '👑', price: 140, currency: 'gold' },
    { id: 'g43', 'name': 'Perfume', 'icon': 'Perfume', price: 145, currency: 'gold' },
    { id: 'g44', name: 'Handbag', icon: '👜', price: 150, currency: 'gold' },
    { id: 'g45', name: 'High Heel', icon: '👠', price: 155, currency: 'gold' },
    { id: 'g46', name: 'Motorcycle', icon: '🏍️', price: 160, currency: 'gold' },
    { id: 'g47', name: 'Race Car', icon: '🏎️', price: 165, currency: 'gold' },
    { id: 'g48', name: 'Helicopter', icon: '🚁', price: 170, currency: 'gold' },
    { id: 'g49', name: 'Rocket', icon: '🚀', price: 175, currency: 'gold' },
    { id: 'g50', name: 'UFO', icon: '🛸', price: 180, currency: 'gold' },
    { id: 'g51', name: 'Comet', icon: '☄️', price: 185, currency: 'gold' },
    { id: 'g52', name: 'Volcano', icon: '🌋', price: 190, currency: 'gold' },
    { id: 'g53', name: 'Ferris Wheel', icon: '🎡', price: 195, currency: 'gold' },
    { id: 'g54', name: 'Roller Coaster', icon: '🎢', price: 200, currency: 'gold' },
    { id: 'g55', name: 'Carousel Horse', icon: '🎠', price: 205, currency: 'gold' },
    { id: 'g56', name: 'Palm Tree', icon: '🌴', price: 210, currency: 'gold' },
    { id: 'g57', name: 'Cactus', icon: '🌵', price: 215, currency: 'gold' },
    { id: 'g58', name: 'Christmas Tree', icon: '🎄', price: 220, currency: 'gold' },
    { id: 'g59', name: 'Gift Box', icon: '🎁', price: 225, currency: 'gold' },
    { id: 'g60', name: 'Camera', icon: '📷', price: 230, currency: 'gold' },
    { id: 'g61', name: 'Film Projector', icon: '📽️', price: 235, currency: 'gold' },
    { id: 'g62', name: 'Clapper Board', icon: '🎬', price: 240, currency: 'gold' },
    { id: 'g63', name: 'Artist Palette', icon: '🎨', price: 245, currency: 'gold' },
    { id: 'g64', name: 'Scroll', icon: '📜', price: 250, currency: 'gold' },
    { id: 'g65', name: 'Laptop', icon: '💻', price: 200, currency: 'gold' },
    { id: 'g66', name: 'Angel', icon: '😇', price: 150, currency: 'gold' },
    { id: 'g67', name: 'Firework', icon: '🎆', price: 120, currency: 'gold' },
    { id: 'g68', name: 'Megaphone', icon: '📣', price: 80, currency: 'gold' },
    { id: 'g69', name: 'Champagne', icon: '🍾', price: 90, currency: 'gold' },
    { id: 'g70', name: 'Clover', icon: '🍀', price: 20, currency: 'gold' },
    { id: 'g71', name: 'Kiss', icon: '😘', price: 15, currency: 'gold' },
    { id: 'g72', name: 'Ghost', icon: '👻', price: 30, currency: 'gold' },
    { id: 'g73', name: 'Robot', icon: '🤖', price: 60, currency: 'gold' },
    { id: 'g74', name: 'Alien', icon: '👽', price: 65, currency: 'gold' },
    { id: 'g75', name: 'Wizard', icon: '🧙', price: 130, currency: 'gold' },
    { id: 'g76', name: 'Vampire', icon: '🧛', price: 135, currency: 'gold' },
    { id: 'g77', name: 'Fairy', icon: '🧚', price: 140, currency: 'gold' },
    { id: 'g78', name: 'Genie', icon: '🧞', price: 145, currency: 'gold' },
    { id: 'g79', name: 'Mermaid', icon: '🧜', price: 150, currency: 'gold' },
    { id: 'g80', name: 'Dragon', icon: '🐉', price: 200, currency: 'gold' },
    { id: 'g81', name: 'Whale', icon: '🐳', price: 180, currency: 'gold' },
    { id: 'g82', name: 'Dolphin', icon: '🐬', price: 170, currency: 'gold' },
    { id: 'g83', name: 'Octopus', icon: '🐙', price: 160, currency: 'gold' },
    { id: 'g84', name: 'Eagle', icon: '🦅', price: 190, currency: 'gold' },
    { id: 'g85', name: 'Lion', icon: '🦁', price: 185, currency: 'gold' },
    { id: 'g86', name: 'Tiger', icon: '🐯', price: 180, currency: 'gold' },
    { id: 'g87', name: 'Unicorn', icon: '🦄', price: 220, currency: 'gold' },
    { id: 'g88', name: 'Rainbow', icon: '🌈', price: 210, currency: 'gold' },
    { id: 'g89', name: 'Shooting Star', icon: '🌠', price: 200, currency: 'gold' },
    { id: 'g90', name: 'Key', icon: '🔑', price: 100, currency: 'gold' },
    { id: 'g91', name: 'Lock', icon: '🔒', price: 100, currency: 'gold' },
    { id: 'g92', name: 'Shield', icon: '🛡️', price: 110, currency: 'gold' },
    { id: 'g93', name: 'Sword', icon: '⚔️', price: 115, currency: 'gold' },
    { id: 'g94', name: 'Bow & Arrow', icon: '🏹', price: 115, currency: 'gold' },
    { id: 'g95', name: 'World Map', icon: '🗺️', price: 240, currency: 'gold' },
    { id: 'g96', name: 'Globe', icon: '🌍', price: 245, currency: 'gold' },
    { id: 'g97', name: 'Diploma', icon: '📜', price: 250, currency: 'gold' },
    { id: 'g98', name: 'Lightbulb', icon: '💡', price: 40, currency: 'gold' },
    { id: 'g99', name: 'Telescope', icon: '🔭', price: 100, currency: 'gold' },
    { id: 'g100', name: 'Treasure Chest', icon: '📦', price: 250, currency: 'gold' },
];

export const mockDiamondGifts: Gift[] = [
    { id: 'd1', name: 'Unicorn', icon: '🦄', price: 2, currency: 'diamond' },
    { id: 'd2', name: 'Yacht', icon: '🛥️', price: 5, currency: 'diamond' },
    { id: 'd3', name: 'Private Jet', icon: '✈️', price: 10, currency: 'diamond' },
    { id: 'd4', name: 'Diamond Ring', icon: '💍', price: 15, currency: 'diamond' },
    { id: 'd5', name: 'Castle', icon: '🏰', price: 25, currency: 'diamond' },
    { id: 'd6', name: 'Island', icon: '🏝️', price: 35, currency: 'diamond' },
    { id: 'd7', name: 'Planet', icon: '🪐', price: 45, currency: 'diamond' },
    { id: 'd8', name: 'Galaxy', icon: '🌌', price: 50, currency: 'diamond' },
    { id: 'd9', name: 'Meteor', icon: '☄️', price: 8, currency: 'diamond' },
    { id: 'd10', name: 'Black Hole', icon: '⚫', price: 12, currency: 'diamond' },
    { id: 'd11', name: 'Nebula', icon: '✨', price: 18, currency: 'diamond' },
    { id: 'd12', name: 'Supernova', icon: '💥', price: 22, currency: 'diamond' },
    { id: 'd13', name: 'Spaceship', icon: '🚀', price: 28, currency: 'diamond' },
    { id: 'd14', name: 'Golden Key', icon: '🔑', price: 30, currency: 'diamond' },
    { id: 'd15', name: 'Dragon Egg', icon: '🥚', price: 32, currency: 'diamond' },
    { id: 'd16', name: 'Phoenix', icon: '🔥', price: 38, currency: 'diamond' },
    { id: 'd17', name: 'World Trophy', icon: '🏆', price: 40, currency: 'diamond' },
    { id: 'd18', name: 'Interdimensional Portal', icon: '🌀', price: 48, currency: 'diamond' },
    { id: 'd19', name: 'Heart of the Ocean', icon: '💙', price: 42, currency: 'diamond' },
    { id: 'd20', name: 'Excalibur', icon: '⚔️', price: 36, currency: 'diamond' },
    { id: 'd21', name: 'Fountain of Youth', icon: '⛲', price: 44, currency: 'diamond' },
    { id: 'd22', name: 'Philosopher\'s Stone', icon: '🪨', price: 46, currency: 'diamond' },
    { id: 'd23', name: 'Pocket Watch', icon: '🕰️', price: 20, currency: 'diamond' },
    { id: 'd24', name: 'Vintage Car', icon: '🚗', price: 24, currency: 'diamond' },
    { id: 'd25', name: 'Mansion', icon: '🏡', price: 33, currency: 'diamond' },
    { id: 'd26', name: 'Skyscraper', icon: '🏙️', price: 37, currency: 'diamond' },
    { id: 'd27', name: 'Pyramids', icon: '🔺', price: 41, currency: 'diamond' },
    { id: 'd28', name: 'Great Wall', icon: '🧱', price: 43, currency: 'diamond' },
    { id: 'd29', name: 'Eiffel Tower', icon: '🗼', price: 39, currency: 'diamond' },
    { id: 'd30', name: 'Statue of Liberty', icon: '🗽', price: 34, currency: 'diamond' },
    { id: 'd31', name: 'Symphony', icon: '🎶', price: 16, currency: 'diamond' },
    { id: 'd32', name: 'Opera', icon: '🎭', price: 19, currency: 'diamond' },
    { id: 'd33', name: 'Ballet', icon: '🩰', price: 21, currency: 'diamond' },
    { id: 'd34', name: 'Film Reel', icon: '🎞️', price: 23, currency: 'diamond' },
    { id: 'd35', name: 'Golden Apple', icon: '🍎', price: 26, currency: 'diamond' },
    { id: 'd36', name: 'Enchanted Book', icon: '📖', price: 29, currency: 'diamond' },
    { id: 'd37', name: 'Crystal Ball', icon: '🔮', price: 31, currency: 'diamond' },
    { id: 'd38', name: 'Pegasus', icon: '🎠', price: 47, currency: 'diamond' },
    { id: 'd39', name: 'Griffin', icon: '🦁', price: 49, currency: 'diamond' },
    { id: 'd40', name: 'Lighthouse', icon: '🚨', price: 14, currency: 'diamond' },
    { id: 'd41', name: 'Hot Air Balloon', icon: '🎈', price: 17, currency: 'diamond' },
    { id: 'd42', name: 'Submarine', icon: '🚤', price: 27, currency: 'diamond' },
    { id: 'd43', name: 'Space Shuttle', icon: '🚀', price: 39, currency: 'diamond' },
    { id: 'd44', name: 'Satellite', icon: '🛰️', price: 41, currency: 'diamond' },
    { id: 'd45', name: 'Robot Butler', icon: '🤖', price: 35, currency: 'diamond' },
    { id: 'd46', name: 'Jetpack', icon: '💨', price: 30, currency: 'diamond' },
    { id: 'd47', name: 'Time Machine', icon: '🕰️', price: 50, currency: 'diamond' },
    { id: 'd48', name: 'Love Potion', icon: '💖', price: 10, currency: 'diamond' },
    { id: 'd49', name: 'Lucky Charm', icon: '🍀', price: 5, currency: 'diamond' },
    { id: 'd50', name: 'Diamond Heart', icon: '💎', price: 50, currency: 'diamond' },
];

// --- Mock Notifications ---
export let mockNotifications: AppNotification[] = [
  {
    id: 'notif-1',
    type: 'like',
    user: mockUsers[1],
    post: mockPosts[1],
    timestamp: new Date(now.setHours(now.getHours() - 1)),
    read: false,
  },
  {
    id: 'notif-2',
    type: 'follow',
    user: mockUsers[2],
    timestamp: new Date(now.setHours(now.getHours() - 3)),
    read: false,
  },
  {
    id: 'notif-3',
    type: 'comment',
    user: mockUsers[3],
    post: mockPosts[1],
    comment: 'This is amazing! 🔥',
    timestamp: new Date(now.setHours(now.getHours() - 5)),
    read: true,
  },
    {
    id: 'notif-4',
    type: 'new_release',
    artist: mockUsers[0],
    album: mockAlbums[0],
    timestamp: new Date(yesterday.setDate(yesterday.getDate() - 1)),
    read: true,
  },
  {
    id: 'notif-5',
    type: 'mention',
    user: mockUsers[4],
    post: mockPosts[0],
    timestamp: new Date(twoDaysAgo.setDate(twoDaysAgo.getDate() - 2)),
    read: true,
  },
];

export let mockSupportTickets: SupportTicket[] = [
    {
        id: 'ticket-1',
        user: mockUsers[2],
        subject: 'Problem with my payout',
        message: 'Hello, I tried to cash out my earnings last week but it was rejected. Can you please help me understand why? My account details should be correct.',
        timestamp: new Date(new Date().setDate(new Date().getDate() - 3)),
        status: 'open',
    },
    {
        id: 'ticket-2',
        user: mockUsers[4],
        subject: 'Question about verification',
        message: 'How do I get the verified badge on my profile? I can\'t find the option.',
        timestamp: new Date(new Date().setDate(new Date().getDate() - 1)),
        status: 'open',
    },
];


// --- Dashboard/page.tsx specific imports ---
export const guideArticles: GuideArticleContent[] = [
    {id: 'g1', icon: ReceiptText, title: 'How to Write Engaging Captions', content: '...'},
    {id: 'g2', icon: Video, title: '5 Tips for Better Lighting', content: '...'},
    {id: 'g3', icon: Users, title: 'Understanding Your Audience', content: '...'},
];


export const isSuperAdmin = (user: User): boolean => {
  if (!mockUsers || mockUsers.length === 0) return false;
  const superAdmin = mockUsers.reduce((earliest, current) => 
    current.createdAt < earliest.createdAt ? current : earliest
  );
  return user.id === superAdmin.id;
};

export const isUserVerified = (user: User): boolean => {
  return isSuperAdmin(user) || !!user.adminRole || !!user.isVerified;
};

  