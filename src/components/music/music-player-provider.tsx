
'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import type { Song } from '@/lib/data';
import { NowPlaying } from './now-playing';
import { InterstitialAd } from './interstitial-ad';

type RepeatMode = 'off' | 'playlist' | 'song';

interface MusicPlayerState {
  currentSong: Song | null;
  playlist: Song[];
  isPlaying: boolean;
  isFullScreen: boolean;
  isShuffled: boolean;
  repeatMode: RepeatMode;
  likedSongs: Set<string>;
  trackProgress: number;
  interactionCount: number;
  showInterstitial: boolean;
}

interface MusicPlayerContextType extends MusicPlayerState {
  playSong: (song: Song, playlist?: Song[]) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrev: () => void;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
  toggleLike: (songId: string) => void;
  isLiked: (songId: string) => boolean;
  setPlayerState: (state: Partial<MusicPlayerState>) => void;
  seek: (progress: number) => void;
  stopAndClearPlayer: () => void;
  incrementInteraction: () => void;
  triggerInterstitial: () => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextType | undefined>(undefined);

const initialState: MusicPlayerState = {
  currentSong: null,
  playlist: [],
  isPlaying: false,
  isFullScreen: false,
  isShuffled: false,
  repeatMode: 'off',
  likedSongs: new Set(),
  trackProgress: 0,
  interactionCount: 0,
  showInterstitial: false,
};

const AD_TRIGGER_COUNT = 6;

export const MusicPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<MusicPlayerState>(initialState);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const originalPlaylistRef = useRef<Song[]>([]);

  const setPlayerState = (newState: Partial<MusicPlayerState>) => {
    setState(prevState => ({ ...prevState, ...newState }));
  };
  
  useEffect(() => {
    if (typeof window !== "undefined" && !audioRef.current) {
      audioRef.current = new Audio();
    }
  }, []);
  
  useEffect(() => {
    if (state.isPlaying && audioRef.current && state.currentSong) {
        if(audioRef.current.src !== state.currentSong.src) {
             audioRef.current.src = state.currentSong.src;
        }
        audioRef.current.play().catch(e => console.error("Error playing audio:", e));
    } else if (audioRef.current) {
        audioRef.current.pause();
    }
  }, [state.isPlaying, state.currentSong]);

  const incrementInteraction = useCallback(() => {
    const newCount = state.interactionCount + 1;
    if (newCount >= AD_TRIGGER_COUNT) {
      setPlayerState({ showInterstitial: true, interactionCount: 0 });
    } else {
      setPlayerState({ interactionCount: newCount });
    }
  }, [state.interactionCount]);

  const triggerInterstitial = () => {
    setPlayerState({ showInterstitial: true, interactionCount: 0 });
  };

  const playSong = useCallback((song: Song, playlist?: Song[]) => {
    const newPlaylist = playlist || [song];
    originalPlaylistRef.current = newPlaylist;

    incrementInteraction();

    setPlayerState({ 
        currentSong: song,
        playlist: state.isShuffled ? shuffleArray([...newPlaylist]) : newPlaylist,
        isPlaying: true,
    });
  }, [state.isShuffled, incrementInteraction]);

  const playNext = useCallback(() => {
    if (!state.currentSong || state.playlist.length === 0) return;
    const currentIndex = state.playlist.findIndex(s => s.id === state.currentSong?.id);
    let nextIndex = (currentIndex + 1);
    if (nextIndex >= state.playlist.length) {
      if (state.repeatMode === 'playlist') {
        nextIndex = 0;
      } else {
        setPlayerState({ isPlaying: false });
        return;
      }
    }
    playSong(state.playlist[nextIndex], originalPlaylistRef.current);
  }, [state.currentSong, state.playlist, playSong, state.repeatMode]);


  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      if (audio.duration) {
        setPlayerState({ trackProgress: (audio.currentTime / audio.duration) * 100 });
      }
    };

    const handleEnded = () => {
        if (state.repeatMode === 'song') {
            audio.currentTime = 0;
            audio.play();
        } else {
            playNext();
        }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
    };
  }, [state.currentSong, state.playlist, state.repeatMode, playNext]);


  const togglePlay = () => {
    if (!state.currentSong) return;
    setPlayerState({ isPlaying: !state.isPlaying });
  };
  
  const playPrev = () => {
    if (!state.currentSong || state.playlist.length === 0) return;
     if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    const currentIndex = state.playlist.findIndex(s => s.id === state.currentSong?.id);
    const prevIndex = (currentIndex - 1 + state.playlist.length) % state.playlist.length;
    playSong(state.playlist[prevIndex], originalPlaylistRef.current);
  };
  
  const seek = (progress: number) => {
    if (audioRef.current && state.currentSong) {
        const newTime = (progress / 100) * audioRef.current.duration;
        if (!isNaN(newTime)) {
            audioRef.current.currentTime = newTime;
        }
    }
  };

  const shuffleArray = (array: Song[]) => {
    let currentIndex = array.length, randomIndex;
    while (currentIndex !== 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;
      [array[currentIndex], array[randomIndex]] = [
        array[randomIndex], array[currentIndex]];
    }
    return array;
  }

  const toggleShuffle = () => {
    const isShuffled = !state.isShuffled;
    setPlayerState({
        isShuffled,
        playlist: isShuffled
            ? shuffleArray([...originalPlaylistRef.current])
            : originalPlaylistRef.current,
    });
  };

  const toggleRepeat = () => {
    const modes: RepeatMode[] = ['off', 'playlist', 'song'];
    const currentModeIndex = modes.indexOf(state.repeatMode);
    const nextModeIndex = (currentModeIndex + 1) % modes.length;
    setPlayerState({ repeatMode: modes[nextModeIndex] });
  };

  const toggleLike = (songId: string) => {
    const newLikedSongs = new Set(state.likedSongs);
    if (newLikedSongs.has(songId)) {
        newLikedSongs.delete(songId);
    } else {
        newLikedSongs.add(songId);
    }
    setPlayerState({ likedSongs: newLikedSongs });
  };
  
  const isLiked = (songId: string) => state.likedSongs.has(songId);
  
  const stopAndClearPlayer = () => {
    if(audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
    }
    setState(initialState);
  }

  return (
    <MusicPlayerContext.Provider value={{ ...state, playSong, togglePlay, playNext, playPrev, toggleShuffle, toggleRepeat, toggleLike, isLiked, setPlayerState, seek, stopAndClearPlayer, incrementInteraction, triggerInterstitial }}>
      {children}
      {state.isFullScreen && <NowPlaying />}
      {state.showInterstitial && <InterstitialAd onClose={() => setPlayerState({ showInterstitial: false })} />}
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

    