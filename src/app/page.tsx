

'use client';

import { Stories } from '@/components/stories';
import { PostCard } from '@/components/post-card';
import { AdPostCard } from '@/components/ad-post-card';
import { type Post } from '@/lib/data';
import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { FollowSuggestionsCard } from '@/components/follow-suggestions-card';
import { PostCardSkeleton } from '@/components/post-card-skeleton';
import { AppContext } from '@/context/app-context';
import { CreatePostForm } from '@/components/create-post-form';
import { getPosts } from '@/services/postService';

export default function HomePage() {
  const [posts, setPosts] = React.useState<Post[]>([]);
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);
  const currentUser = appContext?.currentUser;
  
  // Data is now pre-fetched in AppShell. This component just displays it.
  React.useEffect(() => {
    getPosts().then(setPosts);
  }, []);

  const handleBoostPost = async (postId: string) => {
    toast({
        title: "Post Boosted! (Mock)",
        description: "Your post is now being shown to a wider audience.",
    });
  };

  const adFrequency = 4;

  const renderFeed = () => {
    return (
        <div className="flex flex-col gap-4">
           <FollowSuggestionsCard />
           {posts.map((post, index) => (
            <React.Fragment key={post.id}>
              <PostCard post={post} onBoostPost={() => handleBoostPost(post.id)} />
              {(index + 1) % adFrequency === 0 && <AdPostCard />}
            </React.Fragment>
          ))}
        </div>
    )
  }

  return (
    <div className="container mx-auto max-w-2xl py-4 sm:py-6">
      <div className="flex flex-col gap-4">
        {currentUser && <CreatePostForm user={currentUser}/>}
        <Stories />
        {renderFeed()}
      </div>
    </div>
  );
}
