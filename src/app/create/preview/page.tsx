
'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import {
  ArrowLeft,
  Music,
  Sticker,
  Type,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { UserAvatar } from '@/components/user-avatar';
import { mockUsers, mockStories, Story, StoryPage } from '@/lib/data';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';

interface Overlay {
    id: number;
    x: number;
    y: number;
    scale: number;
    content: string;
}

interface TextOverlay extends Overlay {
  color: string;
}

interface StickerOverlay extends Overlay {}

const textColors = ['#FFFFFF', '#000000', '#FF3B30', '#FF9500', '#FFCC00', '#4CD964', '#5AC8FA', '#007AFF', '#5856D6'];
const stickerList = ['😂', '❤️', '🔥', '🎉', '🤯', '👍', '😎', '💯', '✨', '🙏', '🙌', '😘'];


export default function CreatePreviewPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const mediaContainerRef = React.useRef<HTMLDivElement>(null);
  const videoSrc = searchParams.get('videoUrl');
  const imageSrc = searchParams.get('imageUrl');

  const [texts, setTexts] = React.useState<TextOverlay[]>([]);
  const [stickers, setStickers] = React.useState<StickerOverlay[]>([]);


  React.useEffect(() => {
    if (!videoSrc && !imageSrc) {
      router.replace('/create/video');
      return;
    }
  }, [videoSrc, imageSrc, router]);

  // Cleanup object URL on unmount
  React.useEffect(() => {
    return () => {
      if (videoSrc) {
        URL.revokeObjectURL(videoSrc);
      }
      // Data URIs (from AI) don't need to be revoked
    };
  }, [videoSrc]);


  const handleAddText = (content: string, color: string) => {
    const newText: TextOverlay = { 
        id: Date.now(), 
        content, 
        color, 
        x: 50, 
        y: 50, 
        scale: 1,
    };
    setTexts([...texts, newText]);
  };
  
  const removeText = (id: number) => {
    setTexts(texts.filter(t => t.id !== id));
  }

  const updateTextPosition = (id: number, x: number, y: number) => {
    setTexts(texts.map(t => t.id === id ? {...t, x, y} : t));
  }
  
  const handleAddSticker = (content: string) => {
      const newSticker: StickerOverlay = { 
          id: Date.now(), 
          content,
          x: 50, 
          y: 50, 
          scale: 1,
      };
      setStickers([...stickers, newSticker]);
  }

  const removeSticker = (id: number) => {
      setStickers(stickers.filter(s => s.id !== id));
  }

  const updateStickerPosition = (id: number, x: number, y: number) => {
      setStickers(stickers.map(s => s.id === id ? {...s, x, y} : s));
  }


  const handlePost = () => {
    toast({
        title: "Posted!",
        description: "Your content is now live.",
    });
    router.push('/');
  }

  const handleAddToStory = () => {
     if (!videoSrc && !imageSrc) return;

    const currentUser = mockUsers[0];
    const newStoryPage: StoryPage = {
      id: `page-${Date.now()}`,
      // In a real app, we'd generate a thumbnail. For now, use user avatar.
      image: imageSrc ? {id: `img-${Date.now()}`, imageUrl: imageSrc, description: 'AI generated image', imageHint: 'ai generated'} : currentUser.avatar,
      video: videoSrc ? videoSrc : undefined,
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
      description: 'Your content has been added to your story.',
    });
    router.push('/');
  }

  const handleBack = () => {
    router.back();
  }


  if (!videoSrc && !imageSrc) {
    return (
      <div className="h-screen w-screen bg-black flex items-center justify-center text-white">
        <p>Loading preview...</p>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen bg-black text-white flex flex-col">
      {/* Media Container */}
      <div ref={mediaContainerRef} className="relative w-full h-full flex items-center justify-center overflow-hidden">
        {videoSrc ? (
            <video src={videoSrc} className="w-full h-full object-cover" autoPlay loop playsInline />
        ) : imageSrc ? (
            <Image src={imageSrc} alt="Preview" layout="fill" objectFit="contain" />
        ) : null}
        
        {/* Text Overlays */}
        {texts.map((text) => (
            <DraggableResizable
              key={text.id}
              x={text.x}
              y={text.y}
              scale={text.scale}
              onDrag={(x, y) => updateTextPosition(text.id, x, y)}
              boundsRef={mediaContainerRef}
            >
                <div className="relative group">
                    <span className="text-3xl font-bold text-center" style={{ color: text.color, textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
                        {text.content}
                    </span>
                    <button onClick={() => removeText(text.id)} className="absolute -top-3 -right-3 bg-red-500 rounded-full p-0.5 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="w-3 h-3"/>
                    </button>
                </div>
            </DraggableResizable>
        ))}
        
        {/* Sticker Overlays */}
        {stickers.map((sticker) => (
            <DraggableResizable
                key={sticker.id}
                x={sticker.x}
                y={sticker.y}
                scale={sticker.scale}
                onDrag={(x, y) => updateStickerPosition(sticker.id, x, y)}
                boundsRef={mediaContainerRef}
            >
                <div className="relative group">
                    <span className="text-6xl cursor-pointer">
                        {sticker.content}
                    </span>
                    <button onClick={() => removeSticker(sticker.id)} className="absolute -top-3 -right-3 bg-red-500 rounded-full p-0.5 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="w-3 h-3"/>
                    </button>
                </div>
            </DraggableResizable>
        ))}
      </div>


      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4">
        <Button variant="ghost" size="icon" className="rounded-full bg-black/30" onClick={handleBack}>
          <ArrowLeft />
        </Button>
        <div /> 
        <div />
      </header>

      {/* Right Sidebar Controls */}
      <aside className="absolute top-1/4 right-4 z-10 flex flex-col gap-6">
         <AddStickerButton onAddSticker={handleAddSticker}>
            <IconButton icon={Sticker} />
        </AddStickerButton>
        <AddTextButton onAddText={handleAddText}>
            <IconButton icon={Type} />
        </AddTextButton>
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

// --- Draggable Component ---
interface DraggableResizableProps {
    children: React.ReactNode;
    x: number;
    y: number;
    scale: number;
    onDrag: (x: number, y: number) => void;
    boundsRef: React.RefObject<HTMLElement>;
}

function DraggableResizable({ children, x, y, onDrag, boundsRef }: DraggableResizableProps) {
    const isDraggingRef = React.useRef(false);
    const dragStartPosRef = React.useRef({ x: 0, y: 0 });
    const elementStartPosRef = React.useRef({ x: 0, y: 0 });
    const elementRef = React.useRef<HTMLDivElement>(null);

    const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
        isDraggingRef.current = true;
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
        dragStartPosRef.current = { x: clientX, y: clientY };
        elementStartPosRef.current = { x, y };
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDragMove = React.useCallback((e: MouseEvent | TouchEvent) => {
        if (!isDraggingRef.current || !boundsRef.current) return;

        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

        const deltaX = clientX - dragStartPosRef.current.x;
        const deltaY = clientY - dragStartPosRef.current.y;
        
        const newX = elementStartPosRef.current.x + (deltaX / boundsRef.current.clientWidth) * 100;
        const newY = elementStartPosRef.current.y + (deltaY / boundsRef.current.clientHeight) * 100;

        // Clamp position within bounds (0 to 100%)
        const clampedX = Math.max(0, Math.min(100, newX));
        const clampedY = Math.max(0, Math.min(100, newY));

        onDrag(clampedX, clampedY);
    }, [onDrag, boundsRef]);

    const handleDragEnd = React.useCallback(() => {
        isDraggingRef.current = false;
    }, []);

    React.useEffect(() => {
        document.addEventListener('mousemove', handleDragMove);
        document.addEventListener('touchmove', handleDragMove);
        document.addEventListener('mouseup', handleDragEnd);
        document.addEventListener('touchend', handleDragEnd);

        return () => {
            document.removeEventListener('mousemove', handleDragMove);
            document.removeEventListener('touchmove', handleDragMove);
            document.removeEventListener('mouseup', handleDragEnd);
            document.removeEventListener('touchend', handleDragEnd);
        };
    }, [handleDragMove, handleDragEnd]);


    return (
        <div
            ref={elementRef}
            className="absolute cursor-move"
            style={{
                left: `${x}%`,
                top: `${y}%`,
                transform: 'translate(-50%, -50%)',
                touchAction: 'none'
            }}
            onMouseDown={handleDragStart}
            onTouchStart={handleDragStart}
        >
            {children}
        </div>
    );
}

// --- Other Components ---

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
