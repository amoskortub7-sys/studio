
'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Phone, Send, Video, Search, MessageSquarePlus } from 'lucide-react';
import { mockConversations, mockUsers } from '@/lib/data';
import type { Conversation, Message } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserAvatar } from '@/components/user-avatar';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { Badge } from '@/components/ui/badge';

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
            <p className="text-muted-foreground">Select a conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ConversationList({ onSelectConvo, selectedConvoId }: { onSelectConvo: (convo: Conversation) => void; selectedConvoId?: string; }) {
  return (
    <div className="w-full shrink-0 border-b md:w-96 md:border-b-0 md:border-r">
      <div className="flex h-full flex-col">
        <header className="border-b p-4">
            <div className="flex items-center justify-between">
                <h2 className="font-headline text-2xl font-bold">Chats</h2>
                 <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon">
                        <Search className="h-5 w-5 text-muted-foreground"/>
                    </Button>
                    <Button variant="ghost" size="icon">
                        <MessageSquarePlus className="h-5 w-5 text-muted-foreground"/>
                    </Button>
                </div>
            </div>
        </header>
        <ScrollArea className="flex-1">
          <div className="p-2">
            {mockConversations.map((convo) => (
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
  const unreadCount = convo.id === 'convo-2' ? 2 : 0; // Mock unread count

  const truncateMessage = (message: string | undefined) => {
    if (!message) return 'No messages yet';
    const words = message.split(' ');
    if (words.length > 5) {
      return words.slice(0, 5).join(' ') + '...';
    }
    return message;
  };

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
        <p className="text-sm text-muted-foreground">{truncateMessage(lastMessage?.content)}</p>
      </div>
      <div className="flex flex-col items-end gap-1 text-xs text-muted-foreground">
        <span>{lastMessage?.timestamp.split(' ')[0]}</span>
        {unreadCount > 0 && <Badge variant="secondary" className="bg-green-500 text-white">{unreadCount}</Badge>}
      </div>
    </button>
  );
}

function ChatView({ conversation, onBack }: { conversation: Conversation; onBack?: () => void; }) {
    const [messages, setMessages] = React.useState(conversation.messages);
    const [newMessage, setNewMessage] = React.useState('');
    const currentUser = mockUsers[0];
    const scrollAreaRef = React.useRef<HTMLDivElement>(null);

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        const message: Message = {
            id: `msg-${Date.now()}`,
            sender: currentUser,
            content: newMessage,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages([...messages, message]);
        setNewMessage('');
    }

    React.useEffect(() => {
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight, behavior: 'smooth' });
        }
    }, [messages]);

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
        <Link href={`/profile/${conversation.participant.username}`} className="hover:underline">
            <p className="font-semibold">{conversation.participant.name}</p>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/call?type=video" passHref>
            <Button variant="ghost" size="icon">
              <Video className="h-5 w-5 text-muted-foreground" />
            </Button>
          </Link>
          <Link href="/call?type=audio" passHref>
            <Button variant="ghost" size="icon">
              <Phone className="h-5 w-5 text-muted-foreground" />
            </Button>
          </Link>
        </div>
      </header>
      <ScrollArea ref={scrollAreaRef} className="flex-1">
        <div className="p-4 sm:p-6 flex flex-col-reverse space-y-4 space-y-reverse min-h-full">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'flex items-end gap-2',
                msg.sender.id === currentUser.id ? 'justify-end' : 'justify-start'
              )}
            >
              <div
                className={cn(
                  'max-w-xs rounded-lg px-3 py-2 text-sm sm:max-w-md shadow-sm',
                  msg.sender.id === currentUser.id
                    ? 'bg-chat-outgoing text-chat-outgoing-foreground'
                    : 'bg-card'
                )}
              >
                <p>{msg.content}</p>
                <p className="text-right text-xs text-muted-foreground/70 mt-1">{msg.timestamp}</p>
              </div>
            </div>
          ))}
           {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground pt-20 flex-grow">
                <UserAvatar user={conversation.participant} className="w-24 h-24 mb-4" />
                <h3 className="font-bold text-xl text-foreground">Start a conversation</h3>
                <p>with {conversation.participant.name}</p>
            </div>
          )}
        </div>
      </ScrollArea>
      <footer className="border-t p-2 sm:p-4 bg-secondary/50">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <Input 
            placeholder="Type a message..." 
            className="flex-1 rounded-full bg-card"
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
