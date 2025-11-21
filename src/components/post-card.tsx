
'use client';

import Image from 'next/image';
import * as React from 'react';
import { Heart, MessageCircle, MoreHorizontal, Share2 } from 'lucide-react';
import type { Post, Poll } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { UserAvatar } from './user-avatar';
import { cn } from '@/lib/utils';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { Separator } from './ui/separator';

export function PostCard({ post }: { post: Post }) {
  const isTextOnly = !post.image && !post.video && !post.poll;
  const hasBackground = post.background && post.background !== 'bg-white';

  return (
    <Card className="rounded-none border-x-0 border-t-0 shadow-none sm:rounded-xl sm:border">
      <CardHeader className="flex-row items-center gap-3 p-4">
        <UserAvatar user={post.author} className="h-10 w-10" />
        <div className="flex-1">
          <p className={cn("font-semibold", hasBackground && "text-white/90")}>
            {post.author.name}
            {post.coAuthors && post.coAuthors.length > 0 && (
                <span className="ml-1 font-normal text-muted-foreground">
                    with {post.coAuthors.map(author => author.name).join(', ')}
                </span>
            )}
          </p>
          <p className={cn("text-xs text-muted-foreground", hasBackground && "text-white/70")}>{post.createdAt}</p>
        </div>
        <Button variant="ghost" size="icon" className={cn("h-9 w-9", hasBackground && "text-white/90 hover:bg-white/20 hover:text-white")}>
            <MoreHorizontal className="h-5 w-5" />
        </Button>
      </CardHeader>
      
      <CardContent className={cn("px-4 pb-2 pt-0", hasBackground && "p-0")}>
        {hasBackground ? (
          <div
            className={cn(
                'relative w-full aspect-square flex items-center justify-center p-6 -mx-4 sm:mx-0 sm:rounded-lg',
                post.background?.startsWith('bg-gradient') ? post.background : ''
            )}
            style={{ backgroundImage: post.background?.startsWith('https') ? `url(${post.background})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}
          >
            <div className="absolute inset-0 bg-black/20" />
            <p className="relative text-center text-2xl font-bold text-white">{post.content}</p>
          </div>
        ) : (
          <p className="mb-4">{post.content}</p>
        )}

        {!hasBackground && post.video && (
             <div className="relative -mx-4 sm:mx-0 sm:rounded-lg overflow-hidden border-y sm:border">
                 <video src={post.video} className="w-full h-full object-cover" controls playsInline />
            </div>
        )}

        {!hasBackground && post.image && (
            <div className="relative -mx-4 sm:mx-0 sm:rounded-lg overflow-hidden border-y sm:border">
                <div className="relative aspect-video w-full">
                <Image
                    src={post.image.imageUrl}
                    alt={post.image.description}
                    fill
                    className="object-cover"
                    data-ai-hint={post.image.imageHint}
                />
                </div>
            </div>
        )}

        {!hasBackground && post.poll && (
            <PollDisplay poll={post.poll} />
        )}
      </CardContent>

      <CardFooter className="flex-col items-start gap-2 p-4 pt-2">
         <div className="flex w-full items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
                <div className="p-1 rounded-full bg-primary/90">
                    <Heart className="h-3 w-3 text-primary-foreground fill-current" />
                </div>
                <span>{post.likes.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-4">
                <span>{post.comments.toLocaleString()} comments</span>
                <span>{post.shares.toLocaleString()} shares</span>
            </div>
        </div>
        <Separator />
         <div className="grid w-full grid-cols-3 text-muted-foreground">
            <ActionButton icon={Heart} label="Like" />
            <ActionButton icon={MessageCircle} label="Comment" />
            <ActionButton icon={Share2} label="Share" />
        </div>
      </CardFooter>
    </Card>
  );
}

function PollDisplay({ poll }: { poll: Poll }) {
  const [selectedOption, setSelectedOption] = React.useState<string | null>(null);
  const [voted, setVoted] = React.useState(false);
  const totalVotes = poll.totalVotes + (voted ? 1 : 0);

  const handleVote = () => {
    setVoted(true);
  }

  const handleOptionChange = (value: string) => {
    setSelectedOption(value);
  };

  return (
    <div className="mt-4 rounded-lg border p-4">
      <h3 className="font-semibold">{poll.question}</h3>
      <RadioGroup
        value={selectedOption || undefined}
        onValueChange={handleOptionChange}
        className="mt-3 space-y-2"
      >
        {poll.options.map((option, index) => {
          const isSelected = selectedOption === option.text;
          const voteCount = option.votes + (isSelected && voted && !poll.options.find(o => o.text === selectedOption) ? 1 : 0);
          const percentage = voted ? Math.round((voteCount / totalVotes) * 100) : 0;
          
          return (
            <div key={index}>
              {voted ? (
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
              {voted && (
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
        <p>{totalVotes} votes</p>
      </div>
       {!voted && (
        <Button onClick={handleVote} className="mt-3 w-full" disabled={!selectedOption}>
          Vote
        </Button>
      )}
       {voted && (
        <Button variant="outline" onClick={() => setSelectedOption(null)} className="mt-3 w-full" >
          Change Vote
        </Button>
      )}
    </div>
  );
}


function ActionButton({ icon: Icon, label }: { icon: React.ElementType, label: string }) {
  return (
    <Button variant="ghost" className="w-full text-muted-foreground hover:text-foreground">
      <Icon className="h-5 w-5" />
      <span className="ml-2 hidden sm:inline-block">{label}</span>
    </Button>
  );
}
