
'use client';

import { Stories } from '@/components/stories';
import { PostCard } from '@/components/post-card';
import { AdPostCard } from '@/components/ad-post-card';
import { mockPosts, mockUsers } from '@/lib/data';
import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { FollowSuggestionsCard } from '@/components/follow-suggestions-card';

export default function HomePage() {
  const [posts, setPosts] = React.useState(mockPosts);
  const { toast } = useToast();

  React.useEffect(() => {
    // This effect can be used to listen for updates to mockPosts if it's changed elsewhere,
    // though a more robust solution would involve a state management library.
    // For now, this component manages its own state, which will be updated by its children.
  }, []);


  const handleBoostPost = (postId: string) => {
    setPosts(prevPosts => 
      prevPosts.map(p => 
        p.id === postId ? { ...p, isBoosted: true } : p
      )
    );
    toast({
      title: "Post Boosted!",
      description: "Your post is now being shown to a wider audience.",
    });
  };

  const adFrequency = 4;

  return (
    <div className="container mx-auto max-w-2xl py-4 sm:py-6">
      <div className="flex flex-col gap-4">
        <Stories />
        <div className="flex flex-col gap-4">
           <FollowSuggestionsCard />
           {posts.map((post, index) => (
            <React.Fragment key={post.id}>
              <PostCard post={post} onBoostPost={() => handleBoostPost(post.id)} />
              {(index + 1) % adFrequency === 0 && <AdPostCard />}
            </React.Fragment>
          ))}
        </div>
      </div>
    </div>
  );
}
