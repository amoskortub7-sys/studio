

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
    Reply,
    ArrowDown,
    Paperclip,
    Image as ImageIcon,
} from 'lucide-react';
import { mockConversations, mockUsers, getImage } from '@/lib/data';
import type { Conversation, Message, User } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserAvatar } from '@/components/user-avatar';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { Badge } from '@/components/ui/badge';
import { format, isToday, isYesterday, formatDistanceToNow, isSameDay } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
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
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';


export default function MessagesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isMobile = useIsMobile();
  const selectedConversationId = searchParams.get('conversationId');

  const [conversations, setConversations] = React.useState(mockConversations);

  const selectedConvo = React.useMemo(() => {
    return conversations.find(c => c.id === selectedConversationId);
  }, [selectedConversationId, conversations]);

  const handleSelectConvo = (convo: Conversation) => {
    if (isMobile) {
      router.push(`/messages?conversationId=${convo.id}`);
    } else {
      router.replace(`/messages?conversationId=${convo.id}`);
    }
  };
  
  const handleBack = () => {
    router.push('/messages');
  };

  const handleUpdateConversation = (updatedConvo: Conversation) => {
    setConversations(prev => prev.map(c => c.id === updatedConvo.id ? updatedConvo : c));
  }

  if (isMobile && selectedConvo) {
    return <ChatView conversation={selectedConvo} onBack={handleBack} onUpdateConversation={handleUpdateConversation}/>;
  }

  return (
    <div className="flex h-screen flex-col md:flex-row">
      <div className={cn("w-full shrink-0 border-b md:w-96 md:border-b-0 md:border-r", isChatView ? "hidden" : "block")}>
        <ConversationList 
          conversations={conversations}
          onSelectConvo={handleSelectConvo}
          onUpdateConversation={handleUpdateConversation}
          selectedConvoId={selectedConvo?.id}
        />
      </div>

      <div className="hidden flex-1 flex-col md:flex">
        {selectedConvo ? (
          <ChatView conversation={selectedConvo} onUpdateConversation={handleUpdateConversation} />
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

function ConversationList({ conversations, onSelectConvo, selectedConvoId, onUpdateConversation }: { conversations: Conversation[], onSelectConvo: (convo: Conversation) => void; selectedConvoId?: string; onUpdateConversation: (convo: Conversation) => void;}) {
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredConversations = conversations.filter(convo =>
    convo.participant.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const pinned = filteredConversations.filter(c => c.isPinned);
  const unpinned = filteredConversations.filter(c => !c.isPinned);

  return (
    <div className="w-full shrink-0 border-b md:w-96 md:border-b-0 md:border-r">
      <div className="flex h-full flex-col">
        <header className="border-b p-4">
            <div className="flex items-center justify-between mb-4">
                <h2 className="font-headline text-2xl font-bold">Chats</h2>
                 <div className="flex items-center gap-2">
                    <NewMessageDialog onSelectUser={(user) => {
                      const convo = mockConversations.find(c => c.participant.id === user.id);
                      if (convo) onSelectConvo(convo);
                    }}>
                       <Button variant="ghost" size="icon">
                        <MessageSquarePlus className="h-5 w-5 text-muted-foreground"/>
                      </Button>
                    </NewMessageDialog>
                </div>
            </div>
             <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search conversations..." 
                    className="pl-9"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
            </div>
        </header>
        <ScrollArea className="flex-1">
          <div className="p-2">
            {pinned.length > 0 && (
                <div className="mb-2">
                    <p className="px-3 text-xs font-semibold text-muted-foreground">PINNED</p>
                    {pinned.map((convo) => (
                      <ConversationItem
                        key={convo.id}
                        convo={convo}
                        isSelected={selectedConvoId === convo.id}
                        onClick={() => onSelectConvo(convo)}
                        onUpdateConversation={onUpdateConversation}
                      />
                    ))}
                </div>
            )}
            {unpinned.map((convo) => (
              <ConversationItem
                key={convo.id}
                convo={convo}
                isSelected={selectedConvoId === convo.id}
                onClick={() => onSelectConvo(convo)}
                onUpdateConversation={onUpdateConversation}
              />
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

function ConversationItem({ convo, isSelected, onClick, onUpdateConversation }: { convo: Conversation, isSelected: boolean, onClick: () => void, onUpdateConversation: (convo: Conversation) => void; }) {
  const lastMessage = convo.messages[convo.messages.length - 1];

  const truncateMessage = (message: string | undefined) => {
    if (!message) return 'No messages yet';
    const words = message.split(' ');
    if (words.length > 5) {
      return words.slice(0, 5).join(' ') + '...';
    }
    return message;
  };

  const formatTimestamp = (date: Date) => {
    if (isToday(date)) return format(date, 'p');
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'P');
  }

  const { toast } = useToast();

  const handleTogglePin = () => {
    onUpdateConversation({ ...convo, isPinned: !convo.isPinned });
    toast({ title: convo.isPinned ? 'Unpinned conversation' : 'Pinned conversation' });
  };
  
  const handleToggleMute = () => {
    onUpdateConversation({ ...convo, isMuted: !convo.isMuted });
    toast({ title: convo.isMuted ? 'Unmuted conversation' : 'Muted conversation' });
  };


  return (
     <div className="relative group">
        <button
          onClick={onClick}
          className={cn(
            'flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors',
            isSelected ? 'bg-secondary' : 'hover:bg-accent'
          )}
        >
          <UserAvatar user={convo.participant} isOnline={convo.participant.isOnline} />
          <div className="flex-1 overflow-hidden">
            <p className="font-semibold truncate flex items-center gap-2">
                {convo.participant.name}
                {convo.isMuted && <BellOff className="h-4 w-4 text-muted-foreground"/>}
            </p>
            <p className={cn("text-sm truncate", convo.unreadCount > 0 ? "font-bold text-foreground" : "text-muted-foreground")}>
                 {lastMessage?.image ? (
                    <span className="flex items-center gap-1"><ImageIcon className="h-4 w-4"/> Image</span>
                ) : lastMessage?.content ? (
                    truncateMessage(lastMessage.content)
                ) : (
                    'No messages yet'
                )}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1 text-xs text-muted-foreground">
            <span>{lastMessage ? formatTimestamp(lastMessage.timestamp) : ''}</span>
            {convo.unreadCount > 0 && <Badge variant="secondary" className="bg-primary text-primary-foreground">{convo.unreadCount}</Badge>}
          </div>
        </button>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="absolute top-1/2 -translate-y-1/2 right-2 h-8 w-8 rounded-full opacity-0 group-hover:opacity-100">
                    <MoreVertical className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleTogglePin}>
                    {convo.isPinned ? <PinOff className="mr-2 h-4 w-4" /> : <Pin className="mr-2 h-4 w-4" />}
                    <span>{convo.isPinned ? 'Unpin' : 'Pin'}</span>
                </DropdownMenuItem>
                 <DropdownMenuItem onClick={handleToggleMute}>
                    <BellOff className="mr-2 h-4 w-4" />
                    <span>{convo.isMuted ? 'Unmute' : 'Mute'}</span>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
     </div>
  );
}

function ChatView({ conversation, onBack, onUpdateConversation }: { conversation: Conversation; onBack?: () => void; onUpdateConversation: (convo: Conversation) => void; }) {
    const [messages, setMessages] = React.useState(conversation.messages);
    const [newMessage, setNewMessage] = React.useState('');
    const [isTyping, setIsTyping] = React.useState(false);
    const currentUser = mockUsers[0];
    const scrollAreaRef = React.useRef<HTMLDivElement>(null);
    const [replyTo, setReplyTo] = React.useState<Message | null>(null);
    const { toast } = useToast();

    // In-chat search state
    const [chatSearchQuery, setChatSearchQuery] = React.useState('');
    const [isSearching, setIsSearching] = React.useState(false);
    const [searchIndex, setSearchIndex] = React.useState(0);
    const searchResultsRef = React.useRef<HTMLElement[]>([]);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const message: Message = {
            id: `msg-${Date.now()}`,
            sender: currentUser,
            content: newMessage,
            timestamp: new Date(),
            status: 'sent',
            reactions: [],
            replyTo: replyTo || undefined,
        };
        setMessages([...messages, message]);
        setNewMessage('');
        setReplyTo(null);

        // Simulate typing from other user and read receipts
        setTimeout(() => {
          setMessages(prev => prev.map(m => m.id === message.id ? {...m, status: 'delivered'} : m));
          setIsTyping(true);
        }, 500);
        
        setTimeout(() => {
           setMessages(prev => prev.map(m => m.id === message.id ? {...m, status: 'read'} : m));
           setIsTyping(false);
        }, 2000);
    }
    
    const handleReaction = (messageId: string, emoji: string) => {
      setMessages(prevMessages => 
        prevMessages.map(msg => {
          if (msg.id === messageId) {
            const existingReactionIndex = msg.reactions.findIndex(r => r.userId === currentUser.id);
            if (existingReactionIndex > -1) {
              const newReactions = [...msg.reactions];
              if (newReactions[existingReactionIndex].emoji === emoji) {
                return { ...msg, reactions: newReactions.filter((_, i) => i !== existingReactionIndex) };
              }
              newReactions[existingReactionIndex].emoji = emoji;
              return { ...msg, reactions: newReactions };
            } else {
              return { ...msg, reactions: [...msg.reactions, { userId: currentUser.id, emoji }] };
            }
          }
          return msg;
        })
      );
    };

    const handleSendImage = () => {
        const message: Message = {
            id: `msg-${Date.now()}`,
            sender: currentUser,
            content: '',
            image: getImage('post1'),
            timestamp: new Date(),
            status: 'sent',
            reactions: [],
        };
        setMessages([...messages, message]);
    }

    React.useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight });
        }
    }, [messages]);

    const renderMessageGroup = (group: Message[], groupIndex: number) => {
        const messageDate = group[0].timestamp;
        let dateLabel;
        if (isToday(messageDate)) {
            dateLabel = "Today";
        } else if (isYesterday(messageDate)) {
            dateLabel = "Yesterday";
        } else {
            dateLabel = format(messageDate, 'MMMM d, yyyy');
        }

        return (
            <div key={groupIndex} className="flex flex-col gap-1">
                <div className="relative my-4 flex justify-center">
                    <Separator className="absolute top-1/2 -z-10" />
                    <span className="bg-secondary/30 px-2 text-xs text-muted-foreground rounded-full">{dateLabel}</span>
                </div>
                 {group.map((msg, index) => renderMessageBubble(msg, group, index))}
            </div>
        )
    }

    const messageGroups = messages.reduce((groups, message) => {
        const lastGroup = groups[groups.length - 1];
        if (lastGroup && isSameDay(lastGroup[0].timestamp, message.timestamp)) {
            lastGroup.push(message);
        } else {
            groups.push([message]);
        }
        return groups;
    }, [] as Message[][]);

    const renderMessageBubble = (msg: Message, group: Message[], index: number) => {
        const prevMessage = group[index - 1];
        const nextMessage = group[index + 1];
        const isOwn = msg.sender.id === currentUser.id;
        
        const isFirstInGroup = !prevMessage || prevMessage.sender.id !== msg.sender.id || (prevMessage.timestamp.getTime() - msg.timestamp.getTime() > 60000);
        const isLastInGroup = !nextMessage || nextMessage.sender.id !== msg.sender.id || (msg.timestamp.getTime() - nextMessage.timestamp.getTime() > 60000);

        const bubbleClasses = cn(
            'max-w-xs rounded-lg text-sm sm:max-w-md shadow-sm relative group',
             !msg.image && 'px-3 py-2',
            isOwn ? 'bg-chat-outgoing text-chat-outgoing-foreground' : 'bg-card',
            isOwn ? (isFirstInGroup ? 'rounded-tr-lg' : 'rounded-tr-sm') : (isFirstInGroup ? 'rounded-tl-lg' : 'rounded-tl-sm'),
            isOwn ? (isLastInGroup ? 'rounded-br-sm' : 'rounded-br-sm') : (isLastInGroup ? 'rounded-bl-sm' : 'rounded-bl-sm'),
            isOwn ? 'rounded-bl-lg' : 'rounded-br-lg'
        );
        
        const showAvatar = isLastInGroup && !isOwn;
        
        const contentWithHighlight = chatSearchQuery && isSearching && msg.content ? 
            msg.content.split(new RegExp(`(${chatSearchQuery})`, 'gi')).map((part, i) => 
                part.toLowerCase() === chatSearchQuery.toLowerCase() ? 
                <mark key={i} className="bg-yellow-300/50 rounded-sm" ref={el => el && searchResultsRef.current.push(el)}>{part}</mark> : part
            ) : msg.content;
        
        return (
            <div key={msg.id} className={cn('flex items-end gap-2', isOwn ? 'justify-end' : 'justify-start')}>
                {showAvatar ? <UserAvatar user={msg.sender} className="h-8 w-8"/> : <div className="w-8"/> }
                <div className="flex flex-col gap-1 items-start" style={{alignItems: isOwn ? 'flex-end' : 'flex-start'}}>
                    {msg.replyTo && (
                        <div className="text-xs text-muted-foreground bg-secondary/80 border-l-2 border-primary/50 pl-2 pr-3 py-1 rounded-md max-w-xs truncate">
                           Replying to <strong>{msg.replyTo.sender.id === currentUser.id ? 'yourself' : msg.replyTo.sender.name.split(' ')[0]}</strong>: "{msg.replyTo.content}"
                        </div>
                    )}
                    <div className={bubbleClasses}>
                        {msg.image ? (
                            <Image 
                                src={msg.image.imageUrl} 
                                alt="Sent image" 
                                width={300} 
                                height={300}
                                className="rounded-lg object-cover w-full max-w-[300px]"
                            />
                        ) : (
                            <p>{contentWithHighlight}</p>
                        )}
                         <AnimatePresence>
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.5, y: 10 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.5, y: 10 }}
                                className="absolute -top-3 -right-3 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1"
                            >
                                <button onClick={() => handleReaction(msg.id, '❤️')} className="bg-card rounded-full p-1 shadow-md hover:scale-110 transition-transform">
                                    <Heart className="h-4 w-4 text-muted-foreground" />
                                </button>
                                 <button onClick={() => setReplyTo(msg)} className="bg-card rounded-full p-1 shadow-md hover:scale-110 transition-transform">
                                    <Reply className="h-4 w-4 text-muted-foreground" />
                                </button>
                            </motion.div>
                        </AnimatePresence>
                    </div>
                    {msg.reactions && msg.reactions.length > 0 && (
                        <div className="flex gap-1 bg-card border rounded-full px-2 py-0.5 -mt-2 z-10 shadow-sm">
                            {msg.reactions.map((r, i) => (
                                <span key={i} className="text-xs">{r.emoji}</span>
                            ))}
                        </div>
                    )}
                    {isLastInGroup && (
                        <div className="flex items-center gap-1 justify-end mt-1">
                            <p className="text-right text-xs text-muted-foreground/70">{format(msg.timestamp, 'p')}</p>
                            {isOwn && <ReadReceipt status={msg.status} />}
                        </div>
                    )}
                </div>
            </div>
        )
    }

  const handleBlock = () => {
    toast({ variant: 'destructive', title: `Blocked ${conversation.participant.name}`, description: "You will no longer receive messages from them." });
  }

  const handleReport = () => {
    toast({ title: `Reported ${conversation.participant.name}`, description: "Thank you for your report." });
  }
  
  const handleChatSearch = (e: React.FormEvent) => {
    e.preventDefault();
    searchResultsRef.current = [];
    setIsSearching(true);
  }

  React.useEffect(() => {
    if(isSearching && searchResultsRef.current.length > 0) {
        setSearchIndex(searchResultsRef.current.length - 1);
        searchResultsRef.current[searchResultsRef.current.length - 1].scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [isSearching]);


  return (
    <div className="flex h-screen flex-col">
      <header className="flex items-center gap-3 border-b p-4 bg-card">
        {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Button>
        )}
        <Link href={`/profile/${conversation.participant.username}`}>
            <UserAvatar user={conversation.participant} isOnline={conversation.participant.isOnline} />
        </Link>
        <div className="flex-1">
            <Link href={`/profile/${conversation.participant.username}`} className="hover:underline">
                <p className="font-semibold">{conversation.participant.name}</p>
            </Link>
            <p className="text-xs text-muted-foreground">{isTyping ? 'typing...' : conversation.participant.isOnline ? 'Online' : formatDistanceToNow(new Date().setHours(new Date().getHours() - 3), { addSuffix: true })}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
            <AnimatePresence>
            {isSearching && (
                <motion.div initial={{width: 0, opacity: 0}} animate={{width: 150, opacity: 1}} exit={{width: 0, opacity: 0}} className="overflow-hidden">
                    <form onSubmit={handleChatSearch} className="relative">
                        <Input 
                            placeholder="Search" 
                            className="h-8 pr-8"
                            value={chatSearchQuery}
                            onChange={e => {
                                setChatSearchQuery(e.target.value);
                                if (!e.target.value) setIsSearching(false);
                            }}
                        />
                        <Search className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    </form>
                </motion.div>
            )}
            </AnimatePresence>
            <Button variant="ghost" size="icon" onClick={() => setIsSearching(!isSearching)}>
              <Search className="h-5 w-5 text-muted-foreground" />
            </Button>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <MoreVertical className="h-5 w-5 text-muted-foreground" />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                     <DropdownMenuItem asChild><Link href={`/call?type=video&userId=${conversation.participant.id}`}><Video className="mr-2 h-4 w-4"/> Video Call</Link></DropdownMenuItem>
                     <DropdownMenuItem asChild><Link href={`/call?type=audio&userId=${conversation.participant.id}`}><Phone className="mr-2 h-4 w-4"/> Audio Call</Link></DropdownMenuItem>
                     <DropdownMenuSeparator/>
                     <DropdownMenuItem onClick={handleBlock}><ShieldX className="mr-2 h-4 w-4"/> Block</DropdownMenuItem>
                     <DropdownMenuItem onClick={handleReport}><AlertTriangle className="mr-2 h-4 w-4"/> Report</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </header>
      <ScrollArea ref={scrollAreaRef} className="flex-1 bg-secondary/30">
        <div className="p-4 sm:p-6 flex flex-col gap-1">
          {messageGroups.map((group, index) => renderMessageGroup(group, index))}
           {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground pt-20 flex-grow">
                <UserAvatar user={conversation.participant} className="w-24 h-24 mb-4" />
                <h3 className="font-bold text-xl text-foreground">Start a conversation</h3>
                <p>with {conversation.participant.name}</p>
            </div>
          )}
        </div>
      </ScrollArea>
       {isSearching && searchResultsRef.current.length > 0 && (
        <div className="border-t p-2 text-sm flex items-center justify-center gap-2">
            <p>{searchIndex + 1} of {searchResultsRef.current.length} results</p>
            <Button size="icon" variant="ghost" className="h-7 w-7"><ArrowDown className="h-4 w-4"/></Button>
        </div>
      )}
      <footer className="border-t p-2 sm:p-4 bg-card">
         {replyTo && (
            <div className="flex items-center justify-between text-xs text-muted-foreground bg-secondary p-2 rounded-t-md -mt-2 sm:-mt-4 mb-2 sm:mb-4 mx-2 sm:mx-4">
                <div className="border-l-2 border-primary pl-2 truncate">
                    Replying to <strong>{replyTo.sender.name}</strong>: "{replyTo.content}"
                </div>
                <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setReplyTo(null)}><X className="h-4 w-4"/></Button>
            </div>
        )}
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            <Popover>
                <PopoverTrigger asChild>
                    <Button type="button" variant="ghost" size="icon" className="rounded-full shrink-0">
                        <Paperclip className="h-5 w-5 text-muted-foreground" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-1">
                    <div className="flex flex-col">
                        <Button variant="ghost" className="justify-start gap-2" onClick={handleSendImage}>
                            <ImageIcon className="h-4 w-4" /> Photo or Video
                        </Button>
                    </div>
                </PopoverContent>
            </Popover>
          <Input 
            placeholder="Type a message..." 
            className="flex-1 rounded-full bg-secondary border-0 focus-visible:ring-1"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <Button type="submit" size="icon" className="rounded-full shrink-0">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </footer>
    </div>
  );
}

function ReadReceipt({ status }: { status: Message['status'] }) {
    if (status === 'sent') {
        return <Check className="h-4 w-4 text-muted-foreground/70" />;
    }
    if (status === 'delivered') {
        return <CheckCheck className="h-4 w-4 text-muted-foreground/70" />;
    }
    if (status === 'read') {
        return <CheckCheck className="h-4 w-4 text-blue-500" />;
    }
    return null;
}

function NewMessageDialog({ onSelectUser, children }: { onSelectUser: (user: User) => void, children: React.ReactNode }) {
    const [search, setSearch] = React.useState('');
    const currentUser = mockUsers[0];
    const friends = mockUsers.filter(u => u.id !== currentUser.id);

    const filteredFriends = friends.filter(friend => 
        friend.name.toLowerCase().includes(search.toLowerCase()) ||
        friend.username.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>New Message</DialogTitle>
                </DialogHeader>
                 <div className="relative mt-4">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input 
                        placeholder="Search friends..." 
                        className="pl-9"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                 <ScrollArea className="h-96 mt-4">
                    <div className="flex flex-col gap-2 p-1">
                        {filteredFriends.map(user => (
                            <DialogClose key={user.id} asChild>
                                <button className="flex items-center gap-3 p-2 rounded-md hover:bg-accent" onClick={() => onSelectUser(user)}>
                                    <UserAvatar user={user} isOnline={user.isOnline}/>
                                    <div className="text-left">
                                        <p className="font-semibold">{user.name}</p>
                                        <p className="text-sm text-gray-400">@{user.username}</p>
                                    </div>
                                </button>
                            </DialogClose>
                        ))}
                         {filteredFriends.length === 0 && (
                            <div className="text-center text-muted-foreground py-10">
                                <p>No friends found.</p>
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}
