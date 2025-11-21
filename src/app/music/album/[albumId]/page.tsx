
'use client';

import * as React from 'react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { mockAlbums, mockPlaylists } from '@/lib/data';
import { PlayCircle, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SongListItem } from '@/components/music/song-list-item';
import { useMusicPlayer } from '@/components/music/music-player-provider';

export default function AlbumPage({ params }: { params: Promise<{ albumId: string }> }) {
  const { playSong } = useMusicPlayer();
  const { albumId } = React.use(params);
  const album = mockAlbums.find((a) => a.id === albumId);

  if (!album) {
    notFound();
  }

  const handlePlayAlbum = () => {
    if (album.songs.length > 0) {
      playSong(album.songs[0], album.songs);
    }
  };

  return (
    <div className="container mx-auto max-w-5xl py-4 sm:py-6">
        <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 shrink-0">
                <Image
                    src={album.cover.imageUrl}
                    alt={album.title}
                    fill
                    className="rounded-lg object-cover shadow-lg"
                />
            </div>
            <div className="text-center sm:text-left">
                <p className="text-sm uppercase text-muted-foreground font-bold">Album</p>
                <h1 className="font-headline text-4xl sm:text-6xl font-extrabold mt-2">{album.title}</h1>
                <p className="text-lg text-muted-foreground mt-4">
                    By <span className="font-semibold text-foreground">{album.artist.name}</span>
                </p>
            </div>
        </div>

        <div className="flex items-center gap-4 my-8">
            <Button size="lg" className="rounded-full px-6 gap-2" onClick={handlePlayAlbum}>
                <PlayCircle className="h-6 w-6"/>
                Play
            </Button>
             <Button size="lg" variant="secondary" className="rounded-full px-6 gap-2">
                <Shuffle className="h-6 w-6"/>
                Shuffle
            </Button>
        </div>

        <div className="flex flex-col">
            {album.songs.map((song, index) => (
                <SongListItem key={song.id} song={song} playlist={album.songs} index={index} />
            ))}
        </div>
    </div>
  );
}
