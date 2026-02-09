
'use server';

import { mockStories } from '@/lib/mock-data';
import type { Story, StoryPage } from '@/lib/data';
import { v4 as uuidv4 } from 'uuid';

export type StoriesData = {
    userId: string;
    user: Story['user'];
    stories: Story[];
};

export async function getAllStoriesForUsers(userIds: string[]): Promise<StoriesData[]> {
  const userStoriesMap = new Map<string, StoriesData>();

  mockStories.forEach(story => {
    if (userIds.includes(story.userId)) {
      if (!userStoriesMap.has(story.userId)) {
        userStoriesMap.set(story.userId, {
          userId: story.userId,
          user: story.user,
          stories: []
        });
      }
      userStoriesMap.get(story.userId)!.stories.push(story);
    }
  });

  return Array.from(userStoriesMap.values());
}

export async function createStory(userId: string, pages: { dataUrl: string; duration: number }[]): Promise<void> {
    console.log(`(Mock) Creating story for user ${userId} with ${pages.length} pages.`);
    return;
}
