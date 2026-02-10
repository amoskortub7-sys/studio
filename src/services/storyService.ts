
'use server';

import { db, storage } from '@/lib/firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';
import type { Story, StoryPage } from '@/lib/data';

export type StoriesData = {
    userId: string;
    user: Story['user'];
    stories: Story[];
};

export async function getAllStoriesForUsers(userIds: string[]): Promise<StoriesData[]> {
  if (userIds.length === 0) return [];
  
  const storiesCollection = collection(db, 'stories');
  const q = query(storiesCollection, where('userId', 'in', userIds), where('expiresAt', '>', new Date()));
  
  const querySnapshot = await getDocs(q);
  
  const userStoriesMap = new Map<string, StoriesData>();

  querySnapshot.docs.forEach(doc => {
    const story = {
        id: doc.id,
        ...doc.data(),
        createdAt: (doc.data().createdAt as Timestamp).toDate(),
        expiresAt: (doc.data().expiresAt as Timestamp).toDate(),
    } as Story;

    if (!userStoriesMap.has(story.userId)) {
      userStoriesMap.set(story.userId, {
        userId: story.userId,
        user: story.user,
        stories: []
      });
    }
    userStoriesMap.get(story.userId)!.stories.push(story);
  });

  // Sort stories by creation date for each user
  userStoriesMap.forEach(userData => {
    userData.stories.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  });

  return Array.from(userStoriesMap.values());
}

export async function createStory(userId: string, user: Story['user'], pages: { dataUrl: string; duration: number }[]): Promise<void> {
    const uploadedPages: StoryPage[] = [];

    for (const page of pages) {
        const imageRef = ref(storage, `stories/${userId}/${uuidv4()}`);
        await uploadString(imageRef, page.dataUrl, 'data_url');
        const imageUrl = await getDownloadURL(imageRef);
        
        const newPage: StoryPage = {
            id: uuidv4(),
            image: {
                id: uuidv4(),
                imageUrl: imageUrl,
                description: 'User story',
                imageHint: 'story content'
            },
            duration: page.duration,
        };
        uploadedPages.push(newPage);
    }
    
    const storiesCollection = collection(db, 'stories');
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + 24 * 60 * 60 * 1000); // 24 hours from now

    await addDoc(storiesCollection, {
        userId,
        user,
        pages: uploadedPages,
        createdAt: Timestamp.fromDate(createdAt),
        expiresAt: Timestamp.fromDate(expiresAt),
    });
}
