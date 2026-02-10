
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
  const [isLoading, setIsLoading] = React.useState(true);
  
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);
  const currentUser = appContext?.currentUser;

  React.useEffect(() => {
    const fetchPosts = async () => {
        setIsLoading(true);
        try {
            const livePosts = await getPosts();
            setPosts(livePosts);
        } catch (error) {
            console.error("Failed to fetch posts:", error);
            toast({
                variant: "destructive",
                title: "Could not load feed",
                description: "There was an issue fetching posts. Please try again later."
            });
        }
        setIsLoading(false);
    };
    
    fetchPosts();
  }, [toast]);


  const handleBoostPost = async (postId: string) => {
    toast({
        title: "Post Boosted! (Mock)",
        description: "Your post is now being shown to a wider audience.",
    });
  };

  const adFrequency = 4;

  const renderFeed = () => {
    if (isLoading) {
        return (
             <div className="flex flex-col">
                <PostCardSkeleton />
                <PostCardSkeleton />
                <PostCardSkeleton />
            </div>
        )
    }
    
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

