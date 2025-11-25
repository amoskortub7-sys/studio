

import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import type { User, Song } from "./data";
import { differenceInDays } from "date-fns";


export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1).replace(/\.0$/, '') + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'K';
  }
  return num.toString();
}

export function formatTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

export function parseDurationToSeconds(duration: string): number {
  if (!duration) return 0;
  const parts = duration.split(':').map(Number);
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 0; // fallback
}

export function isTippingEligible(creator: User, songs: Song[]): boolean {
  if (!creator) return false;

  const accountAge = differenceInDays(new Date(), creator.createdAt);
  
  const creatorSongs = songs.filter(s => s.artist.id === creator.id);
  const tenSongsWith5kPlays = creatorSongs.filter(s => s.streams >= 5000).length >= 10;
  
  const totalDownloads = creatorSongs.reduce((sum, song) => sum + song.downloads, 0);

  const hasFollowers = creator.followers >= 10000;
  const hasAccountAge = accountAge >= 60;
  const hasContentPerformance = tenSongsWith5kPlays || totalDownloads >= 1000;

  return hasFollowers && hasAccountAge && hasContentPerformance;
}
