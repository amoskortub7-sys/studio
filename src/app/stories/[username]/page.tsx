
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

export default function StoryViewerPage() {
  const router = useRouter();
  const params = useParams();
  const username = params.username as string;

  const storyIndex = mockStories.findIndex((s) => s.user.username === username);

  const [currentStory, setCurrentStory] = React.useState<Story | undefined>(mockStories[storyIndex]);
  const [currentPageIndex, setCurrentPageIndex] = React.useState(0);
  const [progress, setProgress] = React.useState(0);

  const currentPage = currentStory?.pages[currentPageIndex];

  // Effect for auto-advancing stories
  React.useEffect(() => {
    if (!currentPage) return;

    setProgress(0);
    const duration = currentPage.duration * 1000; // in ms
    let startTime: number;

    const animationFrame = (time: number) => {
      if (!startTime) startTime = time;
      const elapsedTime = time - startTime;
      const newProgress = (elapsedTime / duration) * 100;

      if (newProgress >= 100) {
        handleNextPage();
      } else {
        setProgress(newProgress);
        requestAnimationFrame(animationFrame);
      }
    };

    const frameId = requestAnimationFrame(animationFrame);

    return () => cancelAnimationFrame(frameId);
  }, [currentPage, currentStory]);


  const handleNextStory = () => {
    const nextStoryIndex = mockStories.findIndex(s => s.id === currentStory?.id) + 1;
    if (nextStoryIndex < mockStories.length) {
      router.push(`/stories/${mockStories[nextStoryIndex].user.username}`);
    } else {
      router.push('/');
    }
  };

  const handlePrevStory = () => {
     const prevStoryIndex = mockStories.findIndex(s => s.id === currentStory?.id) - 1;
    if (prevStoryIndex >= 0) {
      router.push(`/stories/${mockStories[prevStoryIndex].user.username}`);
    } else {
       router.push('/');
    }
  };

  const handleNextPage = () => {
    if (currentStory && currentPageIndex < currentStory.pages.length - 1) {
      setCurrentPageIndex(currentPageIndex + 1);
    } else {
      handleNextStory();
    }
  };

  const handlePrevPage = () => {
    if (currentPageIndex > 0) {
      setCurrentPageIndex(currentPageIndex - 1);
    } else {
      handlePrevStory();
    }
  };


  if (!currentStory || !currentPage) {
    // Handle case where story or user is not found, maybe redirect
    React.useEffect(() => {
        router.push('/');
    }, [])
    return null;
  }

  return (
    <div className="relative h-screen w-screen bg-black">
      <div className="absolute inset-0 flex items-center justify-center">
        {currentPage.video ? (
          <video
            src={currentPage.video}
            className="w-full h-full object-contain"
            autoPlay
            loop
            playsInline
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
      </div>

      {/* Story Controls and Header */}
      <div className="absolute inset-x-0 top-0 p-4 text-white">
        {/* Progress Bars */}
        <div className="flex gap-1">
          {currentStory.pages.map((page, index) => (
            <div key={page.id} className="relative h-1 flex-1 bg-white/30">
               <div 
                className="absolute h-full bg-white"
                style={{ width: `${index < currentPageIndex ? 100 : (index === currentPageIndex ? progress : 0)}%`}}
               />
            </div>
          ))}
        </div>
        
        {/* Header */}
        <div className="mt-4 flex items-center gap-3">
            <Link href={`/profile/${currentStory.user.username}`}>
                <UserAvatar user={currentStory.user} className="h-10 w-10" />
            </Link>
          <div>
            <Link href={`/profile/${currentStory.user.username}`} className="hover:underline">
                <span className="font-semibold">{currentStory.user.name}</span>
            </Link>
            <span className="ml-2 text-sm text-gray-300">{currentStory.createdAt}</span>
          </div>
          <Button variant="ghost" size="icon" className="ml-auto" onClick={() => router.push('/')}>
            <X />
          </Button>
        </div>
      </div>

      {/* Navigation Areas */}
       <div className="absolute inset-y-0 left-0 w-1/3" onClick={handlePrevPage} />
       <div className="absolute inset-y-0 right-0 w-1/3" onClick={handleNextPage} />
      
    </div>
  );
}
