
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Phone, Send, Video, Search, MessageSquarePlus, Check, CheckCheck, X, Heart } from 'lucide-react';
import { mockConversations, mockUsers } from '@/lib/data';
import type { Conversation, Message, User } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserAvatar } from '@/components/user-avatar';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { Badge } from '@/components/ui/badge';
import { format, isToday, isYesterday, formatDistanceToNow } from 'date-fns';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { AnimatePresence, motion } from 'framer-motion';

export default function MessagesPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isMobile = useIsMobile();
  const selectedConversationId = searchParams.get('conversationId');

  const isChatView = isMobile && selectedConversationId;

  const selectedConvo = React.useMemo(() => {
    return mockConversations.find(c => c.id === selectedConversationId);
  }, [selectedConversationId]);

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

  if (isMobile && selectedConvo) {
    return <ChatView conversation={selectedConvo} onBack={handleBack} />;
  }

  return (
    <div className="flex h-screen flex-col md:flex-row">
      <div className={cn("w-full shrink-0 border-b md:w-96 md:border-b-0 md:border-r", isChatView ? "hidden" : "block")}>
        <ConversationList 
          onSelectConvo={handleSelectConvo}
          selectedConvoId={selectedConvo?.id}
        />
      </div>

      <div className="hidden flex-1 flex-col md:flex">
        {selectedConvo ? (
          <ChatView conversation={selectedConvo} />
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

function ConversationList({ onSelectConvo, selectedConvoId }: { onSelectConvo: (convo: Conversation) => void; selectedConvoId?: string; }) {
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredConversations = mockConversations.filter(convo =>
    convo.participant.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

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
            {filteredConversations.map((convo) => (
              <ConversationItem
                key={convo.id}
                convo={convo}
                isSelected={selectedConvoId === convo.id}
                onClick={() => onSelectConvo(convo)}
              />
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}

function ConversationItem({ convo, isSelected, onClick }: { convo: Conversation, isSelected: boolean, onClick: () => void }) {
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

  return (
    <button
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors',
        isSelected ? 'bg-secondary' : 'hover:bg-accent'
      )}
    >
      <UserAvatar user={convo.participant} />
      <div className="flex-1 overflow-hidden">
        <p className="font-semibold truncate">{convo.participant.name}</p>
        <p className={cn("text-sm", convo.unreadCount > 0 ? "font-bold text-foreground" : "text-muted-foreground")}>
            {truncateMessage(lastMessage?.content)}
        </p>
      </div>
      <div className="flex flex-col items-end gap-1 text-xs text-muted-foreground">
        <span>{lastMessage ? formatTimestamp(lastMessage.timestamp) : ''}</span>
        {convo.unreadCount > 0 && <Badge variant="secondary" className="bg-primary text-primary-foreground">{convo.unreadCount}</Badge>}
      </div>
    </button>
  );
}

function ChatView({ conversation, onBack }: { conversation: Conversation; onBack?: () => void; }) {
    const [messages, setMessages] = React.useState(conversation.messages);
    const [newMessage, setNewMessage] = React.useState('');
    const [isTyping, setIsTyping] = React.useState(false);
    const currentUser = mockUsers[0];
    const scrollAreaRef = React.useRef<HTMLDivElement>(null);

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
        };
        setMessages([...messages, message]);
        setNewMessage('');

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
              // User is changing their reaction
              const newReactions = [...msg.reactions];
              if (newReactions[existingReactionIndex].emoji === emoji) {
                // Toggling off the same reaction
                return { ...msg, reactions: newReactions.filter((_, i) => i !== existingReactionIndex) };
              }
              newReactions[existingReactionIndex].emoji = emoji;
              return { ...msg, reactions: newReactions };
            } else {
              // New reaction
              return { ...msg, reactions: [...msg.reactions, { userId: currentUser.id, emoji }] };
            }
          }
          return msg;
        })
      );
    };

    React.useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight });
        }
    }, [messages]);

    const renderMessageBubble = (msg: Message, index: number) => {
        const prevMessage = messages[index - 1];
        const nextMessage = messages[index + 1];
        const isOwn = msg.sender.id === currentUser.id;
        
        const isFirstInGroup = !prevMessage || prevMessage.sender.id !== msg.sender.id || format(prevMessage.timestamp, 'p') !== format(msg.timestamp, 'p');
        const isLastInGroup = !nextMessage || nextMessage.sender.id !== msg.sender.id || format(nextMessage.timestamp, 'p') !== format(msg.timestamp, 'p');

        const bubbleClasses = cn(
            'max-w-xs rounded-lg px-3 py-2 text-sm sm:max-w-md shadow-sm relative group',
            isOwn ? 'bg-chat-outgoing text-chat-outgoing-foreground' : 'bg-card',
            isFirstInGroup && (isOwn ? 'rounded-tr-lg' : 'rounded-bl-lg'),
            isLastInGroup && (isOwn ? 'rounded-br-sm' : 'rounded-tl-sm'),
            !isFirstInGroup && (isOwn ? 'rounded-tr-sm rounded-br-sm' : 'rounded-tl-sm rounded-bl-sm'),
            !isLastInGroup && 'rounded-b-sm'
        );
        
        const showAvatar = isLastInGroup && !isOwn;
        
        return (
            <div key={msg.id} className={cn('flex items-end gap-2', isOwn ? 'justify-end' : 'justify-start')}>
                {showAvatar ? <UserAvatar user={msg.sender} className="h-8 w-8"/> : <div className="w-8"/> }
                <div className="flex flex-col items-end">
                    <div className={bubbleClasses}>
                        <p>{msg.content}</p>
                         <AnimatePresence>
                            {!isOwn && (
                                <motion.div 
                                    initial={{ opacity: 0, scale: 0.5, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.5, y: 10 }}
                                    className="absolute -top-3 -right-3 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <button onClick={() => handleReaction(msg.id, '❤️')} className="bg-card rounded-full p-1 shadow-md hover:scale-110 transition-transform">
                                        <Heart className="h-4 w-4 text-muted-foreground" />
                                    </button>
                                </motion.div>
                            )}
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

  return (
    <div className="flex h-screen flex-col">
      <header className="flex items-center gap-3 border-b p-4 bg-card">
        {onBack && (
            <Button variant="ghost" size="icon" onClick={onBack}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </Button>
        )}
        <Link href={`/profile/${conversation.participant.username}`}>
            <UserAvatar user={conversation.participant} />
        </Link>
        <div className="flex-1">
            <Link href={`/profile/${conversation.participant.username}`} className="hover:underline">
                <p className="font-semibold">{conversation.participant.name}</p>
            </Link>
            <p className="text-xs text-muted-foreground">{isTyping ? 'typing...' : conversation.participant.isOnline ? 'Online' : 'Offline'}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Link href={`/call?type=video&userId=${conversation.participant.id}`} passHref>
            <Button variant="ghost" size="icon">
              <Video className="h-5 w-5 text-muted-foreground" />
            </Button>
          </Link>
          <Link href={`/call?type=audio&userId=${conversation.participant.id}`} passHref>
            <Button variant="ghost" size="icon">
              <Phone className="h-5 w-5 text-muted-foreground" />
            </Button>
          </Link>
        </div>
      </header>
      <ScrollArea ref={scrollAreaRef} className="flex-1 bg-secondary/30">
        <div className="p-4 sm:p-6 flex flex-col gap-1">
          {messages.map((msg, index) => renderMessageBubble(msg, index))}
           {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground pt-20 flex-grow">
                <UserAvatar user={conversation.participant} className="w-24 h-24 mb-4" />
                <h3 className="font-bold text-xl text-foreground">Start a conversation</h3>
                <p>with {conversation.participant.name}</p>
            </div>
          )}
        </div>
      </ScrollArea>
      <footer className="border-t p-2 sm:p-4 bg-card">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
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
                                    <UserAvatar user={user} />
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
