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
  Globe,
  Users2,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import type { User } from '@/lib/data';
import { UserAvatar } from './user-avatar';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Separator } from './ui/separator';
import { ScrollArea } from './ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const audienceOptions = [
  { value: 'public', label: 'Public', icon: Globe },
  { value: 'followers', label: 'Followers', icon: Users2 },
  { value: 'private', label: 'Only me', icon: Lock },
];

export function CreatePostForm({ user, onPostCreated, isSheet }: { user: User; onPostCreated?: () => void; isSheet?: boolean; }) {
  const [content, setContent] = React.useState('');
  const [isChecking, setIsChecking] = React.useState(false);
  const [isSafe, setIsSafe] = React.useState<boolean | null>(null);
  const [imagePreview, setImagePreview] = React.useState<string | null>(null);
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const [audience, setAudience] = React.useState(audienceOptions[0]);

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

  const handleSaveDraft = () => {
    if (!content.trim() && !imagePreview) return;
    toast({
      title: 'Draft saved!',
      description: 'Your post has been saved as a draft.',
    });
    onPostCreated?.();
  };

  const handleSchedulePost = () => {
    if (!content.trim() && !imagePreview) return;
    toast({
      title: 'Post scheduled!',
      description: 'Your post will be published at the selected time.',
    });
    onPostCreated?.();
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() && !imagePreview) return;
    toast({
      title: 'Post created!',
      description: `Your post is now live for: ${audience.label}`,
    });
    setContent('');
    setImagePreview(null);
    setIsSafe(null);
    onPostCreated?.();
  };
  
  const disablePostButton = (!content.trim() && !imagePreview) || isChecking;

  if (isSheet) {
    return (
        <div className="flex flex-col h-full">
            <header className="flex items-center justify-between p-4 border-b">
                <h2 className="text-xl font-bold">Create Post</h2>
                <Button onClick={handleSubmit} disabled={disablePostButton} size="lg">
                    Post
                </Button>
            </header>
            <ScrollArea className="flex-1">
                <div className="p-4">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="flex items-start gap-4">
                            <UserAvatar user={user} className="h-12 w-12" />
                            <div className="flex-1">
                                <p className="font-semibold">{user.name}</p>
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline" size="sm" className="h-7 rounded-full text-xs -ml-1">
                                            {React.createElement(audience.icon, { className: "h-3 w-3 mr-1"})}
                                            {audience.label}
                                            <ChevronDown className="h-3 w-3 ml-1" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent className="w-56">
                                        {audienceOptions.map((option) => (
                                        <DropdownMenuItem key={option.value} onClick={() => setAudience(option)}>
                                            <option.icon className="mr-2 h-4 w-4" />
                                            <span>{option.label}</span>
                                        </DropdownMenuItem>
                                        ))}
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                         <Textarea
                            placeholder="What's on your mind?"
                            className="flex-1 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 text-lg min-h-[120px]"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                        />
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
                        <div className="flex items-center text-xs text-muted-foreground">
                            <span className={cn('ml-auto', content.length > 280 ? 'text-destructive' : '')}>
                                {content.length} / 280
                            </span>
                        </div>
                    </form>
                </div>
            </ScrollArea>
             <footer className="p-2 border-t">
                <input
                    type="file"
                    ref={imageInputRef}
                    onChange={handleImageSelect}
                    accept="image/*"
                    className="hidden"
                />
                 <div className="grid grid-cols-5 gap-2 text-primary">
                    <IconButton icon={ImageIcon} tooltip="Photo/Video" onClick={triggerImageUpload} />
                    <IconButton icon={Users} tooltip="Tag people" />
                    <IconButton icon={MapPin} tooltip="Check in" />
                    <IconButton icon={Smile} tooltip="Feeling/activity" />
                    <IconButton icon={Gift} tooltip="GIF" />
                    <IconButton icon={BarChart3} tooltip="Poll" />
                    <IconButton icon={CalendarClock} tooltip="Schedule" onClick={handleSchedulePost} />
                    <IconButton icon={FileText} tooltip="Save as Draft" onClick={handleSaveDraft} />
                </div>
            </footer>
        </div>
    )
  }

  return (
    <Card className="border-0 shadow-none">
      <CardContent className="p-0">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex items-start gap-4">
            <UserAvatar user={user} className="h-12 w-12" />
            <div className="flex-1">
               <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="h-8 mb-2 rounded-full">
                    {React.createElement(audience.icon, { className: "h-4 w-4 mr-2"})}
                    {audience.label}
                    <ChevronDown className="h-4 w-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  {audienceOptions.map((option) => (
                    <DropdownMenuItem key={option.value} onClick={() => setAudience(option)}>
                      <option.icon className="mr-2 h-4 w-4" />
                      <span>{option.label}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <ScrollArea className="max-h-60 pr-4">
                <Textarea
                  placeholder="What's on your mind?"
                  className="flex-1 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 text-base min-h-[100px]"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />

                {imagePreview && (
                  <div className="relative mt-4">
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
              </ScrollArea>
            </div>
          </div>
          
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
              <IconButton icon={CalendarClock} tooltip="Schedule" onClick={handleSchedulePost} />
             </div>
             <div className="flex items-center gap-2 ml-auto">
              <div className="flex items-center text-xs text-muted-foreground">
                <span className={cn('ml-auto', content.length > 280 ? 'text-destructive' : '')}>
                  {content.length} / 280
                </span>
              </div>
              <Button variant="ghost" size="icon" onClick={handleSaveDraft} type="button">
                <FileText className="h-5 w-5" />
              </Button>
              <Button type="submit" disabled={disablePostButton}>
                Post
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
      <Icon className="h-6 w-6" />
    </Button>
  )
}
