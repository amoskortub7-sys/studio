

'use client';

import Image from 'next/image';
import { MoreHorizontal, Play, Plus, Download } from 'lucide-react';
import { useMusicPlayer } from './music-player-provider';
import type { Song } from '@/lib/data';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { VerifiedBadge } from '../verified-badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import { AddToPlaylistDialog } from './add-to-playlist-dialog';

interface SongListItemProps {
  song: Song;
  playlist?: Song[];
  index: number;
}

export function SongListItem({ song, playlist, index }: SongListItemProps) {
  const { playSong, currentSong, isPlaying, setPlayerState } = useMusicPlayer();
  const isActive = currentSong?.id === song.id;
  const { toast } = useToast();

  const handlePlay = () => {
    playSong(song, playlist);
  };
  
  const handleDownload = () => {
    const downloadLogic = () => {
      const link = document.createElement('a');
      link.href = song.src;
      link.download = `${song.title}.mp3`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: 'Download started!' });
    };

    setPlayerState({
      interstitialRequest: {
        duration: 15,
        onComplete: downloadLogic,
      }
    });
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
        <p className={cn("font-semibold truncate", isActive && "text-primary")}>
          {song.title}
        </p>
        <p className="text-sm text-muted-foreground truncate inline-flex items-center">
            {song.artist.name}
            <VerifiedBadge user={song.artist} />
        </p>
      </div>
      <div className="text-sm text-muted-foreground font-mono">{song.duration}</div>
      <div className="flex items-center">
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button className="p-2 text-muted-foreground hover:text-foreground">
                    <MoreHorizontal className="h-5 w-5" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <AddToPlaylistDialog song={song}>
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        <Plus className="mr-2 h-4 w-4"/> Add to Playlist
                    </DropdownMenuItem>
                </AddToPlaylistDialog>
                <DropdownMenuItem onSelect={handleDownload}>
                    <Download className="mr-2 h-4 w-4"/> Download
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
