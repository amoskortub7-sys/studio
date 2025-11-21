
'use client';

import * as React from 'react';
import { Send, Link as LinkIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export function ShareDialog({ children, postUrl }: { children: React.ReactNode, postUrl: string }) {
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

    