

'use client';

import * as React from 'react';
import { PageHeader } from '@/components/music/page-header';
import { mockMusicFeed } from '@/lib/data';
import type { MusicFeedItem } from '@/lib/data';
import { FeedItemCard } from '@/components/music/feed-item-card';

export default function FeedPage() {
  const [feedItems, setFeedItems] = React.useState<MusicFeedItem[]>(mockMusicFeed);

  return (
    <div className="container mx-auto max-w-5xl py-4 sm:py-6">
      <PageHeader
        title="Music Feed"
        description="Updates from artists you follow and what your friends are listening to."
      />
       <div className="flex flex-col gap-6">
        {feedItems.length > 0 ? (
          feedItems.map((item) => <FeedItemCard key={item.id} item={item} />)
        ) : (
          <div className="flex h-96 items-center justify-center rounded-lg border-2 border-dashed">
            <p className="text-muted-foreground">Your feed is empty. Follow artists to see their new releases here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
