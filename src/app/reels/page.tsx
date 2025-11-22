

'use client';

import * as React from 'react';
import { mockPosts, mockFriends } from '@/lib/data';
import type { Post } from '@/lib/data';
import { VideoPost } from '@/components/video-post';
import { AdVideoPost } from '@/components/ad-video-post';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export default function ReelsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = React.useState<'forYou' | 'following'>('forYou');

  const videoPosts = React.useMemo(() => mockPosts.filter(p => p.video), []);
  
  const followedUserIds = React.useMemo(() => new Set(mockFriends.map(f => f.id)), []);

  const rawPosts = React.useMemo(() => {
    if (activeTab === 'following') {
      return videoPosts.filter(post => followedUserIds.has(post.author.id));
    }
    return videoPosts;
  }, [activeTab, videoPosts, followedUserIds]);

  const feedItems = React.useMemo(() => {
    const items: (Post | { isAd: true; id: string })[] = [];
    const adFrequency = 5;
    
    rawPosts.forEach((post, index) => {
      items.push(post);
      if ((index + 1) % adFrequency === 0) {
        items.push({ isAd: true, id: `ad-${index}` });
      }
    });
    
    return items;
  }, [rawPosts]);

  return (
    <div className="relative h-screen w-screen overflow-hidden snap-y snap-mandatory bg-black">
      <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-4">
        <Button variant="ghost" size="icon" className="rounded-full bg-black/30 text-white" onClick={() => router.back()}>
            <ArrowLeft />
        </Button>
        <div className="flex items-center gap-4">
            <button 
                onClick={() => setActiveTab('following')}
                className={cn(
                    "font-semibold text-lg text-white/70 transition-colors",
                    activeTab === 'following' && 'text-white scale-110'
                )}
            >
                Following
            </button>
             <button 
                onClick={() => setActiveTab('forYou')}
                className={cn(
                    "font-semibold text-lg text-white/70 transition-colors",
                    activeTab === 'forYou' && 'text-white scale-110'
                )}
            >
                For You
            </button>
        </div>
        <div className="w-10"></div>
      </header>
      {feedItems.map((item) => (
        <div key={item.id} className="relative h-screen w-screen snap-start">
          {'isAd' in item ? <AdVideoPost /> : <VideoPost post={item} />}
        </div>
      ))}
      {feedItems.length === 0 && (
        <div className="flex h-screen w-screen items-center justify-center text-center text-white">
            <div>
                <h2 className="text-2xl font-bold">No videos to show</h2>
                <p className="text-muted-foreground mt-2">Follow more people to see their videos here.</p>
            </div>
        </div>
      )}
    </div>
  );
}

