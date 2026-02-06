
'use server';

import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, Timestamp, getDocs, orderBy } from 'firebase/firestore';
import type { StoryPage, User, Story as StoryType } from '@/lib/data';
import { getFollowing, getUser } from './userService';
import { uploadFile } from './storageService';

function dataURLtoFile(dataurl: string, filename: string): File {
    const arr = dataurl.split(',');
    if (arr.length < 2) {
        throw new Error('Invalid data URL');
    }
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) {
        throw new Error('Invalid data URL: mime type not found');
    }
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
}

export async function createStory(userId: string, pages: { dataUrl: string; duration: number }[]) {
    if (!db) throw new Error("Firestore not initialized.");

    const user = await getUser(userId);
    if (!user) throw new Error("User not found.");

    const uploadedPages: StoryPage[] = [];
    for (const page of pages) {
        const file = dataURLtoFile(page.dataUrl, `story-${Date.now()}`);
        const mediaUrl = await uploadFile(file);
        uploadedPages.push({
            id: `page-${Date.now()}-${Math.random()}`,
            image: { id: `img-${Date.now()}`, imageUrl: mediaUrl, description: 'story page', imageHint: 'story' },
            duration: page.duration,
        });
    }
    
    const storiesRef = collection(db, 'stories');
    await addDoc(storiesRef, {
        userId,
        user: {
            id: user.id,
            name: user.name,
            username: user.username,
            avatar: user.avatar
        },
        pages: uploadedPages,
        createdAt: Timestamp.now(),
        expiresAt: Timestamp.fromMillis(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
    });
}

export type StoriesData = {
    userId: string;
    user: { name: string; username: string; avatar: { imageUrl: string, imageHint: string } };
    stories: { id: string; createdAt: Timestamp; pages: StoryPage[] }[];
}

export async function getAllStoriesForUsers(userIds: string[]): Promise<StoriesData[]> {
    if (!db || userIds.length === 0) return [];
    
    const usersMap = new Map<string, User>();
    const userChunks: string[][] = [];
    for (let i = 0; i < userIds.length; i += 30) {
        userChunks.push(userIds.slice(i, i + 30));
    }
    for (const chunk of userChunks) {
        if(chunk.length === 0) continue;
        const usersQuery = query(collection(db, 'users'), where('__name__', 'in', chunk));
        const userSnap = await getDocs(usersQuery);
        userSnap.forEach(doc => usersMap.set(doc.id, { id: doc.id, ...doc.data()} as User));
    }

    const storiesRef = collection(db, 'stories');
    const twentyFourHoursAgo = Timestamp.fromMillis(Date.now() - 24 * 60 * 60 * 1000);
    
    const userStoriesMap = new Map<string, StoriesData>();
    // Initialize map
    usersMap.forEach(u => {
        userStoriesMap.set(u.id, {
            userId: u.id,
            user: { name: u.name, username: u.username, avatar: u.avatar },
            stories: []
        });
    });

    const storyChunks: string[][] = [];
    for (let i = 0; i < userIds.length; i += 30) {
        storyChunks.push(userIds.slice(i, i + 30));
    }

    for (const chunk of storyChunks) {
        if (chunk.length === 0) continue;
        const q = query(
            storiesRef,
            where('userId', 'in', chunk),
            where('createdAt', '>=', twentyFourHoursAgo),
            orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);

        for (const storyDoc of snapshot.docs) {
            const storyData = storyDoc.data() as StoryType;
            const userData = userStoriesMap.get(storyData.userId);
            if (userData) {
                userData.stories.push({
                    id: storyDoc.id,
                    createdAt: storyData.createdAt,
                    pages: storyData.pages,
                });
            }
        }
    }
    
    return Array.from(userStoriesMap.values()).filter(u => u.stories.length > 0);
}
