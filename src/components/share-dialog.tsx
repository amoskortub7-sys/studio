
'use client';

import * as React from 'react';
import { Send, Link as LinkIcon, Edit } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Post, mockPosts, mockUsers } from '@/lib/data';

export function ShareDialog({ children, post, postUrl }: { children: React.ReactNode, post?: Post, postUrl: string }) {
  const { toast } = useToast();

  const handleCopyLink = () => {
    navigator.clipboard.writeText(postUrl);
    toast({ title: 'Link copied!' });
  };
  
  const handleShareAsPost = () => {
    if (!post) {
        toast({ variant: 'destructive', title: 'Could not share post', description: 'Post data is missing.' });
        return;
    }
    
    // Create a new post that "quotes" the original one
    const newPost: Post = {
      id: `post-share-${Date.now()}`,
      author: mockUsers[0],
      content: `Check out this post from @${post.author.username}!\n\n> ${post.content.substring(0, 100)}...`,
      // In a real app, you'd have a link or embed of the original post
      linkPreview: {
        url: postUrl,
        title: `Post by ${post.author.name}`,
        description: post.content,
        image: post.images?.[0] ?? post.author.avatar,
      },
      likedBy: [],
      comments: [],
      shares: 0,
      createdAt: 'Just now',
    };
    
    mockPosts.unshift(newPost);
    toast({
        variant: 'success',
        title: 'Shared to your profile!',
    });
  }
  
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
            <DialogClose asChild>
               <Button variant="outline" onClick={handleShareAsPost}>
                  <Edit className="mr-2 h-4 w-4" />
                  Share as Post
                </Button>
            </DialogClose>
           <Button>
              <Send className="mr-2 h-4 w-4" />
              Share to Direct Message
            </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
