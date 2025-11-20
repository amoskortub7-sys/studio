'use client';

import * as React from 'react';
import {
  ImageIcon,
  Video,
  Send,
  Loader2,
  ShieldCheck,
  MapPin,
  Users,
  BarChart3,
  Smile,
  Settings2,
  CalendarClock,
  Save,
  ChevronDown,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import type { User } from '@/lib/data';
import { UserAvatar } from './user-avatar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';

export function CreatePostForm({ user, onPostCreated }: { user: User; onPostCreated?: () => void }) {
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
            <div className="flex-1">
              <Button variant="outline" size="sm" className="rounded-full h-8 mb-2">
                Public <ChevronDown className="h-4 w-4 ml-2" />
              </Button>
              <Textarea
                placeholder="What's on your mind?"
                className="flex-1 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 text-base"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center text-xs text-muted-foreground">
              <span className={cn('ml-auto', content.length > 280 ? 'text-destructive' : '')}>
                {content.length} / 280
              </span>
            </div>

          <Card className="border-2 border-dashed">
            <CardContent className="p-4 flex flex-wrap items-center justify-center gap-2">
                 <Button variant="ghost" size="icon" type="button" className="h-12 w-12">
                    <ImageIcon className="h-6 w-6 text-green-500" />
                  </Button>
                  <Button variant="ghost" size="icon" type="button" className="h-12 w-12">
                    <Video className="h-6 w-6 text-red-500" />
                  </Button>
                  <Button variant="ghost" size="icon" type="button" className="h-12 w-12">
                    <Users className="h-6 w-6 text-blue-500" />
                  </Button>
                  <Button variant="ghost" size="icon" type="button" className="h-12 w-12">
                    <MapPin className="h-6 w-6 text-orange-500" />
                  </Button>
                  <Button variant="ghost" size="icon" type="button" className="h-12 w-12">
                    <BarChart3 className="h-6 w-6 text-purple-500" />
                  </Button>
                  <Button variant="ghost" size="icon" type="button" className="h-12 w-12">
                    <Smile className="h-6 w-6 text-yellow-500" />
                  </Button>
                  <Button variant="ghost" size="icon" type="button" className="h-12 w-12">
                    <CalendarClock className="h-6 w-6 text-indigo-500" />
                  </Button>
            </CardContent>
          </Card>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
               <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {isChecking && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSafe && <ShieldCheck className="h-4 w-4 text-green-500" />}
                <span className={cn(isSafe && 'text-green-500')}>
                  {isChecking ? 'Checking...' : isSafe ? 'Content OK' : ''}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" type="button"><Save className="h-4 w-4 mr-2"/> Save Draft</Button>
              <Button type="submit" disabled={!content.trim() || isChecking || !isSafe}>
                Post <Send className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
