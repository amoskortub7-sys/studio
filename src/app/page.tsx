'use client';

import { Stories } from '@/components/stories';
import { PostCard } from '@/components/post-card';
import { AdPostCard } from '@/components/ad-post-card';
import { Post } from '@/lib/data';
import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { FollowSuggestionsCard } from '@/components/follow-suggestions-card';
import { rankFeedContent } from '@/ai/flows/rank-feed-content';
import { PostCardSkeleton } from '@/components/post-card-skeleton';
import { AppContext } from '@/components/app-shell';
import { getPosts } from '@/services/postService';
import { Loader2 } from 'lucide-react';

export default function HomePage() {
  const [posts, setPosts] = React.useState<Post[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isLoadingMore, setIsLoadingMore] = React.useState(false);
  const [lastPostId, setLastPostId] = React.useState<string | null>(null);
  const [hasMore, setHasMore] = React.useState(true);
  
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);
  const currentUser = appContext?.currentUser;
  
  const observer = React.useRef<IntersectionObserver>();
  const loadMoreRef = React.useCallback((node: HTMLDivElement) => {
    if (isLoading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !isLoadingMore) {
        loadMorePosts();
      }
    });
    if (node) observer.current.observe(node);
  }, [isLoading, isLoadingMore, hasMore]);


  const loadInitialPosts = async () => {
    if (!currentUser) {
      setIsLoading(false);
      return;
    }
    
    setIsLoading(true);
    try {
      const { posts: initialPosts, lastVisibleId } = await getPosts();
      
      // We'll skip AI ranking for now to focus on pagination
      // In a real app, you might rank the first page or rank in batches
      setPosts(initialPosts);
      setLastPostId(lastVisibleId);
      setHasMore(!!lastVisibleId);
      
    } catch (error) {
      console.error("Failed to get initial feed:", error);
      toast({
        variant: "destructive",
        title: "Could not load feed",
        description: "There was an error fetching posts.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const loadMorePosts = async () => {
    if (!lastPostId) {
      setHasMore(false);
      return;
    }

    setIsLoadingMore(true);
    try {
      const { posts: newPosts, lastVisibleId } = await getPosts(lastPostId);
      setPosts(prev => [...prev, ...newPosts]);
      setLastPostId(lastVisibleId);
      setHasMore(!!lastVisibleId);
    } catch (error) {
       console.error("Failed to load more posts:", error);
       toast({
        variant: "destructive",
        title: "Could not load more posts",
      });
    } finally {
        setIsLoadingMore(false);
    }
  };


  React.useEffect(() => {
    loadInitialPosts();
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
          <div ref={loadMoreRef} className="flex justify-center py-4">
              {isLoadingMore && <Loader2 className="animate-spin" />}
              {!hasMore && !isLoading && posts.length > 0 && <p className="text-muted-foreground text-sm">You've reached the end.</p>}
          </div>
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
