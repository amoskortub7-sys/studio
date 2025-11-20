'use client';

import * as React from 'react';
import Link from 'next/link';
import { Phone, Send, Video } from 'lucide-react';
import { mockConversations, mockUsers } from '@/lib/data';
import type { Conversation, Message } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserAvatar } from '@/components/user-avatar';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';

export default function MessagesPage() {
  const [selectedConvo, setSelectedConvo] = React.useState<Conversation>(mockConversations[0]);

  return (
    <div className="flex h-screen flex-col md:flex-row">
      <div className="w-full shrink-0 border-b md:w-80 md:border-b-0 md:border-r">
        <div className="flex h-full flex-col">
          <header className="border-b p-4">
            <h2 className="font-headline text-2xl font-bold">Messages</h2>
          </header>
          <ScrollArea className="flex-1">
            <div className="p-2">
              {mockConversations.map((convo) => (
                <ConversationItem
                  key={convo.id}
                  convo={convo}
                  isSelected={selectedConvo?.id === convo.id}
                  onClick={() => setSelectedConvo(convo)}
                />
              ))}
            </div>
          </ScrollArea>
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        {selectedConvo ? (
          <ChatView conversation={selectedConvo} />
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-muted-foreground">Select a conversation to start chatting</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ConversationItem({ convo, isSelected, onClick }: { convo: Conversation, isSelected: boolean, onClick: () => void }) {
  const lastMessage = convo.messages[convo.messages.length - 1];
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
        <p className="font-semibold">{convo.participant.name}</p>
        <p className="truncate text-sm text-muted-foreground">{lastMessage?.content || 'No messages yet'}</p>
      </div>
    </button>
  );
}

function ChatView({ conversation }: { conversation: Conversation }) {
    const [messages, setMessages] = React.useState(conversation.messages);
    const [newMessage, setNewMessage] = React.useState('');
    const currentUser = mockUsers[0];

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

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center gap-3 border-b p-4">
        <UserAvatar user={conversation.participant} />
        <p className="font-semibold">{conversation.participant.name}</p>
        <div className="ml-auto flex items-center gap-2">
          <Link href="/call?type=audio" passHref>
            <Button variant="ghost" size="icon" asChild>
              <a><Phone className="h-5 w-5 text-muted-foreground" /></a>
            </Button>
          </Link>
          <Link href="/call?type=video" passHref>
            <Button variant="ghost" size="icon" asChild>
              <a><Video className="h-5 w-5 text-muted-foreground" /></a>
            </Button>
          </Link>
        </div>
      </header>
      <ScrollArea className="flex-1 bg-secondary/30">
        <div className="p-4 sm:p-6 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'flex items-end gap-2',
                msg.sender.id === currentUser.id ? 'justify-end' : 'justify-start'
              )}
            >
              {msg.sender.id !== currentUser.id && <UserAvatar user={msg.sender} className="h-8 w-8" />}
              <div
                className={cn(
                  'max-w-xs rounded-2xl px-4 py-2 sm:max-w-md',
                  msg.sender.id === currentUser.id
                    ? 'rounded-br-none bg-primary text-primary-foreground'
                    : 'rounded-bl-none bg-card'
                )}
              >
                <p>{msg.content}</p>
              </div>
              {msg.sender.id === currentUser.id && <UserAvatar user={msg.sender} className="h-8 w-8" />}
            </div>
          ))}
        </div>
      </ScrollArea>
      <footer className="border-t p-4">
        <form onSubmit={handleSendMessage} className="relative">
          <Input 
            placeholder="Type a message..." 
            className="pr-12"
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
          />
          <Button type="submit" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </footer>
    </div>
  );
}
