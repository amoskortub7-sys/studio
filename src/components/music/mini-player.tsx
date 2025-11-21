
'use client';

import Image from 'next/image';
import {
  Play,
  Pause,
  SkipForward,
  Heart,
  X,
} from 'lucide-react';
import { useMusicPlayer } from './music-player-provider';
import { Progress } from '../ui/progress';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

export function MiniPlayer() {
  const {
    currentSong,
    isPlaying,
    isLiked,
    togglePlay,
    playNext,
    toggleLike,
    trackProgress,
    setPlayerState,
    stopAndClearPlayer,
  } = useMusicPlayer();
  
  const isMobile = useIsMobile();

  if (!currentSong) return null;

  const openFullScreenPlayer = () => {
    setPlayerState({ isFullScreen: true });
  };
  
  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleLike(currentSong.id);
  }

  return (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-40 bg-background/95 backdrop-blur-sm border-t cursor-pointer",
        isMobile ? "h-20" : "bottom-0 left-64 h-24" // Adjust for desktop sidebar
      )}
      onClick={openFullScreenPlayer}
    >
      <div className="relative h-full">
        <div className="flex items-center h-full p-2 sm:p-4 gap-3">
          <Image
            src={currentSong.album.cover.imageUrl}
            alt={currentSong.album.title}
            width={isMobile ? 56 : 64}
            height={isMobile ? 56 : 64}
            className="rounded-md"
          />
          <div className="flex-1 overflow-hidden">
            <p className="font-semibold truncate">{currentSong.title}</p>
            <p className="text-sm text-muted-foreground truncate">{currentSong.artist.name}</p>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 pr-2">
            <button onClick={handleLike} className="p-2 rounded-full hover:bg-accent">
                <Heart className={cn("h-6 w-6", isLiked(currentSong.id) && "fill-red-500 text-red-500")} />
            </button>
             <button onClick={(e) => {e.stopPropagation(); togglePlay();}} className="p-2 rounded-full hover:bg-accent">
                {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
            </button>
             <button onClick={(e) => {e.stopPropagation(); playNext();}} className="p-2 rounded-full hover:bg-accent hidden sm:block">
                <SkipForward className="h-6 w-6" />
            </button>
            <button onClick={(e) => {e.stopPropagation(); stopAndClearPlayer();}} className="p-2 rounded-full hover:bg-accent">
                <X className="h-6 w-6" />
            </button>
          </div>
        </div>
        <Progress value={trackProgress} className="absolute bottom-0 h-1 rounded-none"/>
      </div>
    </div>
  );
}
