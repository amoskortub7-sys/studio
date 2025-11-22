
'use client';

import * as React from 'react';
import { PostCard } from '@/components/post-card';
import { Stories } from '@/components/stories';
import { mockPosts } from '@/lib/data';
import type { Post } from '@/lib/data';

export default function Home() {
  // This state will track which posts have been boosted.
  // In a real app, this would come from a database.
  const [posts, setPosts] = React.useState<Post[]>(mockPosts);

  const handleBoost = (postId: string) => {
    setPosts(currentPosts => {
      // Find the post and mark it as boosted
      const postIndex = currentPosts.findIndex(p => p.id === postId);
      if (postIndex > -1) {
        const newPosts = [...currentPosts];
        newPosts[postIndex] = { ...newPosts[postIndex], isBoosted: true };
        // In our mock data, we need to update the source array as well
        // so the change persists across navigations.
        const mockPostIndex = mockPosts.findIndex(p => p.id === postId);
        if (mockPostIndex > -1) {
            mockPosts[mockPostIndex].isBoosted = true;
        }
        return newPosts;
      }
      return currentPosts;
    });
  };

  // Simple algorithm to interleave boosted posts in the feed
  const feedItems = React.useMemo(() => {
    const boostedPosts = posts.filter(p => p.isBoosted);
    const regularPosts = posts.filter(p => !p.isBoosted);
    
    if (boostedPosts.length === 0) {
      return regularPosts;
    }
    
    const feed: Post[] = [];
    let regularIndex = 0;
    let boostedIndex = 0;
    const boostFrequency = 3; // Show a boosted post every 3 regular posts

    while(regularIndex < regularPosts.length || boostedIndex < boostedPosts.length) {
      // Add a chunk of regular posts
      for (let i = 0; i < boostFrequency && regularIndex < regularPosts.length; i++) {
        feed.push(regularPosts[regularIndex++]);
      }
      // Add one boosted post
      if (boostedIndex < boostedPosts.length) {
        feed.push(boostedPosts[boostedIndex++]);
      }
    }
    
    return feed;
  }, [posts]);


  return (
    <div className="container mx-auto max-w-2xl py-4 sm:py-6">
      <div className="flex flex-col gap-4">
        <Stories />
        <div className="flex flex-col">
          {feedItems.map((post) => (
            <PostCard key={post.id} post={post} onBoostPost={() => handleBoost(post.id)}/>
          ))}
        </div>
      </div>
    </div>
  );
}
