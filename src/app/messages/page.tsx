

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
import { collection, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useVoiceRecorder } from 'react-voice-recorder-player';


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

  React.useEffect(() => {
    const messagesCollectionRef = collection(db, 'conversations', conversation.id, 'messages');
    const q = query(messagesCollectionRef, orderBy('timestamp', 'asc'));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const fetchedMessages = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          timestamp: data.timestamp instanceof Timestamp ? data.timestamp.toDate() : new Date(),
        } as Message;
      });
      setMessages(fetchedMessages);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [conversation.id]);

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
        if (prevMsg && prevMsg.sender.id === msg.sender.id && (new Date(msg.timestamp).getTime() - new Date(prevMsg.timestamp).getTime()) < 300000 /* 5 mins */) {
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

      <ScrollArea className="flex-1 bg-secondary/30" ref={scrollAreaRef}>
         <div className="p-4 space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="animate-spin" />
            </div>
          ) : (
             renderMessageGroups().map((group, index) => (
                <MessageGroup key={index} group={group} currentUser={currentUser} />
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

// ... rest of the file is identical
]];></content>
  </change>
  <change>
    <file>/src/services/chatService.ts</file>
    <content><![CDATA[

'use server';
import { type User, type Message, type Conversation } from '@/lib/data';
import { v4 as uuidv4 } from 'uuid';
import { db, storage } from '@/lib/firebase';
import { collection, addDoc, serverTimestamp, doc, updateDoc, writeBatch, arrayUnion, getDoc, query, where, getDocs } from 'firebase/firestore';
import { ref, uploadString, getDownloadURL } from 'firebase/storage';

function dataURLtoBlob(dataurl: string): Blob {
    const arr = dataurl.split(',');
    if (arr.length < 2) {
        throw new Error('Invalid data URL');
    }
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) {
        throw new Error('Invalid data URL: mime type not found');
    }
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new Blob([u8arr], { type: mime });
}


export async function sendMessageToDb(conversationId: string, message: Partial<Omit<Message, 'id' | 'timestamp' | 'status' | 'reactions'>>): Promise<string> {
    const conversationRef = doc(db, 'conversations', conversationId);
    const messagesCollectionRef = collection(conversationRef, 'messages');
    
    let finalMessageData = { ...message };

    // Handle image uploads from data URL
    if (message.image && message.image.imageUrl.startsWith('data:')) {
        const imageRef = ref(storage, `messages/${conversationId}/${uuidv4()}`);
        await uploadString(imageRef, message.image.imageUrl, 'data_url');
        const imageUrl = await getDownloadURL(imageRef);
        finalMessageData.image = { ...message.image, imageUrl };
    }

    // Handle video uploads from data URL
    if (message.video && message.video.startsWith('data:')) {
        const videoRef = ref(storage, `messages/${conversationId}/${uuidv4()}`);
        await uploadString(videoRef, message.video, 'data_url');
        const videoUrl = await getDownloadURL(videoRef);
        finalMessageData.video = videoUrl;
    }
    
    // Handle voice memo uploads from data URL
    if (message.voiceMemo && message.voiceMemo.src.startsWith('data:')) {
        const voiceRef = ref(storage, `messages/${conversationId}/${uuidv4()}.wav`);
        await uploadString(voiceRef, message.voiceMemo.src, 'data_url');
        const voiceUrl = await getDownloadURL(voiceRef);
        finalMessageData.voiceMemo = { ...message.voiceMemo, src: voiceUrl };
    }

    const messageDocRef = await addDoc(messagesCollectionRef, {
        ...finalMessageData,
        timestamp: serverTimestamp(),
        status: 'sent',
        reactions: []
    });

    let lastMessageContent = 'Message';
    if (message.content) {
        lastMessageContent = message.content;
    } else if (message.image) {
        lastMessageContent = 'Photo';
    } else if (message.video) {
        lastMessageContent = 'Video';
    } else if (message.voiceMemo) {
        lastMessageContent = 'Voice Note';
    } else if (message.document) {
        lastMessageContent = 'Document';
    }


    // Update the conversation's last message info
    await updateDoc(conversationRef, {
        lastMessageContent,
        lastMessageTimestamp: serverTimestamp()
    });

    return messageDocRef.id;
}

export async function createConversationInDb(participants: User[], groupName?: string): Promise<string> {
    const conversationsCollection = collection(db, 'conversations');
    
    const participantIds = participants.map(p => p.id).sort();
    
    if (participants.length === 2) {
        // Check if a conversation already exists
        const q = query(
            conversationsCollection, 
            where('type', '==', 'direct'), 
            where('participantIds', '==', participantIds)
        );
        const existingConvos = await getDocs(q);
        if (!existingConvos.empty) {
            return existingConvos.docs[0].id;
        }
    }
    
    const participantObjects = participants.map(p => ({
        id: p.id,
        name: p.name,
        username: p.username,
        avatar: p.avatar
    }));

    const newConvoData: Omit<Conversation, 'id'| 'messages' | 'unreadCount'> = {
        type: participants.length > 2 ? 'group' : 'direct',
        participants: participantObjects,
        participantIds: participantIds,
        lastMessageTimestamp: serverTimestamp(),
    };
    
    if (participants.length > 2) {
        newConvoData.name = groupName || 'New Group';
        newConvoData.adminIds = [participantIds[0]]; // Assume creator is admin
    }

    const docRef = await addDoc(conversationsCollection, newConvoData);
    return docRef.id;
}


export async function createCallSession(caller: User, receiver: User, type: 'audio' | 'video', conversationId: string): Promise<string> {
    console.log(`(Mock) Creating ${type} call session between ${caller.name} and ${receiver.name}`);
    // This could create a document in a `calls` collection
    return Promise.resolve(`session_${uuidv4()}`);
}
