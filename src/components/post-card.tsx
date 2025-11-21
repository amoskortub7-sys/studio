'use client';

import Image from 'next/image';
import * as React from 'react';
import { Heart, MessageCircle, Bookmark, MoreHorizontal } from 'lucide-react';
import type { Post, Poll } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { UserAvatar } from './user-avatar';
import { cn } from '@/lib/utils';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';

export function PostCard({ post }: { post: Post }) {
  return (
    <Card className="rounded-none border-x-0 border-b border-t-0 shadow-none sm:rounded-lg sm:border">
      <CardHeader className="flex-row items-center gap-3 p-3">
        <UserAvatar user={post.author} className="h-9 w-9" />
        <div className="flex-1">
          <p className="font-semibold">{post.author.name}</p>
          <p className="text-xs text-muted-foreground">@{post.author.username}</p>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-5 w-5" />
        </Button>
      </CardHeader>
      
      <CardContent className="p-3 pt-0">
        <p className="mb-3">{post.content}</p>

        {post.video && (
             <div className="relative aspect-video w-full overflow-hidden rounded-lg border">
                <video src={post.video} className="w-full h-full object-cover" controls playsInline />
            </div>
        )}

        {post.image && (
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg border">
            <Image
                src={post.image.imageUrl}
                alt={post.image.description}
                fill
                className="object-cover"
                data-ai-hint={post.image.imageHint}
            />
            </div>
        )}

        {post.poll && (
            <PollDisplay poll={post.poll} />
        )}
      </CardContent>

      <CardContent className="p-3">
         <div className="flex items-center justify-between text-muted-foreground">
          <div className="flex items-center gap-2">
            <ActionButton icon={Heart} />
            <ActionButton icon={MessageCircle} />
          </div>
          <ActionButton icon={Bookmark} />
        </div>
        <div className="mt-2 space-y-1 text-sm">
            <p className="font-semibold">{post.likes.toLocaleString()} likes</p>
            <p>
                <span className="mr-2 font-semibold">{post.author.username}</span>
                {post.content}
            </p>
            <p className="text-xs text-muted-foreground">View all {post.comments.toLocaleString()} comments</p>
            <p className="text-xs uppercase text-muted-foreground">{post.createdAt}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function PollDisplay({ poll }: { poll: Poll }) {
  const [selectedOption, setSelectedOption] = React.useState<string | null>(null);
  const hasVoted = selectedOption !== null;

  return (
    <div className="mt-4 rounded-lg border p-4">
      <h3 className="font-semibold">{poll.question}</h3>
      <RadioGroup
        value={selectedOption || undefined}
        onValueChange={setSelectedOption}
        className="mt-3 space-y-2"
        disabled={hasVoted}
      >
        {poll.options.map((option, index) => {
          const percentage = hasVoted ? Math.round((option.votes / poll.totalVotes) * 100) : 0;
          const isSelected = selectedOption === option.text;
          return (
            <div key={index}>
              {hasVoted ? (
                <div className="flex items-center justify-between text-sm">
                  <p className={cn(isSelected && 'font-bold')}>{option.text}</p>
                  <p className={cn(isSelected && 'font-bold')}>{percentage}%</p>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value={option.text} id={`poll-option-${index}`} />
                  <Label htmlFor={`poll-option-${index}`} className="flex-1 cursor-pointer">{option.text}</Label>
                </div>
              )}
              {hasVoted && (
                <div className="relative mt-1 h-2 rounded-full bg-secondary">
                  <div
                    className="absolute h-2 rounded-full bg-primary"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              )}
            </div>
          );
        })}
      </RadioGroup>
      <div className="mt-4 text-xs text-muted-foreground">
        <p>{poll.totalVotes} votes</p>
      </div>
       {!hasVoted && (
        <Button onClick={() => setSelectedOption(poll.options[0].text)} className="mt-3 w-full" disabled={!selectedOption}>
          Vote
        </Button>
      )}
    </div>
  );
}


function ActionButton({ icon: Icon }: { icon: React.ElementType }) {
  return (
    <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-foreground">
      <Icon className="h-6 w-6" />
    </Button>
  );
}
