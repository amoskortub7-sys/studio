'use client';

import * as React from 'react';
import { Image as ImageIcon, Video, Send, Loader2, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import type { User } from '@/lib/data';
import { UserAvatar } from './user-avatar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function CreatePostForm({ user, onPostCreated }: { user: User, onPostCreated?: () => void }) {
  const [content, setContent] = React.useState('');
  const [isChecking, setIsChecking] = React.useState(false);
  const [isSafe, setIsSafe] = React.useState<boolean | null>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    if (content.length > 3) {
      setIsChecking(true);
      setIsSafe(null);
      const timer = setTimeout(() => {
        // Mock AI check
        setIsChecking(false);
        setIsSafe(true);
      }, 1500);
      return () => clearTimeout(timer);
    } else {
      setIsChecking(false);
      setIsSafe(null);
    }
  }, [content]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    toast({
      title: 'Post created!',
      description: 'Your new post is now live.',
    });
    setContent('');
    setIsSafe(null);
    onPostCreated?.();
  };

  return (
    <Card className="border-0 shadow-none">
      <CardContent className="p-0">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex items-start gap-4">
            <UserAvatar user={user} className="h-12 w-12" />
            <Textarea
              placeholder="What's on your mind?"
              className="flex-1 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon" type="button">
                <ImageIcon className="h-5 w-5 text-muted-foreground" />
                <span className="sr-only">Add image</span>
              </Button>
              <Button variant="ghost" size="icon" type="button">
                <Video className="h-5 w-5 text-muted-foreground" />
                <span className="sr-only">Add video</span>
              </Button>
              <div className="ml-2 flex items-center gap-2 text-xs text-muted-foreground">
                {isChecking && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSafe && <ShieldCheck className="h-4 w-4 text-green-500" />}
                <span className={cn(isSafe && 'text-green-500')}>
                  {isChecking ? 'Checking...' : isSafe ? 'Content OK' : ''}
                </span>
              </div>
            </div>
            <Button type="submit" disabled={!content.trim() || isChecking || !isSafe}>
              Post <Send className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
