'use client';

import { Stories } from '@/components/stories';
import { PostCard } from '@/components/post-card';
import { AdPostCard } from '@/components/ad-post-card';
import { Post } from '@/lib/data';
import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { FollowSuggestionsCard } from '@/components/follow-suggestions-card';
import { PostCardSkeleton } from '@/components/post-card-skeleton';
import { AppContext } from '@/context/app-context';
import { updatePost } from '@/services/postService';
import { db } from '@/lib/firebase';
import { collection, query, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';

export default function HomePage() {
  const [posts, setPosts] = React.useState<Post[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);
  const currentUser = appContext?.currentUser;

  React.useEffect(() => {
    if (!currentUser || !db) {
      // If there's no user or db, stop loading. AppShell will handle redirection.
      setIsLoading(false);
      return;
    };
    
    const postsRef = collection(db, 'posts');
    const q = query(postsRef, orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const postsData = querySnapshot.docs.map(doc => {
        const data = doc.data();
        // Ensure createdAt is a Timestamp object, as it can be null on the client initially
        const createdAt = data.createdAt instanceof Timestamp ? data.createdAt : Timestamp.now();
        return {
          id: doc.id,
          ...data,
          createdAt,
        } as Post;
      });
      setPosts(postsData);
      setIsLoading(false);
    }, (error) => {
      console.error("Failed to listen for post updates:", error);
      toast({
        variant: "destructive",
        title: "Could not load feed",
        description: "There was an issue connecting to the server.",
      });
      setIsLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [currentUser, toast]);


  const handleBoostPost = async (postId: string) => {
    try {
        await updatePost(postId, { isBoosted: true });
        // The real-time listener will automatically update the UI.
        toast({
          title: "Post Boosted!",
          description: "Your post is now being shown to a wider audience.",
        });
    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Failed to boost post',
        })
    }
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
