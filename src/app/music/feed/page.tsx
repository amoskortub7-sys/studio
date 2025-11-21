

'use client';

import * as React from 'react';
import { PageHeader } from '@/components/music/page-header';
import { mockMusicFeed, mockFriends } from '@/lib/data';
import type { MusicFeedItem, User } from '@/lib/data';
import { FeedItemCard } from '@/components/music/feed-item-card';

export default function FeedPage() {
  const [followedUsers, setFollowedUsers] = React.useState<User[]>(mockFriends);

  const handleFollowToggle = (userToToggle: User) => {
    setFollowedUsers((prev) => {
      const isFollowing = prev.some(u => u.id === userToToggle.id);
      if (isFollowing) {
        return prev.filter(u => u.id !== userToToggle.id);
      } else {
        return [...prev, userToToggle];
      }
    });
  };

  const followedUserIds = new Set(followedUsers.map(u => u.id));
  const personalizedFeed = mockMusicFeed.filter(item => followedUserIds.has(item.user.id));

  return (
    <div className="container mx-auto max-w-5xl py-4 sm:py-6">
      <PageHeader
        title="Music Feed"
        description="Updates from artists you follow and what your friends are listening to."
      />
       <div className="flex flex-col gap-6">
        {personalizedFeed.length > 0 ? (
          personalizedFeed.map((item) => <FeedItemCard key={item.id} item={item} followedUsers={followedUsers} onFollowToggle={handleFollowToggle} />)
        ) : (
          <div className="flex h-96 items-center justify-center rounded-lg border-2 border-dashed">
            <div className="text-center">
                <p className="text-lg font-semibold">Your feed is quiet...</p>
                <p className="text-muted-foreground mt-1">Follow artists to see their new releases here.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
