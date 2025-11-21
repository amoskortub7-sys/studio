
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Music,
  Settings,
  Sticker,
  Crop,
  Clapperboard,
  Type,
  Sparkles,
  Blend,
  Plus,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { UserAvatar } from '@/components/user-avatar';
import { mockUsers } from '@/lib/data';

export default function CreatePreviewPage() {
  const router = useRouter();
  const { toast } = useToast();
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [videoSrc, setVideoSrc] = React.useState<string | null>(null);

  React.useEffect(() => {
    const videoData = sessionStorage.getItem('videoToPreview');
    if (videoData) {
      setVideoSrc(videoData);
    } else {
      // If no video data is found, redirect to the creation page
      router.replace('/create/video');
    }

    // Cleanup function to remove the item from session storage when the user navigates away
    return () => {
      sessionStorage.removeItem('videoToPreview');
    };
  }, [router]);
  
  const handlePost = () => {
    // In a real app, this would involve uploading the video and any edits.
    toast({
        title: "Video Posted!",
        description: "Your video is now live.",
    });

    // Navigate to home after posting
    router.push('/');
  }

  const handleAddToStory = () => {
     toast({
        title: "Added to Story!",
        description: "Your video has been added to your story.",
    });
     router.push('/');
  }

  if (!videoSrc) {
    return (
      <div className="h-screen w-screen bg-black flex items-center justify-center text-white">
        <p>Loading preview...</p>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen bg-black text-white flex flex-col">
      {/* Video Preview */}
      <video ref={videoRef} src={videoSrc} className="w-full h-full object-cover" autoPlay muted loop playsInline />

      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4">
        <Button variant="ghost" size="icon" className="rounded-full bg-black/30" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <Button variant="secondary" className="rounded-full bg-black/50 text-white">
          <Music className="mr-2 h-4 w-4" /> Add sound
        </Button>
        <div />
      </header>

      {/* Right Sidebar Controls */}
      <aside className="absolute top-1/4 right-4 z-10 flex flex-col gap-6">
        <IconButton icon={Settings} />
        <IconButton icon={Sticker} />
        <IconButton icon={Crop} />
        <IconButton icon={Clapperboard} />
        <IconButton icon={Type} />
        <IconButton icon={Sparkles} />
        <IconButton icon={Blend} />
        <IconButton icon={Plus} />
        <IconButton icon={ChevronDown} />
      </aside>

      {/* Bottom Controls */}
      <footer className="absolute bottom-0 left-0 right-0 z-10 p-4">
        <div className="flex items-center justify-between gap-4">
            <Button variant="outline" className="w-1/2 bg-white/90 text-black" onClick={handleAddToStory}>
                <UserAvatar user={mockUsers[0]} className="w-6 h-6 mr-2" />
                Your Story
            </Button>
            <Button className="w-1/2 bg-primary" onClick={handlePost}>Next</Button>
        </div>
      </footer>
    </div>
  );
}

function IconButton({ icon: Icon, ...props }: { icon: React.ElementType } & React.ComponentProps<'button'>) {
  return (
    <button className="flex flex-col items-center gap-1 text-xs text-white" {...props}>
      <Icon className="h-7 w-7 drop-shadow-md" />
    </button>
  );
}
