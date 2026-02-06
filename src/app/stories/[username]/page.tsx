
"use client";

import { useParams, useRouter, useSearchParams } from 'next/navigation';
import * as React from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, X, MoreHorizontal, Send, Heart, Play, Pause } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { UserAvatar } from '@/components/user-avatar';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { getAllStoriesForUsers, type StoriesData } from '@/services/storyService';
import type { User, StoryPage } from '@/lib/data';
import { AppContext } from '@/context/app-context';
import { formatDistanceToNow } from 'date-fns';

type MergedStory = {
  user: StoriesData['user'];
  pages: { page: StoryPage, storyId: string, createdAt: Date }[];
};

export default function StoryViewerPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);

  const initialUsername = params.username as string;
  const userIds = searchParams.get('users')?.split(',') || [];

  const [storiesData, setStoriesData] = React.useState<MergedStory[]>([]);
  const [currentUserIndex, setCurrentUserIndex] = React.useState(0);
  const [currentPageIndex, setCurrentPageIndex] = React.useState(0);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isPaused, setIsPaused] = React.useState(false);
  
  const timerRef = React.useRef<NodeJS.Timeout | null>(null);
  
  React.useEffect(() => {
    if (userIds.length > 0) {
      setIsLoading(true);
      getAllStoriesForUsers(userIds).then(data => {
        // Merge all stories for a user into a single pages array
        const mergedData = data.map(userData => ({
          user: userData.user,
          pages: userData.stories.flatMap(story =>
            story.pages.map(page => ({
              page,
              storyId: story.id,
              createdAt: story.createdAt.toDate(),
            }))
          ),
        }));
        setStoriesData(mergedData);
        
        const initialIndex = mergedData.findIndex(u => u.user.username === initialUsername);
        setCurrentUserIndex(initialIndex >= 0 ? initialIndex : 0);
        
        setIsLoading(false);
      });
    }
  }, [initialUsername, searchParams]);
  

  const nextUser = () => {
    setCurrentUserIndex(prev => (prev < storiesData.length - 1 ? prev + 1 : prev));
    setCurrentPageIndex(0);
  };

  const prevUser = () => {
    setCurrentUserIndex(prev => (prev > 0 ? prev - 1 : prev));
    setCurrentPageIndex(0);
  };

  const nextPage = () => {
    const userStories = storiesData[currentUserIndex]?.pages;
    if (userStories) {
      if (currentPageIndex < userStories.length - 1) {
        setCurrentPageIndex(prev => prev + 1);
      } else {
        nextUser();
      }
    }
  };

  const prevPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(prev => prev - 1);
    } else {
      prevUser();
    }
  };

  React.useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (!isPaused && !isLoading && storiesData.length > 0) {
      const currentPage = storiesData[currentUserIndex]?.pages[currentPageIndex];
      if (currentPage) {
        timerRef.current = setTimeout(nextPage, currentPage.page.duration * 1000);
      }
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentPageIndex, currentUserIndex, isPaused, isLoading, storiesData]);

  const handlePointerDown = () => setIsPaused(true);
  const handlePointerUp = () => setIsPaused(false);
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    if (clickX < rect.width / 3) {
      prevPage();
    } else {
      nextPage();
    }
  };
  
  if (isLoading) {
    return (
      <div className="h-screen w-screen bg-black flex items-center justify-center">
        <Loader2 className="h-12 w-12 text-white animate-spin" />
      </div>
    );
  }

  if (storiesData.length === 0) {
    // This can happen if stories expired while the user was navigating
    toast({ title: "Stories have expired or are unavailable."});
    router.back();
    return <div className="h-screen w-screen bg-black" />;
  }

  const currentUserStory = storiesData[currentUserIndex];
  const currentPage = currentUserStory.pages[currentPageIndex];

  return (
    <div className="h-screen w-screen bg-black flex items-center justify-center overflow-hidden" onPointerDown={handlePointerDown} onPointerUp={handlePointerUp}>
      <AnimatePresence>
        <motion.div
          key={currentUserIndex}
          initial={{ opacity: 0.8 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0.8 }}
          className="relative w-full max-w-sm h-[95vh] max-h-[1000px] rounded-lg overflow-hidden"
        >
          {/* Background blurred image */}
          <Image
            src={currentPage.page.image.imageUrl}
            alt="Story background"
            fill
            className="object-cover blur-xl scale-110"
            quality={10}
          />
          {/* Main image */}
          <div className="absolute inset-0" onClick={handleClick}>
             <Image
                src={currentPage.page.image.imageUrl}
                alt="Story"
                fill
                className="object-contain"
                priority
            />
          </div>
          
          {/* UI Overlay */}
          <div className="absolute inset-0 flex flex-col justify-between p-3 bg-gradient-to-b from-black/50 via-transparent to-black/60">
            {/* Header with progress bars */}
            <header>
                <div className="flex gap-1">
                    {currentUserStory.pages.map((_, index) => (
                        <div key={index} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
                           {index < currentPageIndex && <div className="h-full w-full bg-white" />}
                           {index === currentPageIndex && (
                            <motion.div
                                className="h-full bg-white"
                                initial={{ width: '0%' }}
                                animate={isPaused ? { width: '100%' } : { width: '100%' }}
                                transition={isPaused ? { duration: 0 } : { duration: currentPage.page.duration, ease: 'linear' }}
                            />
                           )}
                        </div>
                    ))}
                </div>
                <div className="flex items-center gap-3 mt-3">
                   <UserAvatar user={currentUserStory.user as any} className="w-10 h-10" />
                   <div>
                       <p className="font-bold text-white drop-shadow-md">{currentUserStory.user.name}</p>
                       <p className="text-xs text-white/80 drop-shadow-md">{formatDistanceToNow(currentPage.createdAt, { addSuffix: true })}</p>
                   </div>
                   <button onClick={() => setIsPaused(!isPaused)} className="ml-auto text-white">
                        {isPaused ? <Play /> : <Pause />}
                   </button>
                    <button className="text-white">
                        <MoreHorizontal />
                    </button>
                   <button onClick={() => router.back()} className="text-white">
                        <X />
                   </button>
                </div>
            </header>

            {/* Footer with reply */}
            <footer>
              {appContext?.currentUser?.id !== currentUserStory.userId && (
                  <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); toast({title: "Reply Sent!"}); }}>
                      <Input placeholder={`Reply to ${currentUserStory.user.name}...`} className="bg-white/20 border-white/30 text-white placeholder:text-white/70" />
                      <Button variant="ghost" size="icon" className="text-white"><Heart /></Button>
                      <Button variant="ghost" size="icon" className="text-white"><Send /></Button>
                  </form>
              )}
            </footer>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
