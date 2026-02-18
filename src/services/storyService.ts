
'use server';

import { databases, storage, Query, ID, DATABASE_ID, STORIES_COLLECTION_ID, Permission, Role } from '@/lib/appwrite';
import { v4 as uuidv4 } from 'uuid';
import type { Story, StoryPage, User } from '@/lib/data';
import { uploadFile } from './storageService';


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
    
    function dataURLtoFile(dataurl: string, filename: string): File {
        const arr = dataurl.split(',');
        if (arr.length < 2) throw new Error('Invalid data URL');
        const mimeMatch = arr[0].match(/:(.*?);/);
        if (!mimeMatch) throw new Error('Invalid data URL: mime type not found');
        const mime = mimeMatch[1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
            u8arr[n] = bstr.charCodeAt(n);
        }
        return new File([u8arr], filename, { type: mime });
    }

    const uploadedPages: StoryPage[] = [];

    for (const page of pages) {
        const file = dataURLtoFile(page.dataUrl, `story-${userId}-${uuidv4()}.jpg`);
        const imageUrl = await uploadFile(file, userId);
        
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
    
    const createdAt = new Date();
    const expiresAt = new Date(createdAt.getTime() + 24 * 60 * 60 * 1000); // 24 hours from now

    // Permissions: Readable by any logged-in user, writable only by the author.
    const permissions = [
        Permission.read(Role.users()),
        Permission.update(Role.user(userId)),
        Permission.delete(Role.user(userId)),
    ];

    await databases.createDocument(STORIES_COLLECTION_ID, ID.unique(), {
        userId,
        user,
        pages: uploadedPages,
        createdAt: createdAt.toISOString(),
        expiresAt: expiresAt.toISOString(),
    }, permissions);
}
