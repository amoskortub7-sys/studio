
'use client';

import * as React from 'react';
import { PostCard } from '@/components/post-card';
import { Stories } from '@/components/stories';
import { mockPosts } from '@/lib/data';
import type { Post } from '@/lib/data';
import { AdPostCard } from '@/components/ad-post-card';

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
    
    // Interleave ads as well
    const adFrequency = 5;
    const items: (Post | { isAd: true; id: string })[] = [];
    
    regularPosts.forEach((post, index) => {
        items.push(post);
        if ((index + 1) % adFrequency === 0) {
            items.push({ isAd: true, id: `ad-${index}` });
        }
    });

    // Add boosted posts at specific intervals if they exist
    if (boostedPosts.length > 0) {
        const boostFrequency = 3;
        const finalItems: (Post | { isAd: true; id: string })[] = [];
        let itemIndex = 0;
        let boostedIndex = 0;
        
        while(itemIndex < items.length || boostedIndex < boostedPosts.length) {
            for (let i = 0; i < boostFrequency && itemIndex < items.length; i++) {
                finalItems.push(items[itemIndex++]);
            }
            if (boostedIndex < boostedPosts.length) {
                finalItems.push(boostedPosts[boostedIndex++]);
            }
        }
        return finalItems;
    }
    
    return items;
  }, [posts]);


  return (
    <div className="container mx-auto max-w-2xl py-4 sm:py-6">
      <div className="flex flex-col gap-4">
        <Stories />
        <div className="flex flex-col">
          {feedItems.map((item) => (
            'isAd' in item 
                ? <AdPostCard key={item.id} />
                : <PostCard key={item.id} post={item} onBoostPost={() => handleBoost(item.id)}/>
          ))}
        </div>
      </div>
    </div>
  );
}
