
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore, Timestamp } from 'firebase-admin/firestore';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { User, ImagePlaceholder } from '@/lib/data';

// IMPORTANT: Replace with your service account key file path
const serviceAccount = require('../../serviceAccountKey.json');

initializeApp({
  credential: cert(serviceAccount)
});

const db = getFirestore();

const getImage = (id: string): ImagePlaceholder =>
  PlaceHolderImages.find((img) => img.id === id) ?? PlaceHolderImages[0];


const usersToSeed: Omit<User, 'id'>[] = [
    {
        name: 'Alex Doe',
        username: 'alexdoe',
        avatar: getImage('profile1'),
        coverPhoto: getImage('cover1'),
        bio: 'Just a guy who loves to code and explore new technologies. Follow for more tech content!',
        role: 'user',
        followers: 1200,
        following: 150,
        gold: 500,
        diamonds: 20,
        pronouns: "he/him",
        work: "Software Engineer at Google",
        education: "Studied Computer Science at Stanford",
        homeTown: "San Francisco, CA",
        website: "https://alexdoe.dev",
        createdAt: new Date('2023-01-15T09:00:00Z'),
        isVerified: true,
        lastVerified: new Date(new Date().setFullYear(new Date().getFullYear() + 100)), // Set 100 years in the future
        isOnline: true,
        highlights: [
            { id: 'h1', title: 'Travel', cover: getImage('post1'), pages: [{id: 'p1', image: getImage('post1'), duration: 10}] },
            { id: 'h2', title: 'Food', cover: getImage('post2'), pages: [{id: 'p2', image: getImage('post2'), duration: 10}] }
        ],
        subscriptions: ['user-4', 'user-5'],
        savedPostIds: ['post-3', 'post-4'],
        creatorBalance: { gold: 1250, diamonds: 85 },
    },
    {
        name: 'Jane Smith',
        username: 'janesmith',
        avatar: getImage('profile2'),
        coverPhoto: getImage('cover2'),
        bio: 'Tech enthusiast & developer. Building the future, one line of code at a time.',
        role: 'user',
        followers: 5800,
        following: 320,
        gold: 250,
        diamonds: 5,
        createdAt: new Date('2023-02-20T14:30:00Z'),
        adminRole: 'financial',
        isVerified: true, // Free verification for admins
    },
    {
        name: 'Chris Lee',
        username: 'chrislee',
        avatar: getImage('profile3'),
        coverPhoto: getImage('cover3'),
        bio: 'Food lover, chef, and blogger. Sharing my culinary journey with the world. 🍕',
        role: 'user',
        followers: 25000,
        following: 500,
        gold: 1500,
        diamonds: 150,
        createdAt: new Date('2023-03-10T18:00:00Z'),
        adminRole: 'moderator',
        isVerified: true, // Free verification for admins
    },
    {
        name: 'Mia Wong',
        username: 'miawong',
        avatar: getImage('profile4'),
        coverPhoto: getImage('cover4'),
        bio: 'Artist and creator. I paint, I draw, I create. Welcome to my colorful world! 🎨',
        role: 'artist',
        followers: 150000,
        following: 800,
        gold: 10000,
        diamonds: 500,
        createdAt: new Date('2023-04-05T11:00:00Z'),
        isVerified: true
    },
    {
        name: 'Leo Garcia',
        username: 'leogarcia',
        avatar: getImage('profile5'),
        coverPhoto: getImage('cover5'),
        bio: 'Musician and producer. Making sounds and sharing vibes. 🎶',
        role: 'artist',
        followers: 75000,
        following: 200,
        gold: 5000,
        diamonds: 250,
        createdAt: new Date('2023-05-01T20:00:00Z'),
        totalPlays: 1500000,
        totalDownloads: 5000,
    }
];

async function seedUsers() {
  const usersCollection = db.collection('users');
  console.log('Starting to seed users...');
  
  for (let i = 0; i < usersToSeed.length; i++) {
    const userData = usersToSeed[i];
    const userId = `user-${i + 1}`;
    const userRef = usersCollection.doc(userId);
    
    // Convert Date objects to Firestore Timestamps
    const dataWithTimestamp = {
        ...userData,
        createdAt: Timestamp.fromDate(userData.createdAt),
        lastVerified: userData.lastVerified ? Timestamp.fromDate(userData.lastVerified) : undefined,
    };

    await userRef.set(dataWithTimestamp);
    console.log(`Seeded user: ${userData.name} with ID: ${userId}`);
  }

  console.log('Finished seeding users.');
}

seedUsers().catch(console.error);
