
'use client';

import Image from 'next/image';
import { MoreHorizontal, Play } from 'lucide-react';
import { useMusicPlayer } from './music-player-provider';
import type { Song } from '@/lib/data';

interface SongListItemProps {
  song: Song;
  playlist?: Song[];
  index: number;
}

export function SongListItem({ song, playlist, index }: SongListItemProps) {
  const { playSong, currentSong, isPlaying } = useMusicPlayer();
  const isActive = currentSong?.id === song.id;

  const handlePlay = () => {
    // Start playing the new song. If a playlist is provided, play it in that context.
    // Otherwise, play it as a single track.
    playSong(song, playlist);
  };

  return (
    <div className="flex items-center gap-4 p-2 rounded-md hover:bg-accent group">
      <div className="w-6 text-center text-muted-foreground font-mono text-sm">
        {isActive && isPlaying ? (
            <Play className="h-4 w-4 text-primary animate-pulse" />
        ) : (
            <span className="group-hover:hidden">{index + 1}</span>
        )}
        <button onClick={handlePlay} className="hidden group-hover:block">
            <Play className="h-4 w-4" />
        </button>
      </div>
      <div className="flex-1 overflow-hidden">
        <p className={`font-semibold truncate ${isActive ? 'text-primary' : ''}`}>
          {song.title}
        </p>
        <p className="text-sm text-muted-foreground truncate">{song.artist.name}</p>
      </div>
      <div className="text-sm text-muted-foreground font-mono">{song.duration}</div>
      <button className="p-2 text-muted-foreground hover:text-foreground">
        <MoreHorizontal className="h-5 w-5" />
      </button>
    </div>
  );
}
