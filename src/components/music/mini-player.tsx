
'use client';

import Image from 'next/image';
import {
  Play,
  Pause,
  SkipForward,
  Heart,
} from 'lucide-react';
import { useMusicPlayer } from './music-player-provider';
import { Progress } from '../ui/progress';

export function MiniPlayer() {
  const {
    currentSong,
    isPlaying,
    togglePlay,
    playNext,
    trackProgress,
    setPlayerState,
  } = useMusicPlayer();

  if (!currentSong) return null;

  const openFullScreenPlayer = () => {
    setPlayerState({ isFullScreen: true });
  }

  return (
    <div
      className="fixed bottom-16 left-0 right-0 z-20 h-20 bg-background/95 backdrop-blur-sm border-t"
      onClick={openFullScreenPlayer}
    >
      <div className="relative h-full">
        <div className="flex items-center h-full p-2 gap-3">
          <Image
            src={currentSong.album.cover.imageUrl}
            alt={currentSong.album.title}
            width={56}
            height={56}
            className="rounded-md"
          />
          <div className="flex-1 overflow-hidden">
            <p className="font-semibold truncate">{currentSong.title}</p>
            <p className="text-sm text-muted-foreground truncate">{currentSong.artist.name}</p>
          </div>
          <div className="flex items-center gap-2 pr-2">
            <button className="p-2 rounded-full hover:bg-accent">
                <Heart className="h-6 w-6" />
            </button>
             <button onClick={(e) => {e.stopPropagation(); togglePlay();}} className="p-2 rounded-full hover:bg-accent">
                {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
            </button>
             <button onClick={(e) => {e.stopPropagation(); playNext();}} className="p-2 rounded-full hover:bg-accent">
                <SkipForward className="h-6 w-6" />
            </button>
          </div>
        </div>
        <Progress value={trackProgress} className="absolute bottom-0 h-1 rounded-none"/>
      </div>
    </div>
  );
}
