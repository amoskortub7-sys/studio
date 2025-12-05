
'use client';

import { Stories } from '@/components/stories';
import { PostCard } from '@/components/post-card';
import { AdPostCard } from '@/components/ad-post-card';
import { mockPosts, Post } from '@/lib/data';
import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent } from '@/components/ui/card';
import { FollowSuggestionsCard } from '@/components/follow-suggestions-card';
import { rankFeedContent } from '@/ai/flows/rank-feed-content';
import { PostCardSkeleton } from '@/components/post-card-skeleton';
import { AppContext } from '@/components/app-shell';

export default function HomePage() {
  const [posts, setPosts] = React.useState<Post[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);
  const currentUser = appContext?.currentUser;

  React.useEffect(() => {
    if (!currentUser) {
      // In a real app with auth, you'd probably redirect here.
      // For now, we'll just load the default feed if no user is found.
      setPosts(mockPosts);
      setIsLoading(false);
      return;
    }

    const getRankedFeed = async () => {
      setIsLoading(true);
      try {
        const postInputs = mockPosts.map(p => ({ 
            id: p.id, 
            content: p.content, 
            authorId: p.author.id 
        }));

        const result = await rankFeedContent({
          userId: currentUser.id,
          posts: postInputs,
          userInterests: currentUser.bio || 'general topics',
        });

        // Create a map for quick lookups
        const postMap = new Map(mockPosts.map(p => [p.id, p]));
        const rankedPosts = result.rankedPostIds.map(id => postMap.get(id)).filter((p): p is Post => !!p);
        
        // Add any posts that weren't ranked to the end of the list
        const unrankedPosts = mockPosts.filter(p => !result.rankedPostIds.includes(p.id));
        
        setPosts([...rankedPosts, ...unrankedPosts]);

      } catch (error) {
        console.error("Failed to get ranked feed:", error);
        toast({
            variant: "destructive",
            title: "Could not load personalized feed",
            description: "Showing a default feed instead.",
        });
        // Fallback to default chronological feed on error
        setPosts(mockPosts);
      } finally {
        setIsLoading(false);
      }
    }

    getRankedFeed();
  }, [currentUser, toast]);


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
        <Stories />
        {renderFeed()}
      </div>
    </div>
  );
}
