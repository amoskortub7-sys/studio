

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
import { generateChatBackground } from '@/ai/flows/generate-chat-background';
import { PostPoll, CreatePollButton } from '@/components/create-post-form';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AppContext } from '@/context/app-context';
import { getFollowing } from '@/services/userService';
import { Skeleton } from '@/components/ui/skeleton';
import { sendMessageToDb, createCallSession } from '@/services/chatService';
import { uploadFile } from '@/services/storageService';
import client, { databases, Query, DATABASE_ID, MESSAGES_COLLECTION_ID } from '@/lib/appwrite';
import { useVoiceRecorder } from 'react-voice-recorder-player';
import { Label } from '@/components/ui/label';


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

function ConversationList({ conversations, onSelectConvo, selectedConvoId, onUpdateConversation, currentUser, getParticipant, onCreateConversation }: { conversations: Conversation[], onSelectConvo: (id: string) => void, selectedConvoId?: string, onUpdateConversation: (convo: Conversation) => void, currentUser: User, getParticipant: (convo: Conversation) => User | undefined, onCreateConversation: (participants: User[]) => Promise<void>}) {
  const [searchQuery, setSearchQuery] = React.useState('');
  
  const filteredConversations = conversations.filter(convo => {
    const name = convo.type === 'group' ? convo.name : getParticipant(convo)?.name;
    return name?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex h-full flex-col">
       <header className="border-b p-4">
         <div className="flex items-center justify-between mb-4">
            <h2 className="font-headline text-2xl font-bold">Messages</h2>
            <NewChatDialog onCreateConversation={onCreateConversation} currentUser={currentUser}>
              <Button variant="ghost" size="icon" className="rounded-full">
                  <UserPlus />
              </Button>
            </NewChatDialog>
        </div>
         <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search messages..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}/>
        </div>
       </header>
       <ScrollArea className="flex-1">
          {filteredConversations.length > 0 ? (
            filteredConversations.map(convo => {
              const participant = getParticipant(convo);
              const isSelected = convo.id === selectedConvoId;
              const avatarUser = convo.type === 'direct' && participant ? participant : (convo.participants[0] || currentUser);

              return (
                <button
                  key={convo.id}
                  className={cn(
                    "flex w-full items-center gap-3 p-3 text-left transition-colors",
                    isSelected ? "bg-accent" : "hover:bg-accent/50"
                  )}
                  onClick={() => onSelectConvo(convo.id)}
                >
                  <UserAvatar user={avatarUser} isOnline={participant?.isOnline} className="h-12 w-12" />
                  <div className="flex-1 overflow-hidden">
                    <p className="font-semibold truncate">{convo.type === 'group' ? convo.name : participant?.name}</p>
                    <p className="text-sm text-muted-foreground truncate">{convo.lastMessageContent || 'No messages yet'}</p>
                  </div>
                  <div className="flex flex-col items-end text-xs text-muted-foreground">
                    {convo.lastMessageTimestamp && (
                      <p>{formatDistanceToNow(new Date(convo.lastMessageTimestamp), { addSuffix: true })}</p>
                    )}
                    {convo.unreadCount > 0 && (
                      <Badge className="mt-1">{convo.unreadCount}</Badge>
                    )}
                  </div>
                </button>
              );
            })
          ) : (
            <div className="p-8 text-center text-sm text-muted-foreground">
              <p>No conversations found.</p>
            </div>
          )}
        </ScrollArea>
    </div>
  );
}

function ChatView({ conversation, onBack, onUpdateConversation, currentUser, getParticipant, isFreeMode, setIncomingCall }: { conversation: Conversation; onBack?: () => void; onUpdateConversation: (convo: Conversation) => void; currentUser: User; getParticipant: (convo: Conversation) => User | undefined; isFreeMode: boolean, setIncomingCall: (call: CallSession | null) => void; }) {
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [newMessage, setNewMessage] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const { toast } = useToast();
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  const videoInputRef = React.useRef<HTMLInputElement>(null);
  const documentInputRef = React.useRef<HTMLInputElement>(null);

  const voiceRecorder = useVoiceRecorder();
  const currentTheme = conversation.theme || allMockThemes[0];

  const fetchMessages = React.useCallback(async () => {
    setIsLoading(true);
    try {
        const response = await databases.listDocuments(DATABASE_ID, MESSAGES_COLLECTION_ID, [
            Query.equal('conversationId', conversation.id),
            Query.orderAsc('timestamp')
        ]);
        const fetchedMessages = response.documents.map(doc => ({
            id: doc.$id,
            ...doc,
            timestamp: new Date(doc.timestamp as string)
        } as Message));
        setMessages(fetchedMessages);
    } catch (e) {
        toast({variant: 'destructive', title: 'Failed to load messages.'});
    } finally {
        setIsLoading(false);
    }
  }, [conversation.id, toast]);

  React.useEffect(() => {
    fetchMessages(); // Initial fetch
    
    const unsubscribe = client.subscribe(`databases.${DATABASE_ID}.collections.${MESSAGES_COLLECTION_ID}.documents`, response => {
      // For simplicity, refetch all messages on any change in the collection related to this conversation.
      if ((response.payload as any).conversationId === conversation.id) {
        fetchMessages();
      }
    });

    return () => unsubscribe();
  }, [conversation.id, fetchMessages]);

  React.useEffect(() => {
    if (scrollAreaRef.current) {
        const scrollContainer = scrollAreaRef.current.children[0] as HTMLDivElement;
        if(scrollContainer) {
            scrollContainer.scrollTop = scrollContainer.scrollHeight;
        }
    }
  }, [messages]);

  const participant = getParticipant(conversation);
  const chatTitle = conversation.type === 'group' ? conversation.name : participant?.name;
  const chatAvatarUser = conversation.type === 'direct' && participant ? participant : (conversation.participants[0] || currentUser);

  const sendMessage = async (messageData: Partial<Omit<Message, 'id' | 'timestamp' | 'status' | 'reactions'>>) => {
    if (!messageData.content && !messageData.image && !messageData.video && !messageData.voiceMemo && !messageData.document) {
      return;
    }
    
    await sendMessageToDb(conversation.id, {
      ...messageData,
      sender: currentUser,
    });
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMessage.trim()) {
      sendMessage({ content: newMessage });
      setNewMessage('');
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        sendMessage({
          content: '',
          image: { id: '', imageUrl: reader.result as string, description: '', imageHint: '' },
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        sendMessage({
          content: '',
          video: reader.result as string,
        });
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleDocumentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
        toast({ title: 'Uploading document...' });
        try {
            const downloadURL = await uploadFile(file, currentUser.id);
            sendMessage({
                document: { url: downloadURL, name: file.name, size: file.size }
            });
            toast({ title: 'Document sent!' });
        } catch (error) {
            toast({ variant: 'destructive', title: 'Upload failed' });
        }
    }
  };

  React.useEffect(() => {
    if (voiceRecorder.audioURL && voiceRecorder.audioBlob) {
        const reader = new FileReader();
        reader.readAsDataURL(voiceRecorder.audioBlob);
        reader.onloadend = function () {
            const base64Audio = reader.result;
            sendMessage({
                voiceMemo: {
                    src: base64Audio as string,
                    duration: voiceRecorder.recordingTime,
                },
            });
        };
    }
  }, [voiceRecorder.audioURL, voiceRecorder.audioBlob]);

  const handleStartCall = async (type: 'audio' | 'video') => {
    toast({ title: `Starting ${type} call... (Mock)`});
    await createCallSession(currentUser, chatAvatarUser, type, conversation.id);
    // In a real app, this would involve Agora/WebRTC logic.
    // For this prototype, we'll navigate to a mock call page.
    router.push(`/call?conversationId=${conversation.id}&type=${type}`);
  }

  const renderMessageGroups = () => {
    const groups: Message[][] = [];
    let currentGroup: Message[] = [];
    messages.forEach((msg, index) => {
        const prevMsg = messages[index - 1];
        if (prevMsg && msg.sender && prevMsg.sender && prevMsg.sender.id === msg.sender.id && (new Date(msg.timestamp).getTime() - new Date(prevMsg.timestamp).getTime()) < 300000 /* 5 mins */) {
            currentGroup.push(msg);
        } else {
            if (currentGroup.length > 0) groups.push(currentGroup);
            currentGroup = [msg];
        }
    });
    if (currentGroup.length > 0) groups.push(currentGroup);
    return groups;
  };
  
  return (
    <div className="flex h-full flex-col">
      <input type="file" ref={imageInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
      <input type="file" ref={videoInputRef} onChange={handleVideoUpload} accept="video/*" className="hidden" />
      <input type="file" ref={documentInputRef} onChange={handleDocumentUpload} className="hidden" />
      
      <header className="flex shrink-0 items-center gap-4 border-b p-4">
        {onBack && <Button variant="ghost" size="icon" onClick={onBack} className="md:hidden"><ArrowLeft /></Button>}
        <UserAvatar user={chatAvatarUser} isOnline={participant?.isOnline} className="h-10 w-10" />
        <div className="flex-1">
            <p className="font-bold">{chatTitle}</p>
            <p className="text-sm text-muted-foreground">{participant?.isOnline ? 'Online' : `Active ${formatDistanceToNow(new Date(Date.now() - 3600000 * 3))} ago`}</p>
        </div>
        <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={() => handleStartCall('audio')}><Phone /></Button>
            <Button variant="ghost" size="icon" onClick={() => handleStartCall('video')}><Video /></Button>
            <ChatMenu conversation={conversation} onUpdateConversation={onUpdateConversation} />
        </div>
      </header>

      <ScrollArea 
        className="flex-1 bg-secondary/30 relative" 
        ref={scrollAreaRef}
        style={currentTheme.backgroundImage ? { 
            backgroundImage: `url(${currentTheme.backgroundImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
        } : {}}
      >
        {currentTheme.backgroundImage && <div className="absolute inset-0 bg-black/30 z-0" />}
         <div className="p-4 space-y-4 relative z-10">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="animate-spin" />
            </div>
          ) : (
             renderMessageGroups().map((group, index) => (
                <MessageGroup key={index} group={group} currentUser={currentUser} hasBackground={!!currentTheme.backgroundImage} />
             ))
          )}
        </div>
      </ScrollArea>
      <footer className="border-t p-4">
        {voiceRecorder.isRecording ? (
            <VoiceRecordingControls recorder={voiceRecorder} />
        ) : (
          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <AttachmentPopover 
                onImageSelect={() => imageInputRef.current?.click()}
                onVideoSelect={() => videoInputRef.current?.click()}
                onDocumentSelect={() => documentInputRef.current?.click()}
              />
              <MicButton recorder={voiceRecorder} />
              <Input placeholder="Type a message..." className="flex-1" value={newMessage} onChange={(e) => setNewMessage(e.target.value)} />
              <Button type="submit" size="icon" disabled={!newMessage.trim()}><Send /></Button>
          </form>
        )}
      </footer>
    </div>
  );
}

function MessageGroup({ group, currentUser, hasBackground }: { group: Message[], currentUser: User, hasBackground: boolean }) {
  const isOutgoing = group[0].sender.id === currentUser.id;

  return (
    <div className={cn("flex items-end gap-2", isOutgoing ? 'flex-row-reverse' : '')}>
      {!isOutgoing && <UserAvatar user={group[0].sender} className="h-8 w-8 self-end mb-1" />}
      <div className={cn("flex flex-col gap-1 w-fit max-w-xs sm:max-w-md", isOutgoing ? "items-end" : "items-start")}>
        {group.map(msg => (
            <MessageBubble key={msg.id} message={msg} isOutgoing={isOutgoing} hasBackground={hasBackground} />
        ))}
      </div>
    </div>
  )
}

function MessageBubble({ message, isOutgoing, hasBackground }: { message: Message, isOutgoing: boolean, hasBackground: boolean }) {
  const [showReactions, setShowReactions] = React.useState(false);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const audioRef = React.useRef<HTMLAudioElement>(null);
  
  const content = message.content ? (
    <div className={cn('whitespace-pre-wrap', hasBackground && !isOutgoing && 'text-white')}>
      {message.content}
    </div>
  ) : message.image ? (
    <Image src={message.image.imageUrl} alt="Sent image" width={300} height={200} className="rounded-lg object-cover"/>
  ) : message.video ? (
    <video src={message.video} controls className="rounded-lg w-full" />
  ) : message.voiceMemo ? (
    <div className="flex items-center gap-2">
       <audio ref={audioRef} src={message.voiceMemo.src} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} onEnded={() => setIsPlaying(false)} />
       <Button size="icon" variant="ghost" onClick={() => audioRef.current?.play()}>
          {isPlaying ? <Pause className="h-5 w-5"/> : <Play className="h-5 w-5"/>}
       </Button>
       <div className="w-24 h-1 bg-gray-300 rounded-full" />
       <span className="text-xs">{formatTime(message.voiceMemo.duration)}</span>
    </div>
  ) : message.document ? (
     <a href={message.document.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 p-3 bg-secondary rounded-lg">
        <FileText className="h-8 w-8 text-primary" />
        <div>
            <p className="font-semibold line-clamp-1">{message.document.name}</p>
            <p className="text-xs text-muted-foreground">{formatNumber(message.document.size)} bytes</p>
        </div>
     </a>
  ) : null;

  const bubbleStyles = cn(
      "p-2 px-3 rounded-2xl w-fit relative group/bubble",
      isOutgoing 
        ? "bg-chat-outgoing text-chat-outgoing-foreground rounded-br-md" 
        : "rounded-bl-md",
      !isOutgoing && (hasBackground ? 'bg-black/40 backdrop-blur-sm' : 'bg-background'),
      message.image && 'p-0'
  );

  return (
    <div className={bubbleStyles}>
      {content}
    </div>
  );
}

function AttachmentPopover({ onImageSelect, onVideoSelect, onDocumentSelect }: { onImageSelect: () => void, onVideoSelect: () => void, onDocumentSelect: () => void }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon"><Paperclip /></Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" side="top" align="start">
        <div className="flex flex-col gap-1">
           <Button variant="ghost" className="justify-start gap-2" onClick={onImageSelect}><ImageIcon className="h-4 w-4"/>Photo</Button>
           <Button variant="ghost" className="justify-start gap-2" onClick={onVideoSelect}><FileVideo className="h-4 w-4"/>Video</Button>
           <Button variant="ghost" className="justify-start gap-2" onClick={onDocumentSelect}><FileText className="h-4 w-4"/>Document</Button>
           <Button variant="ghost" className="justify-start gap-2" disabled><MapPin className="h-4 w-4"/>Location</Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

function MicButton({ recorder }: { recorder: ReturnType<typeof useVoiceRecorder>}) {
    return (
        <Button 
            variant="ghost" 
            size="icon" 
            type="button"
            onMouseDown={recorder.startRecording}
            onMouseUp={recorder.stopRecording}
            onTouchStart={recorder.startRecording}
            onTouchEnd={recorder.stopRecording}
        >
            <Mic />
        </Button>
    )
}

function VoiceRecordingControls({ recorder }: { recorder: ReturnType<typeof useVoiceRecorder>}) {
    return (
        <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                <p className="font-mono text-sm">{formatTime(recorder.recordingTime)}</p>
            </div>
            <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon" onClick={recorder.stopRecording}><Trash2 className="text-destructive"/></Button>
                <Button size="icon" onClick={recorder.stopRecording}><Check /></Button>
            </div>
        </div>
    )
}

function ChatMenu({ conversation, onUpdateConversation }: { conversation: Conversation, onUpdateConversation: (convo: Conversation) => void }) {
  const { toast } = useToast();

  const handleAction = (action: string) => {
    toast({ title: 'Action not implemented', description: `The "${action}" feature is not yet available.`});
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon"><MoreVertical /></Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={() => handleAction('View Info')}>
            <Info className="mr-2 h-4 w-4" /> View Info
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleAction('Search')}>
            <Search className="mr-2 h-4 w-4" /> Search
        </DropdownMenuItem>
        <ThemeAndBackgroundDialog conversation={conversation} onUpdateConversation={onUpdateConversation}>
            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <Palette className="mr-2 h-4 w-4" /> Theme & Background
            </DropdownMenuItem>
        </ThemeAndBackgroundDialog>
        <Separator />
        {conversation.type === 'group' && (
            <>
                <DropdownMenuItem onClick={() => handleAction('Group Members')}>
                    <Users className="mr-2 h-4 w-4" /> Group Members
                </DropdownMenuItem>
                 <DropdownMenuItem onClick={() => handleAction('Leave Group')}>
                    <UserMinus className="mr-2 h-4 w-4 text-red-500" /> <span className="text-red-500">Leave Group</span>
                </DropdownMenuItem>
            </>
        )}
         <DropdownMenuItem onClick={() => handleAction('Block')}>
            <ShieldX className="mr-2 h-4 w-4 text-red-500" /> <span className="text-red-500">Block</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function NewChatDialog({ onCreateConversation, currentUser, children }: { onCreateConversation: (participants: User[]) => Promise<void>; currentUser: User; children: React.ReactNode; }) {
  const [selectedUsers, setSelectedUsers] = React.useState<User[]>([]);
  const [following, setFollowing] = React.useState<User[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isOpen, setIsOpen] = React.useState(false);

  React.useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      getFollowing(currentUser.id)
        .then(setFollowing)
        .finally(() => setIsLoading(false));
    }
  }, [isOpen, currentUser.id]);

  const handleSelectUser = (user: User) => {
    setSelectedUsers(prev =>
      prev.some(u => u.id === user.id)
        ? prev.filter(u => u.id !== user.id)
        : [...prev, user]
    );
  };
  
  const handleCreate = () => {
    if (selectedUsers.length > 0) {
      onCreateConversation([currentUser, ...selectedUsers]);
      setIsOpen(false);
      setSelectedUsers([]);
    }
  }
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New Message</DialogTitle>
          <DialogDescription>Select one or more people to start a conversation.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-80 -mx-6">
            <div className="px-6 space-y-2">
              {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <Skeleton className="h-4 w-32 flex-1" />
                        <Skeleton className="h-5 w-5 rounded-sm" />
                    </div>
                  ))
              ) : (
                following.map(user => (
                    <label key={user.id} htmlFor={`user-select-${user.id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-accent cursor-pointer">
                        <UserAvatar user={user} />
                        <p className="font-semibold flex-1">{user.name}</p>
                        <Checkbox
                            id={`user-select-${user.id}`}
                            checked={selectedUsers.some(u => u.id === user.id)}
                            onCheckedChange={() => handleSelectUser(user)}
                        />
                    </label>
                ))
              )}
            </div>
        </ScrollArea>
        <DialogFooter>
            <Button className="w-full" onClick={handleCreate} disabled={selectedUsers.length === 0}>
                {selectedUsers.length > 1 ? 'Create Group Chat' : 'Start Chat'}
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ThemeAndBackgroundDialog({ conversation, onUpdateConversation, children }: { conversation: Conversation; onUpdateConversation: (convo: Conversation) => void; children: React.ReactNode }) {
    const { toast } = useToast();
    const [prompt, setPrompt] = React.useState('');
    const [isGenerating, setIsGenerating] = React.useState(false);
    const [generatedImage, setGeneratedImage] = React.useState<string | null>(null);
    const [isOpen, setIsOpen] = React.useState(false);
    
    const handleGenerate = async () => {
        if (!prompt) return;
        setIsGenerating(true);
        setGeneratedImage(null);
        try {
            const { imageUrl } = await generateChatBackground({ prompt });
            setGeneratedImage(imageUrl);
        } catch (e: any) {
            console.error("Background generation failed:", e);
            toast({ variant: 'destructive', title: 'Generation Failed', description: e.message || 'Could not generate background.' });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSetBackground = async () => {
        if (!generatedImage) return;

        const newTheme = {
            ...(conversation.theme || allMockThemes[0]),
            backgroundImage: generatedImage,
        };
        
        try {
            await databases.updateDocument(DATABASE_ID, CONVERSATIONS_COLLECTION_ID, conversation.id, { theme: newTheme });
            onUpdateConversation({ ...conversation, theme: newTheme });
            toast({ title: 'Background updated!' });
            setIsOpen(false);
        } catch (e: any) {
            toast({ variant: 'destructive', title: 'Update failed', description: e.message });
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Theme & Background</DialogTitle>
                    <DialogDescription>
                        Personalize your chat with a unique, AI-generated background.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    {generatedImage ? (
                        <div className="space-y-4 text-center">
                            <Image src={generatedImage} alt="Generated background" width={400} height={400} className="rounded-lg object-cover w-full aspect-square"/>
                            <p className="text-sm text-muted-foreground">Happy with this background?</p>
                            <div className="grid grid-cols-2 gap-2">
                                <Button variant="outline" onClick={() => setGeneratedImage(null)}>Try Again</Button>
                                <Button onClick={handleSetBackground}>Set as Background</Button>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={(e) => { e.preventDefault(); handleGenerate(); }} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="bg-prompt">Describe the background you want</Label>
                                <Input id="bg-prompt" placeholder="e.g., a serene, mystical forest at night" value={prompt} onChange={(e) => setPrompt(e.target.value)} />
                            </div>
                            <Button type="submit" className="w-full" disabled={isGenerating || !prompt}>
                                {isGenerating && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                {isGenerating ? 'Generating...' : 'Generate with AI'}
                            </Button>
                        </form>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
