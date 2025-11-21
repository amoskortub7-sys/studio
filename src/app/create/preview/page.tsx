'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, User, MapPin, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { UserAvatar } from '@/components/user-avatar';
import { useToast } from '@/hooks/use-toast';
import { mockUsers } from '@/lib/data';

export default function VideoPreviewPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [videoSrc, setVideoSrc] = React.useState<string | null>(null);

  React.useEffect(() => {
    const src = sessionStorage.getItem('video-preview');
    if (src) {
      setVideoSrc(src);
    } else {
      // If no video is found, go back to create page
      router.replace('/create/video');
    }

    // Clean up session storage only when the component unmounts
    return () => {
      const currentSrc = sessionStorage.getItem('video-preview');
      if (currentSrc) {
        URL.revokeObjectURL(currentSrc);
        sessionStorage.removeItem('video-preview');
      }
    };
  }, [router]);

  const handlePost = () => {
    toast({
      title: 'Video Posted!',
      description: 'Your video is now live.',
    });
    // Manually clear storage before navigating away
    sessionStorage.removeItem('video-preview');
    if (videoSrc) {
        URL.revokeObjectURL(videoSrc);
    }
    router.push('/');
  };
  
  const handleBack = () => {
     if (videoSrc) {
        URL.revokeObjectURL(videoSrc);
        sessionStorage.removeItem('video-preview');
    }
    router.back();
  }

  if (!videoSrc) {
    return null; // Or a loading state
  }

  return (
    <div className="h-screen w-screen bg-black text-white flex">
      {/* Video Preview */}
      <div className="relative flex-1">
        <video src={videoSrc} className="w-full h-full object-cover" autoPlay loop muted playsInline />
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-4 left-4 z-10 rounded-full bg-black/50 hover:bg-black/70"
          onClick={handleBack}
        >
          <ArrowLeft />
        </Button>
      </div>

      {/* Editing & Posting Sidebar */}
      <div className="w-full md:w-96 bg-background text-foreground flex flex-col">
        <header className="p-4 border-b">
          <h2 className="text-xl font-bold">New Post</h2>
        </header>
        <div className="flex-1 p-4 space-y-4 overflow-y-auto">
          <div className="flex items-start gap-3">
            <UserAvatar user={mockUsers[0]} />
            <Textarea
              placeholder="Write a caption..."
              className="flex-1 bg-transparent border-0 focus-visible:ring-0 text-base"
              rows={4}
            />
          </div>
          <div className="space-y-2">
            <PreviewButton icon={User} label="Tag people" />
            <PreviewButton icon={MapPin} label="Add location" />
            <PreviewButton icon={Music} label="Add sound" />
          </div>
        </div>
        <footer className="p-4 border-t">
          <Button onClick={handlePost} className="w-full" size="lg">
            Post
          </Button>
        </footer>
      </div>
    </div>
  );
}

function PreviewButton({ icon: Icon, label }: { icon: React.ElementType, label: string }) {
  return (
    <Button variant="outline" className="w-full justify-start text-left h-12">
      <Icon className="mr-3 h-5 w-5 text-muted-foreground" />
      <span className="font-normal">{label}</span>
    </Button>
  );
}
