
'use client';

import * as React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '../ui/dialog';
import { ScrollArea } from '../ui/scroll-area';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';
import { type Song, type Playlist } from '@/lib/data';
import { AppContext } from '@/context/app-context';
import { getPlaylistsForUser, addSongToPlaylist } from '@/services/musicService';
import { Loader2, Music, PlusCircle } from 'lucide-react';
import Image from 'next/image';
import { CreatePlaylistDialog } from './create-playlist-dialog';

interface AddToPlaylistDialogProps {
  song: Song;
  children: React.ReactNode;
}

export function AddToPlaylistDialog({ song, children }: AddToPlaylistDialogProps) {
  const [playlists, setPlaylists] = React.useState<Playlist[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isOpen, setIsOpen] = React.useState(false);
  const appContext = React.useContext(AppContext);
  const { toast } = useToast();

  React.useEffect(() => {
    if (isOpen && appContext?.currentUser) {
      setIsLoading(true);
      getPlaylistsForUser(appContext.currentUser.id)
        .then(setPlaylists)
        .catch(() => toast({ variant: 'destructive', title: 'Could not load your playlists.' }))
        .finally(() => setIsLoading(false));
    }
  }, [isOpen, appContext?.currentUser, toast]);
  
  const handleAddToPlaylist = async (playlistId: string) => {
    try {
        await addSongToPlaylist(playlistId, song);
        const playlist = playlists.find(p => p.id === playlistId);
        toast({
            title: `Added to ${playlist?.title}`,
            description: `"${song.title}" has been added to your playlist.`,
        });
        setIsOpen(false);
    } catch(e) {
        toast({ variant: 'destructive', title: 'Could not add song to playlist.' });
    }
  }

  const handlePlaylistCreated = (newPlaylist: Playlist) => {
    setPlaylists(prev => [newPlaylist, ...prev]);
  };


  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add to Playlist</DialogTitle>
        </DialogHeader>
        <div className="py-4">
            <CreatePlaylistDialog onPlaylistCreated={handlePlaylistCreated}>
                <Button variant="outline" className="w-full mb-4">
                    <PlusCircle className="mr-2 h-4 w-4"/> New Playlist
                </Button>
            </CreatePlaylistDialog>
            <ScrollArea className="h-72 -mx-6">
                <div className="px-6 space-y-2">
                {isLoading ? (
                    <Loader2 className="mx-auto animate-spin" />
                ) : playlists.length > 0 ? (
                    playlists.map(playlist => (
                        <button
                            key={playlist.id}
                            className="flex w-full items-center gap-3 p-2 rounded-lg text-left hover:bg-accent"
                            onClick={() => handleAddToPlaylist(playlist.id)}
                        >
                            <div className="relative w-12 h-12 shrink-0 rounded-md overflow-hidden bg-secondary">
                                {playlist.cover ? (
                                    <Image src={playlist.cover.imageUrl} alt={playlist.title} fill className="object-cover"/>
                                ) : (
                                    <Music className="w-6 h-6 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-muted-foreground"/>
                                )}
                            </div>
                            <div className="flex-1 overflow-hidden">
                                <p className="font-semibold truncate">{playlist.title}</p>
                                <p className="text-xs text-muted-foreground">{playlist.songs?.length || 0} songs</p>
                            </div>
                        </button>
                    ))
                ) : (
                    <p className="text-center text-sm text-muted-foreground py-8">You have no playlists. Create one to get started.</p>
                )}
                </div>
            </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}
