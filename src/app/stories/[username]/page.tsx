
"use client";

import * as React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { X, ChevronLeft, ChevronRight, Send, Eye, Gift } from 'lucide-react';
import { mockStories } from '@/lib/data';
import type { Story, StoryPage, User } from '@/lib/data';
import { UserAvatar } from '@/components/user-avatar';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { AnimatePresence, motion } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { GiftingDialog } from '@/components/gifting-dialog';
import { AppContext } from '@/components/app-shell';


export default function StoryViewerPage() {
  const router = useRouter();
  const params = useParams();
  const { toast } = useToast();
  const username = params.username as string;
  
  const appContext = React.useContext(AppContext);
  const currentUser = appContext?.currentUser;

  const storyIndex = mockStories.findIndex((s) => s.user.username === username);

  const [currentStory, setCurrentStory] = React.useState<Story | undefined>(storyIndex > -1 ? mockStories[storyIndex] : undefined);
  const [currentPageIndex, setCurrentPageIndex] = React.useState(0);
  const [progress, setProgress] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [direction, setDirection] = React.useState(0); // 0 = none, 1 = next, -1 = prev
  const [reply, setReply] = React.useState('');
  const [reactions, setReactions] = React.useState<{ id: number, emoji: string }[]>([]);
  
  const reactionClickCountRef = React.useRef(0);
  const reactionClickTimerRef = React.useRef<NodeJS.Timeout | null>(null);


  const currentPage = currentStory?.pages[currentPageIndex];
  const isOwner = currentStory?.user.id === currentUser?.id;
  
  // Fake view count for simulation
  const viewCount = React.useMemo(() => Math.floor(Math.random() * (currentStory?.user.followers || 0)), [currentStory]);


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
      setCurrentPageIndex(currentPageIndex + 1);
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

  const handleReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    toast({
      title: "Reply Sent!",
      description: `Your message to ${currentStory?.user.name} has been sent.`,
    });
    setReply('');
  }

  const handleReaction = (emoji: string) => {
    if (reactionClickTimerRef.current) {
        clearTimeout(reactionClickTimerRef.current);
    }
    
    reactionClickCountRef.current += 1;
    
    // Animate up to 5 emojis
    if (reactionClickCountRef.current <= 5) {
        const newReaction = { id: Date.now(), emoji };
        setReactions(prev => [...prev, newReaction]);
        setTimeout(() => {
          setReactions(prev => prev.filter(r => r.id !== newReaction.id));
        }, 2000);
    }

    reactionClickTimerRef.current = setTimeout(() => {
        const count = reactionClickCountRef.current;
        toast({
            title: `Reacted with ${emoji}${count > 1 ? ` x${count}`: ''}`,
        });
        reactionClickCountRef.current = 0; // Reset after burst
    }, 500); // 500ms window for multi-clicks
  };


  if (!currentStory || !currentPage) {
    React.useEffect(() => {
        router.push('/');
    }, [router])
    return null;
  }
  
  if (!currentUser) {
      return <div className="h-screen w-screen bg-black" />;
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
      className="relative h-screen w-screen bg-black overflow-hidden select-none"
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
      
      {/* Animated Reactions */}
      <AnimatePresence>
        {reactions.map(reaction => (
          <motion.div
            key={reaction.id}
            initial={{ y: 0, x: '-50%', opacity: 1, scale: 0.5 }}
            animate={{ y: -200, opacity: 0, scale: 2 + Math.random() }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="absolute bottom-20 left-1/2 text-5xl"
            style={{
                textShadow: '0 0 10px rgba(0,0,0,0.5)',
                transform: `translateX(calc(-50% + ${Math.random() * 60 - 30}px))`,
            }}
          >
            {reaction.emoji}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Story Controls and Header */}
      <div className={cn("absolute inset-0 flex flex-col p-4 text-white z-20 transition-opacity duration-300", isPaused && "opacity-30")}>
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

        {/* Footer */}
        <div className="mt-auto flex items-center gap-2" onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()}>
            {isOwner ? (
                <ViewersDialog viewers={[]} count={viewCount}>
                    <button className="flex items-center gap-2 text-sm font-semibold">
                        <Eye className="w-5 h-5"/>
                        <span>{viewCount}</span>
                    </button>
                </ViewersDialog>
            ) : (
               <form onSubmit={handleReply} className="flex-1 flex items-center gap-2">
                 <Input 
                    placeholder={`Reply to ${currentStory.user.name}...`}
                    className="bg-black/50 border-white/50 rounded-full text-white placeholder:text-gray-300"
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                 />
                 {reply && (
                    <Button type="submit" variant="ghost" size="icon" className="text-white">
                        <Send />
                    </Button>
                 )}
               </form>
            )}
            {!isOwner && (
                <GiftingDialog currentUser={currentUser} creator={currentStory.user}>
                     <button className="text-3xl hover:scale-125 transition-transform">
                        <Gift className="h-7 w-7"/>
                     </button>
                </GiftingDialog>
            )}
           {['❤️', '😂', '🔥', '😮'].map(emoji => (
             <button key={emoji} onClick={() => handleReaction(emoji)} className="text-2xl hover:scale-125 transition-transform">
               {emoji}
             </button>
           ))}
        </div>
      </div>

      {/* Navigation Areas */}
       <div className="absolute inset-y-0 left-0 w-1/3 z-10" onClick={(e) => { e.stopPropagation(); handlePrevPage(); }} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} />
       <div className="absolute inset-y-0 right-0 w-1/3 z-10" onClick={(e) => { e.stopPropagation(); handleNextPage(); }} onPointerDown={(e) => e.stopPropagation()} onPointerUp={(e) => e.stopPropagation()} />
      
    </motion.div>
  );
}


function ViewersDialog({ viewers, count, children }: { viewers: User[], count: number, children: React.ReactNode }) {
    if (count === 0) return null;
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-md bg-black/80 border-gray-700 text-white">
                <DialogHeader>
                    <DialogTitle>{count} Views</DialogTitle>
                </DialogHeader>
                 <ScrollArea className="h-96">
                    {viewers.length === 0 ? (
                        <div className="flex items-center justify-center h-full text-muted-foreground">
                            <p>No viewers to show.</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4 p-4">
                            {viewers.map(user => (
                                <div key={user.id} className="flex items-center gap-4">
                                    <Link href={`/profile/${user.username}`}>
                                        <UserAvatar user={user} />
                                    </Link>
                                    <div className="flex-1">
                                        <Link href={`/profile/${user.username}`} className="hover:underline">
                                            <p className="font-semibold">{user.name}</p>
                                        </Link>
                                        <p className="text-sm text-gray-400">@{user.username}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
