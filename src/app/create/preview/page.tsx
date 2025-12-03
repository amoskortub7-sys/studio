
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
  Plus,
  BarChart3,
  AtSign,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { UserAvatar } from '@/components/user-avatar';
import { mockUsers, mockStories, Story, StoryPage, User } from '@/lib/data';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// --- Overlay Types ---

type OverlayType = 'text' | 'sticker' | 'poll' | 'mention';

interface BaseOverlay {
    id: number;
    x: number;
    y: number;
    scale: number;
    type: OverlayType;
}

interface TextOverlay extends BaseOverlay {
  type: 'text';
  content: string;
  color: string;
}

interface StickerOverlay extends BaseOverlay {
    type: 'sticker';
    content: string; // emoji character
}

interface PollOption {
    text: string;
    votes: number;
}

interface PollOverlay extends BaseOverlay {
    type: 'poll';
    question: string;
    options: [PollOption, PollOption];
}

interface MentionOverlay extends BaseOverlay {
    type: 'mention';
    user: User;
}

type AnyOverlay = TextOverlay | StickerOverlay | PollOverlay | MentionOverlay;


// --- Constants ---
const textColors = ['#FFFFFF', '#000000', '#FF3B30', '#FF9500', '#FFCC00', '#4CD964', '#5AC8FA', '#007AFF', '#5856D6'];
const stickerList = ['😂', '❤️', '🔥', '🎉', '🤯', '👍', '😎', '💯', '✨', '🙏', '🙌', '😘'];


export default function CreatePreviewPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const mediaContainerRef = React.useRef<HTMLDivElement>(null);
  const videoSrc = searchParams.get('videoUrl');
  const imageSrc = searchParams.get('imageUrl');
  const mediaType = videoSrc ? 'video' : 'image';
  const mediaUrl = videoSrc || imageSrc;

  const [overlays, setOverlays] = React.useState<AnyOverlay[]>([]);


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
    };
  }, [videoSrc]);

  const addOverlay = (overlay: Omit<AnyOverlay, 'id' | 'x' | 'y' | 'scale'>) => {
    const newOverlay: AnyOverlay = {
      ...overlay,
      id: Date.now(),
      x: 50,
      y: 50,
      scale: 1,
    } as AnyOverlay;
    setOverlays(prev => [...prev, newOverlay]);
  };

  const removeOverlay = (id: number) => {
    setOverlays(prev => prev.filter(o => o.id !== id));
  }

  const updateOverlayPosition = (id: number, x: number, y: number) => {
    setOverlays(prev => prev.map(o => o.id === id ? { ...o, x, y } : o));
  }
  
  const handleNext = () => {
    if (!mediaUrl) return;
    const params = new URLSearchParams();
    params.set('mediaUrl', mediaUrl);
    params.set('mediaType', mediaType);
    router.push(`/create/post?${params.toString()}`);
  }

  const handleAddToStory = () => {
     if (!videoSrc && !imageSrc) return;

    const currentUser = mockUsers[0];
    const newStoryPage: StoryPage = {
      id: `page-${Date.now()}`,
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


  if (!mediaUrl) {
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
        
        {/* Overlays */}
        {overlays.map((overlay) => (
            <DraggableResizable
              key={overlay.id}
              x={overlay.x}
              y={overlay.y}
              scale={overlay.scale}
              onDrag={(x, y) => updateOverlayPosition(overlay.id, x, y)}
              boundsRef={mediaContainerRef}
            >
                <div className="relative group">
                    <OverlayContent overlay={overlay} />
                    <button onClick={() => removeOverlay(overlay.id)} className="absolute -top-3 -right-3 bg-red-500 rounded-full p-0.5 z-20 opacity-0 group-hover:opacity-100 transition-opacity">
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
         <EffectsButton onAddOverlay={addOverlay}>
            <IconButton icon={Sticker} />
        </EffectsButton>
        <AddTextButton onAddOverlay={addOverlay}>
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
            <Button className="w-1/2 bg-primary" onClick={handleNext}>Next</Button>
        </div>
      </footer>
    </div>
  );
}

// --- Overlay Content Renderer ---
function OverlayContent({ overlay }: { overlay: AnyOverlay }) {
  switch (overlay.type) {
    case 'text':
      return (
        <span className="text-3xl font-bold text-center" style={{ color: overlay.color, textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
          {overlay.content}
        </span>
      );
    case 'sticker':
      return (
        <span className="text-6xl cursor-pointer">
          {overlay.content}
        </span>
      );
    case 'poll':
        return <PollSticker poll={overlay} />
    case 'mention':
        return <MentionSticker mention={overlay} />
    default:
      return null;
  }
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

// --- Sticker/Overlay Components ---

function PollSticker({ poll }: { poll: PollOverlay }) {
    const [voted, setVoted] = React.useState(false);

    return (
        <div className="bg-white text-black rounded-xl p-4 w-64 shadow-lg text-center">
            <h3 className="font-bold mb-3">{poll.question}</h3>
            <div className="flex flex-col gap-2">
                <Button onClick={() => setVoted(true)} disabled={voted} className="w-full justify-center">{poll.options[0].text}</Button>
                <Button onClick={() => setVoted(true)} disabled={voted} className="w-full justify-center">{poll.options[1].text}</Button>
            </div>
            {voted && <p className="text-xs text-muted-foreground mt-2">Thanks for voting!</p>}
        </div>
    )
}

function MentionSticker({ mention }: { mention: MentionOverlay }) {
    return (
        <div className="bg-black/50 text-white rounded-lg px-3 py-1 shadow-lg text-center font-semibold flex items-center gap-2">
            <UserAvatar user={mention.user} className="w-6 h-6" />
            <span>@{mention.user.username}</span>
        </div>
    )
}


// --- Creator Buttons & Dialogs ---

function IconButton({ icon: Icon, ...props }: { icon: React.ElementType } & React.ComponentProps<'button'>) {
  return (
    <button className="flex flex-col items-center gap-1 text-xs text-white" {...props}>
      <Icon className="h-7 w-7 drop-shadow-md" />
    </button>
  );
}

function AddTextButton({ children, onAddOverlay }: { children: React.ReactNode, onAddOverlay: (overlay: Omit<TextOverlay, 'id' | 'x' | 'y' | 'scale'>) => void }) {
    const [text, setText] = React.useState('');
    const [color, setColor] = React.useState('#FFFFFF');

    const handleSave = () => {
        if (text.trim()) {
            onAddOverlay({ type: 'text', content: text, color });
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

function EffectsButton({ children, onAddOverlay }: { children: React.ReactNode, onAddOverlay: (overlay: Omit<AnyOverlay, 'id'|'x'|'y'|'scale'>) => void }) {
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="bg-black/80 border-gray-700 text-white p-0">
                <Tabs defaultValue="stickers" className="w-full">
                    <TabsList className="grid w-full grid-cols-3 bg-black/50 rounded-t-lg rounded-b-none">
                        <TabsTrigger value="stickers"><Sticker className="w-5 h-5"/></TabsTrigger>
                        <TabsTrigger value="polls"><BarChart3 className="w-5 h-5"/></TabsTrigger>
                        <TabsTrigger value="mentions"><AtSign className="w-5 h-5"/></TabsTrigger>
                    </TabsList>
                    <TabsContent value="stickers" className="p-4">
                        <DialogHeader className="mb-4">
                            <DialogTitle>Add Sticker</DialogTitle>
                        </DialogHeader>
                        <ScrollArea className="h-64">
                            <div className="grid grid-cols-4 gap-4 p-4">
                                {stickerList.map((sticker) => (
                                    <DialogClose key={sticker} asChild>
                                        <button 
                                            onClick={() => onAddOverlay({type: 'sticker', content: sticker})} 
                                            className="text-4xl hover:scale-110 transition-transform"
                                        >
                                            {sticker}
                                        </button>
                                    </DialogClose>
                                ))}
                            </div>
                        </ScrollArea>
                    </TabsContent>
                    <TabsContent value="polls" className="p-4">
                        <CreatePoll onAddPoll={(poll) => onAddOverlay(poll)} />
                    </TabsContent>
                    <TabsContent value="mentions" className="p-4">
                        <MentionUsers onAddMention={(mention) => onAddOverlay(mention)} />
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
}

function CreatePoll({ onAddPoll }: { onAddPoll: (poll: Omit<PollOverlay, 'id'|'x'|'y'|'scale'>) => void }) {
    const [question, setQuestion] = React.useState('');
    const [option1, setOption1] = React.useState('');
    const [option2, setOption2] = React.useState('');

    const handleSave = () => {
        if (!question.trim() || !option1.trim() || !option2.trim()) return;
        const newPoll: Omit<PollOverlay, 'id'|'x'|'y'|'scale'> = {
            type: 'poll',
            question,
            options: [
                { text: option1, votes: 0 },
                { text: option2, votes: 0 },
            ]
        };
        onAddPoll(newPoll);
    }
    
    return (
        <div className="flex flex-col gap-4">
            <DialogHeader>
                <DialogTitle>Create Poll</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
                <Input placeholder="Poll Question" value={question} onChange={e => setQuestion(e.target.value)} className="bg-white/10" />
                <Input placeholder="Option 1" value={option1} onChange={e => setOption1(e.target.value)} className="bg-white/10" />
                <Input placeholder="Option 2" value={option2} onChange={e => setOption2(e.target.value)} className="bg-white/10" />
            </div>
            <DialogClose asChild>
                <Button onClick={handleSave} disabled={!question.trim() || !option1.trim() || !option2.trim()}>
                    Add Poll
                </Button>
            </DialogClose>
        </div>
    );
}

function MentionUsers({ onAddMention }: { onAddMention: (mention: Omit<MentionOverlay, 'id'|'x'|'y'|'scale'>) => void }) {
    const [search, setSearch] = React.useState('');
    const filteredUsers = search 
        ? mockUsers.filter(u => u.name.toLowerCase().includes(search.toLowerCase()) || u.username.toLowerCase().includes(search.toLowerCase()))
        : mockUsers;
    
    return (
        <div className="flex flex-col gap-4">
            <DialogHeader>
                <DialogTitle>Mention User</DialogTitle>
            </DialogHeader>
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search people..." className="pl-9 bg-white/10" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <ScrollArea className="h-64">
                <div className="flex flex-col gap-2 p-1">
                    {filteredUsers.map(user => (
                         <DialogClose key={user.id} asChild>
                            <button className="flex items-center gap-3 p-2 rounded-md hover:bg-white/20" onClick={() => onAddMention({ type: 'mention', user })}>
                                <UserAvatar user={user} />
                                <div className="text-left">
                                    <p className="font-semibold">{user.name}</p>
                                    <p className="text-sm text-gray-400">@{user.username}</p>
                                </div>
                            </button>
                        </DialogClose>
                    ))}
                </div>
            </ScrollArea>
        </div>
    );
}

    

    