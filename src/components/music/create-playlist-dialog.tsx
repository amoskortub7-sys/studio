

'use client';

import * as React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose, DialogDescription, DialogFooter } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { AppContext } from '@/context/app-context';
import { createPlaylist } from '@/services/musicService';
import type { Playlist } from '@/lib/data';
import { Loader2 } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { toggleSavePlaylist } from '@/services/userService';

interface CreatePlaylistDialogProps {
  onPlaylistCreated: (playlist: Playlist) => void;
  children: React.ReactNode;
}

export function CreatePlaylistDialog({ onPlaylistCreated, children }: CreatePlaylistDialogProps) {
  const [title, setTitle] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [isOpen, setIsOpen] = React.useState(false);

  const appContext = React.useContext(AppContext);
  const { toast } = useToast();

  const handleCreate = async () => {
    if (!appContext?.currentUser) {
        toast({ variant: 'destructive', title: 'You must be logged in.' });
        return;
    }
    if (!title.trim()) {
      toast({ variant: 'destructive', title: 'Playlist title cannot be empty.' });
      return;
    }
    setIsLoading(true);
    try {
      const playlistData = {
        title,
        description,
        createdBy: appContext.currentUser.id,
        cover: PlaceHolderImages.find(p => p.id === 'playlist-1')!
      };
      const newPlaylistId = await createPlaylist(playlistData);
      
      // Also add to user's saved playlists
      await toggleSavePlaylist(appContext.currentUser.id, newPlaylistId, true);
      
      const newSavedPlaylistIds = [...(appContext.currentUser.savedPlaylistIds || []), newPlaylistId];
      appContext.setCurrentUser({ ...appContext.currentUser, savedPlaylistIds: newSavedPlaylistIds });

      onPlaylistCreated({ ...playlistData, id: newPlaylistId, songs: [] });
      toast({ title: 'Playlist created!', description: `"${title}" has been added to your library.`});
      setTitle('');
      setDescription('');
      setIsOpen(false);
    } catch (e) {
      toast({ variant: 'destructive', title: 'Could not create playlist.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Playlist</DialogTitle>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Playlist Name</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g., Chill Vibes" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea id="description" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Give your playlist a description" />
          </div>
        </div>
        <DialogFooter>
            <DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose>
            <Button onClick={handleCreate} disabled={isLoading || !title.trim()}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                Create Playlist
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
