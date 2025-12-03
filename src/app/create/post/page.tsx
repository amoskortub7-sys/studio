
'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import {
  ArrowLeft,
  Hash,
  AtSign,
  Link as LinkIcon,
  Globe,
  Users,
  Lock,
  MoreHorizontal,
  Folder,
  Sparkles,
  ChevronDown,
  MessageCircle,
  Save,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { mockUsers, mockPosts, Post, LinkPreview as LinkPreviewType } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { useIsMobile } from '@/hooks/use-mobile';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { LinkPreviewCard } from '@/components/link-preview-card';
import { getImage } from '@/lib/data';


const audienceOptions = [
  { value: 'public', label: 'Everyone', icon: Globe },
  { value: 'followers', label: 'Followers', icon: Users },
  { value: 'private', label: 'Only me', icon: Lock },
];

export default function CreatePostPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const isMobile = useIsMobile();

  const mediaUrl = searchParams.get('mediaUrl');
  const mediaType = searchParams.get('mediaType');

  // --- State for new features ---
  const [audience, setAudience] = React.useState(audienceOptions[0]);
  const [link, setLink] = React.useState('');
  const [linkPreview, setLinkPreview] = React.useState<LinkPreviewType | null>(null);
  const [allowComments, setAllowComments] = React.useState(true);
  const [saveToDevice, setSaveToDevice] = React.useState(false);


  React.useEffect(() => {
    // Redirect if no media is provided, as this is the final step
    if (!mediaUrl) {
      router.replace('/create/video'); // Default to video creation if no media
    }
  }, [mediaUrl, router]);

  const handlePost = () => {
    if (!mediaUrl) return;

    const newPost: Post = {
        id: `post-${Date.now()}`,
        author: mockUsers[0],
        content: 'This is the description from the new post page!',
        video: mediaType === 'video' ? mediaUrl : undefined,
        images: mediaType === 'image' ? [{ id: `img-${Date.now()}`, imageUrl: mediaUrl, description: 'new post', imageHint: 'new post' }] : undefined,
        linkPreview: linkPreview,
        likedBy: [],
        comments: [],
        shares: 0,
        createdAt: 'Just now',
    };

    mockPosts.unshift(newPost);
    
    toast({
        title: "Post Published!",
        description: `Your post is now live for: ${audience.label}.`,
    });

    router.push('/');
  }

  if (!mediaUrl) {
    // Render a loading state or null while redirecting
    return null;
  }

  const MoreOptionsContent = (
     <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <Label htmlFor="allow-comments" className="flex flex-col gap-1">
            <span className="font-semibold">Allow Comments</span>
            <span className="text-xs text-muted-foreground">Let others comment on your post.</span>
          </Label>
          <Switch id="allow-comments" checked={allowComments} onCheckedChange={setAllowComments} />
        </div>
        <Separator />
         <div className="flex items-center justify-between">
          <Label htmlFor="save-to-device" className="flex flex-col gap-1">
            <span className="font-semibold">Save to Device</span>
            <span className="text-xs text-muted-foreground">Automatically save the final post to your device.</span>
          </Label>
          <Switch id="save-to-device" checked={saveToDevice} onCheckedChange={setSaveToDevice} />
        </div>
      </div>
  );

  return (
    <div className="flex h-screen flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center gap-4 border-b p-4">
        <Button variant="ghost" size="icon" onClick={() => router.back()}>
          <ArrowLeft />
        </Button>
        <h1 className="text-xl font-bold">New Post</h1>
      </header>
      <main className="flex-1 overflow-y-auto p-4">
        <div className="flex gap-4">
          <div className="w-2/3">
            <Textarea
              placeholder="Add description..."
              className="min-h-[120px] border-0 px-0 shadow-none focus-visible:ring-0"
            />
             <div className="mt-4 flex gap-2">
                <Button variant="secondary" size="sm"><Hash className="h-4 w-4 mr-1"/> Hashtags</Button>
                <Button variant="secondary" size="sm"><AtSign className="h-4 w-4 mr-1"/> Mention</Button>
            </div>
          </div>
          <div className="relative h-32 w-24 shrink-0 overflow-hidden rounded-lg">
              {mediaType === 'video' ? (
                  <video src={mediaUrl} className="h-full w-full object-cover" muted loop autoPlay />
              ) : (
                  <Image src={mediaUrl} alt="Post preview" fill className="object-cover" />
              )}
              <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-between p-1">
                  <p className="text-xs font-semibold text-white">Preview</p>
                  <Button variant="secondary" size="sm" className="h-6 text-xs bg-black/50 text-white border-none">Edit cover</Button>
              </div>
          </div>
        </div>
        
        {linkPreview && (
            <div className="mt-4">
                <LinkPreviewCard preview={linkPreview} onRemove={() => setLinkPreview(null)} />
            </div>
        )}

        <div className="mt-6 space-y-2">
            <AddLinkDialog setLinkPreview={setLinkPreview}>
                <SettingsRow icon={LinkIcon} title="Add link" />
            </AddLinkDialog>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="w-full">
                    <SettingsRow icon={audience.icon} title={`${audience.label} can view this post`} hasChevron />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {audienceOptions.map(option => (
                  <DropdownMenuItem key={option.value} onClick={() => setAudience(option)}>
                    <option.icon className="mr-2 h-4 w-4" />
                    <span>{option.label}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {isMobile ? (
                <Sheet>
                    <SheetTrigger asChild>
                         <SettingsRow icon={MoreHorizontal} title="More options" subtitle="Manage comments & saving" hasChevron />
                    </SheetTrigger>
                    <SheetContent side="bottom" className="rounded-t-2xl">
                        <SheetHeader><SheetTitle>More Options</SheetTitle></SheetHeader>
                        {MoreOptionsContent}
                    </SheetContent>
                </Sheet>
            ) : (
                 <Dialog>
                    <DialogTrigger asChild>
                        <SettingsRow icon={MoreHorizontal} title="More options" subtitle="Manage comments & saving" hasChevron />
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader><DialogTitle>More Options</DialogTitle></DialogHeader>
                        {MoreOptionsContent}
                    </DialogContent>
                </Dialog>
            )}

        </div>

        <div className="mt-6">
            <p className="font-semibold text-sm mb-2">Share to</p>
             <div className="flex gap-4">
                <div className="h-10 w-10 rounded-full bg-muted"></div>
                <div className="h-10 w-10 rounded-full bg-muted"></div>
                <div className="h-10 w-10 rounded-full bg-muted"></div>
                <div className="h-10 w-10 rounded-full bg-muted"></div>
            </div>
        </div>
      </main>
      <footer className="mt-auto shrink-0 border-t p-4">
         <div className="mb-4 flex items-center space-x-2">
            <Checkbox id="music-confirm" />
            <Label htmlFor="music-confirm" className="text-xs text-muted-foreground">
                I accept the <span className="text-primary">Music Usage Confirmation</span>
            </Label>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Button variant="secondary" size="lg">
            <Folder className="mr-2 h-5 w-5" />
            Drafts
          </Button>
          <Button size="lg" onClick={handlePost} className="bg-red-500 hover:bg-red-600">
            <Sparkles className="mr-2 h-5 w-5" />
            Post
          </Button>
        </div>
      </footer>
    </div>
  );
}

function SettingsRow({ icon: Icon, title, subtitle, hasChevron = false }: { icon: React.ElementType, title: string, subtitle?: string, hasChevron?: boolean }) {
    return (
        <div className="flex w-full items-center gap-3 py-3 text-left">
            <Icon className="h-5 w-5 text-muted-foreground" />
            <div className="flex-1">
                <p className="font-medium">{title}</p>
                {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
            </div>
             {hasChevron && <ChevronDown className="h-5 w-5 text-muted-foreground -rotate-90" />}
        </div>
    )
}

function AddLinkDialog({ children, setLinkPreview }: { children: React.ReactNode, setLinkPreview: (preview: LinkPreviewType | null) => void }) {
    const [url, setUrl] = React.useState('');
    const [isOpen, setIsOpen] = React.useState(false);

    const handleAddLink = () => {
        if (url) {
            // In a real app, you'd fetch metadata from this URL.
            // For now, we'll simulate it.
            const simulatedPreview: LinkPreviewType = {
                url: url,
                title: 'Simulated Link Title',
                description: 'This is a simulated description from the URL you provided. In a real app, this would be fetched from the website\'s metadata.',
                image: getImage('link-nextjs'),
            };
            setLinkPreview(simulatedPreview);
        }
        setIsOpen(false);
    }
    
    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader><DialogTitle>Add a link</DialogTitle></DialogHeader>
                <div className="py-4">
                    <Input 
                        placeholder="https://example.com"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                    />
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button onClick={handleAddLink} disabled={!url}>Add Link</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
