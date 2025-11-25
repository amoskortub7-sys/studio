'use client';

import * as React from 'react';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { mockAlbums, mockUsers, allMockSongs } from '@/lib/data';
import { PlayCircle, Shuffle, Gift, Download, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SongListItem } from '@/components/music/song-list-item';
import { useMusicPlayer } from '@/components/music/music-player-provider';
import { GiftingDialog } from '@/components/gifting-dialog';
import { SupportDialog } from '@/components/support-dialog';
import { isTippingEligible } from '@/lib/utils';
import { VerifiedBadge } from '@/components/verified-badge';

export default function AlbumPage({ params }: { params: Promise<{ albumId: string }> }) {
  const { playSong, downloadPlaylist } = useMusicPlayer();
  const { albumId } = React.use(params);
  const currentUser = mockUsers[0];
  const album = mockAlbums.find((a) => a.id === albumId);

  if (!album) {
    notFound();
  }

  const handlePlayAlbum = () => {
    if (album.songs.length > 0) {
      playSong(album.songs[0], album.songs);
    }
  };
  
  const handleDownloadAlbum = () => {
    if (album.songs.length > 0) {
      downloadPlaylist(album.songs);
    }
  }

  const creator = album.artist;
  const isOwnAlbum = creator?.id === currentUser.id;
  const canBeTipped = isTippingEligible(creator, allMockSongs);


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
                <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-extrabold mt-2 break-words">{album.title}</h1>
                <p className="text-lg text-muted-foreground mt-4 inline-flex items-center">
                    By <span className="font-semibold text-foreground ml-1">{album.artist.name}</span>
                    {album.artist.isVerified && <VerifiedBadge />}
                </p>
            </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 my-8">
            <Button size="lg" className="rounded-full px-6 gap-2" onClick={handlePlayAlbum}>
                <PlayCircle className="h-6 w-6"/>
                Play
            </Button>
             <Button size="lg" variant="secondary" className="rounded-full px-6 gap-2">
                <Shuffle className="h-6 w-6"/>
                Shuffle
            </Button>
            <Button size="lg" variant="secondary" className="rounded-full px-6 gap-2" onClick={handleDownloadAlbum}>
                <Download className="h-6 w-6"/>
                Download
            </Button>
             {creator && !isOwnAlbum && (
                <GiftingDialog currentUser={currentUser} creator={creator}>
                    <Button size="lg" variant="secondary" className="rounded-full px-6 gap-2">
                        <Gift className="h-6 w-6"/>
                        Gift
                    </Button>
                </GiftingDialog>
            )}
             {creator && !isOwnAlbum && canBeTipped && (
                <SupportDialog currentUser={currentUser} creator={creator}>
                    <Button size="lg" variant="secondary" className="rounded-full px-6 gap-2 bg-amber-400/20 text-amber-600 hover:bg-amber-400/30">
                        <Heart className="h-6 w-6"/>
                        Support
                    </Button>
                </SupportDialog>
            )}
        </div>

        <div className="flex flex-col">
            {album.songs.map((song, index) => (
                <SongListItem key={song.id} song={song} playlist={album.songs} index={index} />
            ))}
        </div>
    </div>
  );
}
