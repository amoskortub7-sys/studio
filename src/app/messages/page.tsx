

'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { 
    Phone, 
    Send, 
    Video, 
    Search, 
    MessageSquarePlus, 
    Check, 
    CheckCheck, 
    X, 
    Heart,
    MoreVertical,
    Pin,
    BellOff,
    PinOff,
    AlertTriangle,
    ShieldX,
    ArrowDown,
    Paperclip,
    ImageIcon,
    ArrowLeft,
    Users,
    UserPlus,
    Mic,
    Trash2,
    Play,
    Pause,
    Palette,
    Loader2,
    Crown,
    UserMinus,
    Edit,
    BarChart3,
    Camera,
    Info,
    Smile,
    ThumbsUp,
    FileVideo,
    MapPin,
    Download,
    FileText,
} from 'lucide-react';
import { getImage, allMockThemes } from '@/lib/data';
import { mockUsers } from '@/lib/mock-data';
import type { Conversation, Message, User, VoiceMemo, ConversationTheme, ImagePlaceholder, Poll, DocumentAttachment, CallSession } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserAvatar } from '@/components/user-avatar';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn, formatTime } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-is-mobile';
import { Badge } from '@/components/ui/badge';
import { format, isToday, isYesterday, formatDistanceToNow, isSameDay } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AnimatePresence, motion } from 'framer-motion';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import Image from 'next/image';
import { Popover, PopoverContent, PopoverTrigger, PopoverClose } from '@/components/ui/popover';
import { Checkbox } from '@/components/ui/checkbox';
// import { generateChatBackground } from '@/ai/flows/generate-chat-background'; // Disabled: Groq does not support image models.
import { PostPoll, CreatePollButton } from '@/components/create-post-form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AppContext } from '@/context/app-context';
import { getFollowing } from '@/services/userService';
import { Skeleton } from '@/components/ui/skeleton';
import { sendMessageToDb, createCallSession } from '@/services/chatService';
import { uploadFile } from '@/services/storageService';


export default function MessagesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isMobile = useIsMobile();
  const appContext = React.useContext(AppContext);
  const selectedConversationId = searchParams.get('conversationId');

  if (!appContext) return null;
  const { currentUser, isFreeMode, conversations, updateConversation, createConversation, setIncomingCall } = appContext;

  const selectedConvo = React.useMemo(() => {
    return conversations.find(c => c.id === selectedConversationId);
  }, [selectedConversationId, conversations]);

  // Effect to handle adding a message after a call ends
  React.useEffect(() => {
    const callEnded = searchParams.get('callEnded');
    const conversationId = searchParams.get('conversationId');
    const callDuration = searchParams.get('callDuration');
    const callType = searchParams.get('callType');
    
    const handleCallEnd = async () => {
        if (callEnded === 'true' && conversationId && callDuration && currentUser) {
            const durationFormatted = formatTime(parseInt(callDuration, 10));
            const callMessageContent = `${callType === 'video' ? 'Video' : 'Audio'} call ended • ${durationFormatted}`;
            
            await sendMessageToDb(conversationId, {
                sender: currentUser,
                content: callMessageContent,
            });

            // Clean up URL params to prevent re-triggering
            const newParams = new URLSearchParams(searchParams.toString());
            newParams.delete('callEnded');
            newParams.delete('callDuration');
            newParams.delete('callType');
            router.replace(`/messages?${newParams.toString()}`, { scroll: false });
        }
    }
    
    handleCallEnd();
  }, [searchParams, currentUser, router]);
  
  const getParticipant = (convo: Conversation): User | undefined => {
    if (!currentUser) return undefined;
    if (convo.type === 'direct' && convo.participants) {
      return convo.participants.find(p => p.id !== currentUser.id);
    }
    return undefined;
  };


  const handleSelectConvo = (convoId: string) => {
    router.push(`/messages?conversationId=${convoId}`);
  };
  
  const handleBack = () => {
    router.push('/messages');
  };

  // On mobile, if a conversation is selected, we render ONLY the ChatView.
  // We wrap it in a div that ensures it takes full screen height.
  if (isMobile && selectedConvo && currentUser) {
    return (
      <div className="h-screen">
        <ChatView conversation={selectedConvo} onBack={handleBack} onUpdateConversation={updateConversation} currentUser={currentUser} getParticipant={getParticipant} isFreeMode={isFreeMode} setIncomingCall={setIncomingCall} />
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col md:flex-row">
      <div className={cn("w-full shrink-0 border-b md:w-96 md:border-b-0 md:border-r", selectedConvo?.id && isMobile && "hidden")}>
        {currentUser ? (
          <ConversationList 
            conversations={conversations}
            onSelectConvo={handleSelectConvo}
            selectedConvoId={selectedConvo?.id}
            onUpdateConversation={onUpdateConversation}
            currentUser={currentUser}
            getParticipant={getParticipant}
            onCreateConversation={createConversation}
          />
        ) : <Loader2 className="m-auto animate-spin" />}
      </div>

      <div className="hidden flex-1 flex-col md:flex">
        {selectedConvo && currentUser ? (
          <ChatView conversation={selectedConvo} onUpdateConversation={updateConversation} currentUser={currentUser} getParticipant={getParticipant} isFreeMode={isFreeMode} setIncomingCall={setIncomingCall}/>
        ) : (
          <div className="flex h-full items-center justify-center bg-secondary/30">
            <div className="text-center">
              <MessageSquarePlus className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">Select a conversation</h3>
              <p className="text-muted-foreground">Start chatting with your friends.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
//... rest of the file is identical
]];></content>
  </change>
  <change>
    <file>/src/app/page.tsx</file>
    <content><![CDATA[
'use client';

import { Stories } from '@/components/stories';
import { PostCard } from '@/components/post-card';
import { AdPostCard } from '@/components/ad-post-card';
import { type Post } from '@/lib/data';
import { mockPosts } from '@/lib/mock-data';
import * as React from 'react';
import { useToast } from '@/hooks/use-toast';
import { FollowSuggestionsCard } from '@/components/follow-suggestions-card';
import { PostCardSkeleton } from '@/components/post-card-skeleton';
import { AppContext } from '@/context/app-context';
import { CreatePostForm } from '@/components/create-post-form';

export default function HomePage() {
  const [posts, setPosts] = React.useState<Post[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);
  const currentUser = appContext?.currentUser;

  React.useEffect(() => {
    // Simulate fetching posts
    setTimeout(() => {
      setPosts(mockPosts);
      setIsLoading(false);
    }, 1000);
  }, []);


  const handleBoostPost = async (postId: string) => {
    toast({
        title: "Post Boosted! (Mock)",
        description: "Your post is now being shown to a wider audience.",
    });
  };

  const adFrequency = 4;

  const renderFeed = () => {
    if (isLoading) {
        return (
             <div className="flex flex-col">
                <PostCardSkeleton />
                <PostCardSkeleton />
                <PostCardSkeleton />
            </div>
        )
    }
    
    return (
        <div className="flex flex-col gap-4">
           <FollowSuggestionsCard />
           {posts.map((post, index) => (
            <React.Fragment key={post.id}>
              <PostCard post={post} onBoostPost={() => handleBoostPost(post.id)} />
              {(index + 1) % adFrequency === 0 && <AdPostCard />}
            </React.Fragment>
          ))}
        </div>
    )
  }

  return (
    <div className="container mx-auto max-w-2xl py-4 sm:py-6">
      <div className="flex flex-col gap-4">
        {currentUser && <CreatePostForm user={currentUser}/>}
        <Stories />
        {renderFeed()}
      </div>
    </div>
  );
}
