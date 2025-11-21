
'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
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
  X,
  Smile,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { UserAvatar } from '@/components/user-avatar';
import { mockUsers, mockStories, Story, StoryPage } from '@/lib/data';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface TextOverlay {
  id: number;
  content: string;
  color: string;
}

interface StickerOverlay {
    id: number;
    content: string;
}

const textColors = ['#FFFFFF', '#000000', '#FF3B30', '#FF9500', '#FFCC00', '#4CD964', '#5AC8FA', '#007AFF', '#5856D6'];
const stickerList = ['😂', '❤️', '🔥', '🎉', '🤯', '👍', '😎', '💯', '✨', '🙏', '🙌', '😘'];


export default function CreatePreviewPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const videoSrc = searchParams.get('videoUrl');

  const [texts, setTexts] = React.useState<TextOverlay[]>([]);
  const [stickers, setStickers] = React.useState<StickerOverlay[]>([]);


  React.useEffect(() => {
    if (!videoSrc) {
      router.replace('/create/video');
      return;
    }
  }, [videoSrc, router]);

  // Cleanup object URL on unmount
  React.useEffect(() => {
    return () => {
      if (videoSrc) {
        URL.revokeObjectURL(videoSrc);
      }
    };
  }, [videoSrc]);


  const handleAddText = (content: string, color: string) => {
    setTexts([...texts, { id: Date.now(), content, color }]);
  };
  
  const removeText = (id: number) => {
    setTexts(texts.filter(t => t.id !== id));
  }
  
  const handleAddSticker = (content: string) => {
      setStickers([...stickers, { id: Date.now(), content }]);
  }

  const removeSticker = (id: number) => {
      setStickers(stickers.filter(s => s.id !== id));
  }


  const handlePost = () => {
    toast({
        title: "Video Posted!",
        description: "Your video is now live.",
    });
    router.push('/');
  }

  const handleAddToStory = () => {
     if (!videoSrc) return;

    const currentUser = mockUsers[0];
    const newStoryPage: StoryPage = {
      id: `page-${Date.now()}`,
      // Since the video is a blob URL, we can't easily use it as an image.
      // We'll use the user's avatar as a placeholder thumbnail.
      // In a real app, we'd generate a thumbnail from the video.
      image: currentUser.avatar,
      video: videoSrc,
      duration: 10, 
    };

    const newStory: Story = {
      id: `story-${Date.now()}`,
      user: currentUser,
      createdAt: 'Just now',
      pages: [newStoryPage],
    };

    // Prepend the new story to the mock data array
    mockStories.unshift(newStory);

    toast({
      title: 'Added to Story!',
      description: 'Your video has been added to your story.',
    });
    router.push('/');
  }

  const handleBack = () => {
    router.back();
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
      {/* Video Container */}
      <div className="relative w-full h-full flex items-center justify-center">
        <video ref={videoRef} src={videoSrc} className="w-full h-full object-cover" autoPlay loop playsInline />
        
        {/* Text Overlays */}
        {texts.map((text) => (
            <div key={text.id} className="absolute text-3xl font-bold text-center" style={{ color: text.color, textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
                {text.content}
                 <button onClick={() => removeText(text.id)} className="absolute -top-2 -right-2 bg-red-500 rounded-full p-0.5 z-20">
                    <X className="w-3 h-3"/>
                </button>
            </div>
        ))}
        
        {/* Sticker Overlays */}
        {stickers.map((sticker) => (
            <div key={sticker.id} className="absolute text-6xl cursor-pointer">
                <span>{sticker.content}</span>
                 <button onClick={() => removeSticker(sticker.id)} className="absolute -top-2 -right-2 bg-red-500 rounded-full p-0.5 z-20">
                    <X className="w-3 h-3"/>
                </button>
            </div>
        ))}
      </div>


      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4">
        <Button variant="ghost" size="icon" className="rounded-full bg-black/30" onClick={handleBack}>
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
         <AddStickerButton onAddSticker={handleAddSticker}>
            <IconButton icon={Sticker} />
        </AddStickerButton>
        <IconButton icon={Crop} />
        <IconButton icon={Clapperboard} />
        <AddTextButton onAddText={handleAddText}>
            <IconButton icon={Type} />
        </AddTextButton>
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

function AddTextButton({ children, onAddText }: { children: React.ReactNode, onAddText: (content: string, color: string) => void }) {
    const [text, setText] = React.useState('');
    const [color, setColor] = React.useState('#FFFFFF');

    const handleSave = () => {
        if (text.trim()) {
            onAddText(text, color);
            setText('');
            setColor('#FFFFFF');
        }
    }

    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="bg-black/80 border-gray-700 text-white">
                <DialogHeader>
                    <DialogTitle>Add Text</DialogTitle>
                </DialogHeader>
                <Textarea 
                    placeholder="Your text..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="bg-transparent text-white text-lg"
                    style={{color}}
                />
                <div className="flex justify-center gap-2 flex-wrap">
                    {textColors.map(c => (
                        <button key={c} onClick={() => setColor(c)} className={cn("w-8 h-8 rounded-full border-2", color === c ? 'border-white' : 'border-transparent')} style={{backgroundColor: c}}/>
                    ))}
                </div>
                <DialogClose asChild>
                    <Button onClick={handleSave} className="w-full">Add</Button>
                </DialogClose>
            </DialogContent>
        </Dialog>
    )
}

function AddStickerButton({ children, onAddSticker }: { children: React.ReactNode, onAddSticker: (sticker: string) => void }) {
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="bg-black/80 border-gray-700 text-white">
                <DialogHeader>
                    <DialogTitle>Add Sticker</DialogTitle>
                </DialogHeader>
                <ScrollArea className="h-64">
                    <div className="grid grid-cols-4 gap-4 p-4">
                        {stickerList.map((sticker) => (
                            <DialogClose key={sticker} asChild>
                                <button 
                                    onClick={() => onAddSticker(sticker)} 
                                    className="text-4xl hover:scale-110 transition-transform"
                                >
                                    {sticker}
                                </button>
                            </DialogClose>
                        ))}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}
