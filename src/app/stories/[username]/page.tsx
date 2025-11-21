
"use client";

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { mockStories, mockUsers } from '@/lib/data';
import type { Story, StoryPage } from '@/lib/data';
import { UserAvatar } from '@/components/user-avatar';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';

export default function StoryViewerPage() {
  const router = useRouter();
  const params = useParams();
  const username = params.username as string;

  const storyIndex = mockStories.findIndex((s) => s.user.username === username);

  const [currentStory, setCurrentStory] = React.useState<Story | undefined>(mockStories[storyIndex]);
  const [currentPageIndex, setCurrentPageIndex] = React.useState(0);
  const [progress, setProgress] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [direction, setDirection] = React.useState(0); // 0 = none, 1 = next, -1 = prev

  const currentPage = currentStory?.pages[currentPageIndex];

  // Effect for auto-advancing stories
  React.useEffect(() => {
    if (!currentPage || isPaused) return;

    setProgress(0);
    const duration = currentPage.duration * 1000; // in ms
    let startTime: number | null = null;
    let frameId: number;

    const animationFrame = (time: number) => {
      if (startTime === null) startTime = time;
      const elapsedTime = time - startTime;
      const newProgress = (elapsedTime / duration) * 100;

      if (newProgress >= 100) {
        handleNextPage();
      } else {
        setProgress(newProgress);
        frameId = requestAnimationFrame(animationFrame);
      }
    };

    frameId = requestAnimationFrame(animationFrame);

    return () => cancelAnimationFrame(frameId);
  }, [currentPage, currentStory, isPaused]); // Re-run if page changes or is unpaused


  const navigateToStory = (index: number) => {
     if (index >= 0 && index < mockStories.length) {
      router.push(`/stories/${mockStories[index].user.username}`);
    } else {
      router.push('/');
    }
  }

  const handleNextStory = () => {
    setDirection(1);
    const nextStoryIndex = mockStories.findIndex(s => s.id === currentStory?.id) + 1;
    navigateToStory(nextStoryIndex);
  };

  const handlePrevStory = () => {
    setDirection(-1);
    const prevStoryIndex = mockStories.findIndex(s => s.id === currentStory?.id) - 1;
    navigateToStory(prevStoryIndex);
  };

  const handleNextPage = () => {
    if (currentStory && currentPageIndex < currentStory.pages.length - 1) {
      setDirection(1);
      setCurrentPageIndex(currentPageIndex + 1);
    } else {
      handleNextStory();
    }
  };

  const handlePrevPage = () => {
    if (currentPageIndex > 0) {
      setDirection(-1);
      setCurrentPageIndex(currentPageIndex - 1);
    } else {
      handlePrevStory();
    }
  };

  // Pause/Resume logic
  const handlePointerDown = () => setIsPaused(true);
  const handlePointerUp = () => setIsPaused(false);
  
  // Swipe gesture handling
  const handleDragEnd = (event: any, info: any) => {
    const swipeThreshold = 50;
    if (info.offset.x > swipeThreshold) {
      handlePrevStory();
    } else if (info.offset.x < -swipeThreshold) {
      handleNextStory();
    }
  };

  if (!currentStory || !currentPage) {
    React.useEffect(() => {
        router.push('/');
    }, [])
    return null;
  }
  
  const variants = {
      enter: (direction: number) => ({
        x: direction > 0 ? 1000 : -1000,
        opacity: 0
      }),
      center: {
        zIndex: 1,
        x: 0,
        opacity: 1
      },
      exit: (direction: number) => ({
        zIndex: 0,
        x: direction < 0 ? 1000 : -1000,
        opacity: 0
      })
  };


  return (
    <motion.div 
      className="relative h-screen w-screen bg-black overflow-hidden"
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      onDragEnd={handleDragEnd}
      dragElastic={0.2}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <AnimatePresence initial={false} custom={direction}>
           <motion.div
            key={`${currentStory.id}-${currentPage.id}`}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 300, damping: 30 },
              opacity: { duration: 0.2 }
            }}
            className="absolute w-full h-full"
          >
            {currentPage.video ? (
              <video
                src={currentPage.video}
                className="w-full h-full object-contain"
                autoPlay
                playsInline
                muted // Muted by default, can be controlled
              />
            ) : (
              <Image
                src={currentPage.image.imageUrl}
                alt={currentPage.image.description}
                fill
                className="object-contain"
                priority
                data-ai-hint={currentPage.image.imageHint}
              />
            )}
           </motion.div>
        </AnimatePresence>
      </div>

      {/* Story Controls and Header */}
      <div className={cn("absolute inset-x-0 top-0 p-4 text-white z-20 transition-opacity duration-300", isPaused && "opacity-30")}>
        {/* Progress Bars */}
        <div className="flex gap-1">
          {currentStory.pages.map((page, index) => (
            <div key={page.id} className="relative h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
               <div 
                className="absolute h-full bg-white"
                style={{ width: `${index < currentPageIndex ? 100 : (index === currentPageIndex ? progress : 0)}%`}}
               />
            </div>
          ))}
        </div>
        
        {/* Header */}
        <div className="mt-4 flex items-center gap-3">
            <Link href={`/profile/${currentStory.user.username}`} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
                <UserAvatar user={currentStory.user} className="h-10 w-10" />
            </Link>
          <div>
            <Link href={`/profile/${currentStory.user.username}`} className="hover:underline" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
                <span className="font-semibold">{currentStory.user.name}</span>
            </Link>
            <span className="ml-2 text-sm text-gray-300">{currentStory.createdAt}</span>
          </div>
          <Button variant="ghost" size="icon" className="ml-auto" onClick={() => router.push('/')} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
            <X />
          </Button>
        </div>
      </div>

      {/* Navigation Areas */}
       <div className="absolute inset-y-0 left-0 w-1/3 z-10" onClick={(e) => { e.stopPropagation(); handlePrevPage(); }} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} />
       <div className="absolute inset-y-0 right-0 w-1/3 z-10" onClick={(e) => { e.stopPropagation(); handleNextPage(); }} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} />
      
    </motion.div>
  );
}
