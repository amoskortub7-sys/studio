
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
  followerIds?: string[];
  followingIds?: string[];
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
  // New fields
  dob?: Date;
  gender?: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  region?: string;
  interests?: string[];
};

// This will be empty now, as we fetch from Firestore
export const mockUsers: User[] = [];

export type Transaction = {
    id: string;
    userId: string;
    date: Date;
    package?: string; // For purchases
    currency?: 'gold' | 'diamond';
    amount?: number;
    price?: string;
    transactionCode?: string;
    status: 'Completed' | 'Pending' | 'Rejected';
    // For in-app transactions (gifts, tips, subs)
    type?: 'gift' | 'tip' | 'subscription' | 'unlock';
    fromUserId?: string;
    toUserId?: string;
    cost?: number; // Cost in gold or diamonds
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

export type PurchaseRequest = {
  id: string;
  user: User;
  transaction: Transaction;
  screenshot: string;
  timestamp: Date;
  status: 'pending' | 'approved' | 'rejected';
};

export type PayoutRequest = {
    id: string;
    user: User;
    amount: number;
    currency: 'USD' | 'LD';
    platformCurrency: 'gold' | 'diamond';
    provider: 'orange' | 'mtn';
    accountName: string;
    accountNumber: string;
    timestamp: Date;
    status: 'pending' | 'completed' | 'rejected' | 'processing' | 'cancelled';
};

export type MobileMoneyAccount = {
  name: string;
  number: string;
};

export type CurrencyPackage = {
  id: string;
  name: string;
  amount: number;
  prices: { currency: 'USD' | 'LD'; value: number; display: string }[];
  isVIP?: boolean;
  bonus?: string;
};

export type ConversionRates = {
    diamond: { USD: number, LD: number };
    gold: { USD: number, LD: number };
};



// --- Notification Types ---

type BaseNotification = {
  id: string;
  userId: string;
  timestamp: Date;
  read: boolean;
};

export type WelcomeNotification = BaseNotification & {
  type: 'welcome';
  title: string;
  body: string;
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
  | WelcomeNotification
  | LikeNotification
  | CommentNotification
  | FollowNotification
  | MentionNotification
  | NewReleaseNotification;
  
// --- End Notification Types ---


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

export const mockTransactions: Transaction[] = [];

export const mockArtists: User[] = []; // Will be populated from users collection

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

export const mockAlbums: Album[] = [];

export let allMockSongs: Song[] = [];

export const mockPlaylists: Playlist[] = [];

export const mockMusicFeed: MusicFeedItem[] = [];

export const mockRecentlyPlayed: (Album | Playlist)[] = [];

export const mockMadeForYou: Playlist[] = [];

export const mockStories: Story[] = [];

export let mockPosts: Post[] = [];

export let mockConversations: Conversation[] = [];

export const mockSavedPlaylists: string[] = ['playlist-1', 'playlist-3'];
export const mockSavedAlbums: string[] = ['album-2', 'album-4'];
export const mockDownloadedSongIds: string[] = [];

export const mockSuggestions: User[] = [];

export const mockFollowers: User[] = [];

export let mockFriends: User[] = [];

function generateAnalyticsData(days: number): CreatorAnalyticsData[] {
  const data: CreatorAnalyticsData[] = [];
  const today = new Date();
  for (let i = 0; i < days; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    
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

export const mockTrendingItems: TrendingItem[] = [];
    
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

export const mockEarnings: Earning[] = [];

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

export let mockNotifications: AppNotification[] = [];

export let mockSupportTickets: SupportTicket[] = [];

export const guideArticles: GuideArticleContent[] = [
    {id: 'g1', icon: ReceiptText, title: 'How to Write Engaging Captions', content: '...'},
    {id: 'g2', icon: Video, title: '5 Tips for Better Lighting', content: '...'},
    {id: 'g3', icon: Users, title: 'Understanding Your Audience', content: '...'},
];

export const isSuperAdmin = (user: User): boolean => {
    // The first user created is the super admin.
    // This is determined by the earliest `createdAt` timestamp.
    // In a real app, you might have a dedicated field or a more robust check.
    // For this simulation, we check if the user ID is 'user-1' as seeded.
    return user.id === 'user-1';
};

export const isUserVerified = (user: User): boolean => {
  return isSuperAdmin(user) || !!user.adminRole || !!user.isVerified;
};
