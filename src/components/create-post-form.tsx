'use client';

import * as React from 'react';
import Image from 'next/image';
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
  Gift,
  FileText,
  X,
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
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const imageInputRef = React.useRef<HTMLInputElement>(null);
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
  
  const handleImageSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const triggerImageUpload = () => {
    imageInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imagePreview) return;
    toast({
      title: 'Post created!',
      description: 'Your new post is now live.',
    });
    setContent('');
    setImagePreview(null);
    setIsSafe(null);
    onPostCreated?.();
  };
  
  const disablePostButton = (!content.trim() && !imagePreview) || isChecking || !isSafe;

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

          {imagePreview && (
            <div className="relative">
              <Image
                src={imagePreview}
                alt="Image preview"
                width={500}
                height={300}
                className="rounded-lg object-cover w-full aspect-video"
              />
              <Button 
                variant="destructive" 
                size="icon" 
                className="absolute top-2 right-2 h-6 w-6 rounded-full"
                onClick={() => setImagePreview(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
          
          <Separator />

          <div className="flex items-center">
             <div className="flex items-center gap-1 text-primary -ml-2">
              <input 
                type="file" 
                ref={imageInputRef} 
                onChange={handleImageSelect}
                accept="image/*" 
                className="hidden" 
              />
              <IconButton icon={ImageIcon} tooltip="Photo/Video" onClick={triggerImageUpload} />
              <IconButton icon={Users} tooltip="Tag people" />
              <IconButton icon={Smile} tooltip="Feeling/activity" />
              <IconButton icon={MapPin} tooltip="Check in" />
              <IconButton icon={Gift} tooltip="GIF" />
              <IconButton icon={BarChart3} tooltip="Poll" />
              <IconButton icon={CalendarClock} tooltip="Schedule" />
              <IconButton icon={FileText} tooltip="Save as Draft" />
             </div>
             <div className="flex items-center gap-4 ml-auto">
               <div className="flex items-center gap-2 text-xs text-muted-foreground">
                {isChecking && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSafe && <ShieldCheck className="h-4 w-4 text-green-500" />}
                <span className={cn(isSafe && 'text-green-500')}>
                  {isChecking ? 'Checking...' : isSafe ? 'Content OK' : ''}
                </span>
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                <span className={cn('ml-auto', content.length > 280 ? 'text-destructive' : '')}>
                  {content.length} / 280
                </span>
              </div>
              <Button type="submit" disabled={disablePostButton}>
                Post <Send className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

function IconButton({icon: Icon, tooltip, ...props}: {icon: React.ElementType, tooltip: string} & React.ComponentProps<typeof Button>) {
  return (
    <Button variant="ghost" size="icon" type="button" aria-label={tooltip} {...props}>
      <Icon className="h-5 w-5" />
    </Button>
  )
}
