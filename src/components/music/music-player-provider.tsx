
'use client';

import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import type { Song } from '@/lib/data';
import { NowPlaying } from './now-playing';

interface MusicPlayerState {
  currentSong: Song | null;
  playlist: Song[];
  isPlaying: boolean;
  isFullScreen: boolean;
  trackProgress: number;
}

interface MusicPlayerContextType extends MusicPlayerState {
  playSong: (song: Song, playlist?: Song[]) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrev: () => void;
  setPlayerState: (state: Partial<MusicPlayerState>) => void;
  seek: (progress: number) => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextType | undefined>(undefined);

export const MusicPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<MusicPlayerState>({
    currentSong: null,
    playlist: [],
    isPlaying: false,
    isFullScreen: false,
    trackProgress: 0,
  });

  const audioRef = useRef<HTMLAudioElement>(null);

  const setPlayerState = (newState: Partial<MusicPlayerState>) => {
    setState(prevState => ({ ...prevState, ...newState }));
  };
  
  // Audio playback effects
  useEffect(() => {
    if (typeof window !== "undefined" && !audioRef.current) {
      // @ts-ignore
      audioRef.current = new Audio();
    }
  }, []);
  
  useEffect(() => {
    if (state.isPlaying && audioRef.current) {
        audioRef.current.play().catch(e => console.error("Error playing audio:", e));
    } else if (audioRef.current) {
        audioRef.current.pause();
    }
  }, [state.isPlaying, state.currentSong]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      if (audio.duration) {
        setPlayerState({ trackProgress: (audio.currentTime / audio.duration) * 100 });
      }
    };

    const handleEnded = () => playNext();

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [state.currentSong, state.playlist]);


  const playSong = (song: Song, playlist?: Song[]) => {
    if (audioRef.current) {
        audioRef.current.src = song.src;
    }
    setPlayerState({ 
        currentSong: song,
        playlist: playlist || [song],
        isPlaying: true,
    });
  };

  const togglePlay = () => {
    if (!state.currentSong) return;
    setPlayerState({ isPlaying: !state.isPlaying });
  };
  
  const playNext = () => {
    if (!state.currentSong || state.playlist.length === 0) return;
    const currentIndex = state.playlist.findIndex(s => s.id === state.currentSong?.id);
    const nextIndex = (currentIndex + 1) % state.playlist.length;
    playSong(state.playlist[nextIndex], state.playlist);
  };

  const playPrev = () => {
    if (!state.currentSong || state.playlist.length === 0) return;
     if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    const currentIndex = state.playlist.findIndex(s => s.id === state.currentSong?.id);
    const prevIndex = (currentIndex - 1 + state.playlist.length) % state.playlist.length;
    playSong(state.playlist[prevIndex], state.playlist);
  };
  
  const seek = (progress: number) => {
    if (audioRef.current && state.currentSong) {
        const newTime = (progress / 100) * audioRef.current.duration;
        if (!isNaN(newTime)) {
            audioRef.current.currentTime = newTime;
        }
    }
  }

  return (
    <MusicPlayerContext.Provider value={{ ...state, playSong, togglePlay, playNext, playPrev, setPlayerState, seek }}>
      {children}
      {state.isFullScreen && <NowPlaying />}
    </MusicPlayerContext.Provider>
  );
};

export const useMusicPlayer = (): MusicPlayerContextType => {
  const context = useContext(MusicPlayerContext);
  if (context === undefined) {
    throw new Error('useMusicPlayer must be used within a MusicPlayerProvider');
  }
  return context;
};
