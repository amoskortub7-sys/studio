

'use client';

import Image from 'next/image';
import Link from 'next/link';
import * as React from 'react';
import { Heart, MessageCircle, MoreHorizontal, Share2, Link as LinkIcon, Send, Pin } from 'lucide-react';
import type { Post, Poll, LinkPreview, ImagePlaceholder, Comment, User } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { UserAvatar } from './user-avatar';
import { cn, formatNumber } from '@/lib/utils';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { mockUsers } from '@/lib/data';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { ScrollArea } from './ui/scroll-area';
import { ImageLightbox } from './image-lightbox';
import { Input } from './ui/input';

const CONTENT_LENGTH_THRESHOLD = 250;

// A simple utility to parse and render content with links
const renderContent = (content: string, isExpanded: boolean) => {
    const isLongPost = content.length > CONTENT_LENGTH_THRESHOLD;
    const textToRender = isExpanded || !isLongPost
        ? content
        : `${content.substring(0, CONTENT_LENGTH_THRESHOLD)}...`;
    
    const regex = /([#@][\w_]+)/g;
    const parts = textToRender.split(regex);

    return (
        <>
            {parts.map((part, index) => {
                if (part.match(regex)) {
                    const isHashtag = part.startsWith('#');
                    const url = isHashtag ? `/search?q=${part.substring(1)}` : `/profile/${part.substring(1)}`;
                    return (
                        <Link key={index} href={url} className="text-primary hover:underline">
                            {part}
                        </Link>
                    );
                }
                return part;
            })}
        </>
    );
};


export function PostCard({ post }: { post: Post }) {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const { toast } = useToast();
  const [isLiked, setIsLiked] = React.useState(false);
  const [likeCount, setLikeCount] = React.useState(post.likedBy.length);
  const [isCommentSectionOpen, setIsCommentSectionOpen] = React.useState(false);
  
  const [lightboxImages, setLightboxImages] = React.useState<string[]>([]);
  const [lightboxStartIndex, setLightboxStartIndex] = React.useState(0);
  const [isLightboxOpen, setIsLightboxOpen] = React.useState(false);


  const hasBackground = post.background && post.background !== 'bg-white';
  const isLongPost = post.content.length > CONTENT_LENGTH_THRESHOLD;
  const postUrl = typeof window !== 'undefined' ? `${window.location.origin}/post/${post.id}` : '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(postUrl);
    toast({ title: 'Link copied!' });
  };
  
  const handleLike = () => {
    if (isLiked) {
      setLikeCount(prev => prev - 1);
    } else {
      setLikeCount(prev => prev + 1);
    }
    setIsLiked(!isLiked);
  }
  
  const handleComment = () => {
    setIsCommentSectionOpen(!isCommentSectionOpen);
  }

  const openLightbox = (images: ImagePlaceholder[], startIndex: number) => {
    setLightboxImages(images.map(img => img.imageUrl));
    setLightboxStartIndex(startIndex);
    setIsLightboxOpen(true);
  };
  const closeLightbox = () => setIsLightboxOpen(false);


  return (
    <>
      <ImageLightbox 
        isOpen={isLightboxOpen}
        images={lightboxImages}
        startIndex={lightboxStartIndex}
        onClose={closeLightbox}
        likeCount={likeCount}
        commentCount={post.comments.length}
        isLiked={isLiked}
        onLike={handleLike}
        onComment={handleComment}
        postUrl={postUrl}
      />
      <Card className={cn(
        "rounded-none border-x-0 border-t-0 shadow-none sm:rounded-xl sm:border",
        hasBackground && 'border-0 bg-transparent shadow-none'
      )}>
        {hasBackground ? (
            <div
              className={cn(
                  'relative w-full aspect-square flex flex-col justify-between p-4 sm:rounded-lg overflow-hidden',
                  post.background?.startsWith('bg-gradient') ? post.background : ''
              )}
              style={{ backgroundImage: post.background?.startsWith('https') ? `url(${post.background})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}
            >
              <div className="absolute inset-0 bg-black/20" />
              <header className="relative flex-row items-center gap-3 flex z-10">
                  <Link href={`/profile/${post.author.username}`}>
                      <UserAvatar user={post.author} className="h-10 w-10" />
                  </Link>
                  <div className="flex-1">
                    <Link href={`/profile/${post.author.username}`} className="hover:underline">
                      <p className="font-semibold text-white/90">
                          {post.author.name}
                          {post.coAuthors && post.coAuthors.length > 0 && (
                              <span className="ml-1 font-normal text-white/70">
                                  with {post.coAuthors.map(author => author.name).join(', ')}
                              </span>
                          )}
                      </p>
                    </Link>
                    <p className="text-xs text-white/70">{post.createdAt}</p>
                  </div>
                  <Button variant="ghost" size="icon" className="h-9 w-9 text-white/90 hover:bg-white/20 hover:text-white">
                      <MoreHorizontal className="h-5 w-5" />
                  </Button>
              </header>
              <div className="relative flex-1 flex items-center justify-center">
                <p className="text-center text-2xl font-bold text-white drop-shadow-md p-6">{post.content}</p>
              </div>
              <footer className="relative flex-col items-start gap-2 z-10">
                <LikesDialog post={post} likeCount={likeCount}>
                  <div className="flex w-full items-center justify-between text-sm text-white/80">
                      <div className="flex items-center gap-1">
                          <div className="p-1 rounded-full bg-white/90">
                              <Heart className="h-3 w-3 text-red-500 fill-current" />
                          </div>
                          <span>{formatNumber(likeCount)}</span>
                      </div>
                      <div className="flex items-center gap-4">
                          <span>{formatNumber(post.comments.length)} comments</span>
                          <span>{formatNumber(post.shares)} shares</span>
                      </div>
                  </div>
                </LikesDialog>
                <Separator className="bg-white/20 my-2"/>
                <div className="grid w-full grid-cols-3 text-white/90">
                      <ActionButton icon={Heart} label="Like" isBackgroundPost onClick={handleLike} isLiked={isLiked} />
                      <ActionButton icon={MessageCircle} label="Comment" isBackgroundPost onClick={handleComment} />
                      <ShareDialog postUrl={postUrl}>
                        <div role="button" className="w-full">
                          <ActionButton icon={Share2} label="Share" isBackgroundPost />
                        </div>
                      </ShareDialog>
                  </div>
              </footer>
            </div>
        ) : (
          <>
            <CardHeader className="flex-row items-center gap-3 p-4">
              <Link href={`/profile/${post.author.username}`}>
                  <UserAvatar user={post.author} className="h-10 w-10" />
              </Link>
              <div className="flex-1">
                <Link href={`/profile/${post.author.username}`} className="hover:underline">
                    <p className="font-semibold">
                      {post.author.name}
                      {post.coAuthors && post.coAuthors.length > 0 && (
                          <span className="ml-1 font-normal text-muted-foreground">
                              with {post.coAuthors.map(author => author.name).join(', ')}
                          </span>
                      )}
                    </p>
                </Link>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <p>{post.createdAt}</p>
                  {post.isPinned && <Pin className="w-3 h-3" />}
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                      <MoreHorizontal className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem>Follow {post.author.name}</DropdownMenuItem>
                  <DropdownMenuItem>Mute post</DropdownMenuItem>
                  <DropdownMenuItem>Block user</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            
            <CardContent className="px-4 pb-2 pt-0">
              <p className="mb-4 whitespace-pre-wrap">
                {renderContent(post.content, isExpanded)}
                {isLongPost && (
                    <button 
                        onClick={() => setIsExpanded(!isExpanded)} 
                        className="text-primary font-semibold ml-1 hover:underline"
                    >
                        {isExpanded ? 'See less' : 'See more'}
                    </button>
                )}
              </p>

              {post.video && (
                  <div className="relative -mx-4 sm:mx-0 sm:rounded-lg overflow-hidden border-y sm:border">
                      <video src={post.video} className="w-full h-full object-cover" controls playsInline />
                  </div>
              )}

              {post.images && post.images.length > 0 && (
                <div className="-mx-4 sm:mx-0 sm:rounded-lg overflow-hidden border-y sm:border">
                  <ImageGrid images={post.images} onImageClick={(index) => openLightbox(post.images || [], index)} />
                </div>
              )}

              {post.poll && (
                  <PollDisplay poll={post.poll} postId={post.id} />
              )}
              
              {post.linkPreview && (
                <LinkPreviewCard preview={post.linkPreview} />
              )}
            </CardContent>

            <CardFooter className="flex-col items-start gap-2 p-4 pt-2">
              <LikesDialog post={post} likeCount={likeCount}>
                <div className="flex w-full items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                        <div className="p-1 rounded-full bg-primary/90">
                            <Heart className="h-3 w-3 text-primary-foreground fill-current" />
                        </div>
                        <span>{formatNumber(likeCount)}</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <span>{formatNumber(post.comments.length)} comments</span>
                        <span>{formatNumber(post.shares)} shares</span>
                    </div>
                </div>
              </LikesDialog>
              <Separator />
              <div className="grid w-full grid-cols-3 text-muted-foreground">
                  <ActionButton icon={Heart} label="Like" onClick={handleLike} isLiked={isLiked} />
                  <ActionButton icon={MessageCircle} label="Comment" onClick={handleComment} />
                  <ShareDialog postUrl={postUrl}>
                    <div role="button" className="w-full">
                      <ActionButton icon={Share2} label="Share" />
                    </div>
                  </ShareDialog>
              </div>
            </CardFooter>
          </>
        )}
        {isCommentSectionOpen && <CommentSection post={post} />}
      </Card>
    </>
  );
}

function ImageGrid({ images, onImageClick }: { images: ImagePlaceholder[]; onImageClick: (index: number) => void; }) {
  const count = images.length;

  const renderImage = (image: ImagePlaceholder, index: number, className?: string) => (
    <button key={image.id} className={cn("relative w-full h-full", className)} onClick={() => onImageClick(index)}>
      <Image
        src={image.imageUrl}
        alt={image.description}
        fill
        className="object-cover hover:opacity-90 transition-opacity"
        data-ai-hint={image.imageHint}
      />
    </button>
  );

  if (count === 1) {
    return renderImage(images[0], 0, "aspect-video");
  }

  if (count === 2) {
    return (
      <div className="grid grid-cols-2 gap-0.5" style={{aspectRatio: '16/9'}}>
        {images.map((img, i) => renderImage(img, i))}
      </div>
    );
  }

  if (count === 3) {
    return (
       <div className="grid grid-rows-2 grid-cols-2 gap-0.5" style={{aspectRatio: '4/3'}}>
        {renderImage(images[0], 0, "row-span-2 col-span-1")}
        {renderImage(images[1], 1, "col-span-1 row-span-1")}
        {renderImage(images[2], 2, "col-span-1 row-span-1")}
      </div>
    );
  }

  if (count === 4) {
    return (
      <div className="grid grid-cols-2 grid-rows-2 gap-0.5" style={{aspectRatio: '1/1'}}>
        {images.slice(0, 4).map((img, i) => renderImage(img, i))}
      </div>
    );
  }

  // Layout for 5+ images
  if (count >= 5) {
      return (
        <div className="grid grid-cols-2 grid-rows-2 gap-0.5" style={{ aspectRatio: '1/1' }}>
            {renderImage(images[0], 0)}
            {renderImage(images[1], 1)}
            {renderImage(images[2], 2)}
            <div className="relative">
                {renderImage(images[3], 3)}
                <button className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-2xl font-bold cursor-pointer" onClick={() => onImageClick(3)}>
                    +{count - 4}
                </button>
            </div>
        </div>
      )
  }

  return null;
}


function PollDisplay({ poll, postId }: { poll: Poll; postId: string }) {
  const [selectedOption, setSelectedOption] = React.useState<string | null>(null);
  const [voted, setVoted] = React.useState(false);
  const totalVotes = poll.totalVotes + (voted ? 1 : 0);

  const handleVote = () => {
    if (selectedOption) {
      setVoted(true);
    }
  };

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
        disabled={voted}
      >
        {poll.options.map((option, index) => {
          const isSelected = selectedOption === option.text;
          const voteCount = option.votes + (voted && isSelected ? 1 : 0);
          const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
          
          return (
            <div key={index}>
              {voted ? (
                <div className="flex items-center justify-between text-sm">
                  <p className={cn(isSelected && 'font-bold')}>{option.text}</p>
                  <p className={cn(isSelected && 'font-bold')}>{percentage}%</p>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value={option.text} id={`poll-option-${postId}-${index}`} />
                  <Label htmlFor={`poll-option-${postId}-${index}`} className="flex-1 cursor-pointer">{option.text}</Label>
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
        <Button variant="outline" onClick={() => {setVoted(false); setSelectedOption(null);}} className="mt-3 w-full" >
          Change Vote
        </Button>
      )}
    </div>
  );
}


function ActionButton({ icon: Icon, label, isBackgroundPost, isLiked, ...props }: { icon: React.ElementType, label: string, isBackgroundPost?: boolean, isLiked?: boolean } & React.ComponentProps<typeof Button>) {
  return (
    <Button 
      variant="ghost" 
      className={cn(
        "w-full",
        isBackgroundPost ? "text-white/90 hover:text-white hover:bg-white/10" : "text-muted-foreground hover:text-foreground",
        isLiked && (isBackgroundPost ? "text-red-500 font-bold" : "text-primary font-bold")
      )}
      {...props}
    >
      <Icon className={cn("h-5 w-5", isLiked && (isBackgroundPost ? "text-red-500 fill-current" : "fill-current"))} />
      <span className="ml-2 hidden sm:inline-block">{label}</span>
    </Button>
  );
}

function LinkPreviewCard({ preview }: { preview: LinkPreview }) {
  return (
    <a href={preview.url} target="_blank" rel="noopener noreferrer" className="mt-4 block rounded-lg border overflow-hidden hover:bg-accent transition-colors">
      <div className="flex flex-col sm:flex-row">
        <div className="relative w-full sm:w-1/3 aspect-video sm:aspect-square">
           <Image
            src={preview.image.imageUrl}
            alt={preview.title}
            fill
            className="object-cover"
            data-ai-hint={preview.image.imageHint}
          />
        </div>
        <div className="p-4 flex-1">
          <p className="text-sm font-semibold">{preview.title}</p>
          <p className="text-xs text-muted-foreground line-clamp-2">{preview.description}</p>
          <p className="text-xs text-muted-foreground mt-2 uppercase">{new URL(preview.url).hostname}</p>
        </div>
      </div>
    </a>
  );
}

function CommentSection({ post }: { post: Post }) {
  const currentUser = mockUsers[0];
  const [comments, setComments] = React.useState<Comment[]>(post.comments);
  const [newComment, setNewComment] = React.useState('');

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const commentToAdd: Comment = {
      id: `comment-${Date.now()}`,
      author: currentUser,
      content: newComment,
      createdAt: 'Just now',
    };

    setComments([commentToAdd, ...comments]);
    setNewComment('');
  };

  return (
    <div className="p-4 pt-2 border-t">
      <form onSubmit={handlePostComment} className="flex items-start gap-3">
        <UserAvatar user={currentUser} className="h-8 w-8" />
        <Textarea
          placeholder="Write a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          className="flex-1 text-sm bg-secondary/50 border-0 focus-visible:ring-1"
          rows={1}
        />
        <Button type="submit" size="sm" disabled={!newComment.trim()}>
          Post
        </Button>
      </form>

      <div className="mt-4 space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="flex items-start gap-3">
            <Link href={`/profile/${comment.author.username}`}>
                <UserAvatar user={comment.author} className="h-8 w-8" />
            </Link>
            <div className="flex-1">
              <div className="text-sm bg-secondary/50 rounded-lg p-2">
                <Link href={`/profile/${comment.author.username}`} className="hover:underline">
                    <span className="font-semibold">{comment.author.name}</span>
                </Link>
                <p className="whitespace-pre-wrap">{comment.content}</p>
              </div>
              <div className="text-xs text-muted-foreground flex gap-2 px-2 pt-1">
                <span>{comment.createdAt}</span>
                <button className="font-semibold hover:underline">Like</button>
                <button className="font-semibold hover:underline">Reply</button>
              </div>
            </div>
          </div>
        ))}
         {comments.length === 0 && (
          <p className="text-sm text-center text-muted-foreground py-4">No comments yet.</p>
        )}
      </div>
    </div>
  );
}

function LikesDialog({ post, likeCount, children }: { post: Post, likeCount: number, children: React.ReactNode }) {
    if (likeCount === 0) {
        return <div>{children}</div>;
    }
    
    return (
        <Dialog>
            <DialogTrigger asChild>
                <button className="w-full text-left">{children}</button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Liked by</DialogTitle>
                </DialogHeader>
                <ScrollArea className="h-96">
                    <div className="flex flex-col gap-4 p-4">
                        {post.likedBy.map(user => (
                            <div key={user.id} className="flex items-center gap-4">
                                <Link href={`/profile/${user.username}`}>
                                    <UserAvatar user={user} />
                                </Link>
                                <div className="flex-1">
                                    <Link href={`/profile/${user.username}`} className="hover:underline">
                                        <p className="font-semibold">{user.name}</p>
                                    </Link>
                                    <p className="text-sm text-muted-foreground">@{user.username}</p>
                                </div>
                                <Button variant="outline" size="sm">Follow</Button>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}

function ShareDialog({ children, postUrl }: { children: React.ReactNode, postUrl: string }) {
  const { toast } = useToast();

  const handleCopyLink = () => {
    navigator.clipboard.writeText(postUrl);
    toast({ title: 'Link copied!' });
  };
  
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Share Post</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">Share this post with others.</p>
          <div className="flex items-center space-x-2">
            <Input defaultValue={postUrl} readOnly className="flex-1" />
            <Button onClick={handleCopyLink} size="sm">
              <LinkIcon className="h-4 w-4 mr-2" /> Copy Link
            </Button>
          </div>
           <Button>
              <Send className="mr-2 h-4 w-4" />
              Share to Direct Message
            </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
