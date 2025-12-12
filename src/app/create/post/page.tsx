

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
  Search,
  Pencil,
  Wallet,
  Unlock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { mockUsers, mockPosts, Post, LinkPreview as LinkPreviewType, mockTrendingItems, isSuperAdmin } from '@/lib/data';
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
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserAvatar } from '@/components/user-avatar';
import { manageBoost } from '@/ai/flows/manage-boost-flow';
import { Badge } from '@/components/ui/badge';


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
  const currentUser = mockUsers[0];

  const mediaUrls = searchParams.getAll('mediaUrl');
  const mediaType = searchParams.get('mediaType');
  const mediaUrl = mediaUrls[0]; // For single media preview

  // --- State for new features ---
  const [content, setContent] = React.useState('');
  const [audience, setAudience] = React.useState(audienceOptions[0]);
  const [link, setLink] = React.useState('');
  const [linkPreview, setLinkPreview] = React.useState<LinkPreviewType | null>(null);
  const [allowComments, setAllowComments] = React.useState(true);
  const [saveToDevice, setSaveToDevice] = React.useState(false);
  const [unlockPrice, setUnlockPrice] = React.useState<number | null>(null);
  
  const isEligibleForLock = currentUser.followers > 10000;


  React.useEffect(() => {
    // Redirect if no media is provided, as this is the final step
    if (mediaUrls.length === 0) {
      router.replace('/create/video'); // Default to video creation if no media
    }
  }, [mediaUrls, router]);

  const handlePost = () => {
    if (mediaUrls.length === 0) return;

    const newPost: Post = {
        id: `post-${Date.now()}`,
        author: currentUser,
        content: content,
        video: mediaType === 'video' ? mediaUrl : undefined,
        images: mediaType === 'image' ? mediaUrls.map((url, i) => ({ id: `img-${Date.now()}-${i}`, imageUrl: url, description: 'new post', imageHint: 'new post' })) : undefined,
        linkPreview: linkPreview,
        reactions: [],
        comments: [],
        shares: 0,
        createdAt: 'Just now',
        unlockPrice: unlockPrice ?? undefined,
    };
    
    const authorIsSuperAdmin = isSuperAdmin(newPost.author);
    const authorIsAdmin = !!newPost.author.adminRole;

    if (authorIsSuperAdmin) {
        newPost.isBoosted = true;
        // The manageBoost flow now handles its own payment logic, so we don't need to pass a "skipPayment" flag
        // For SuperAdmins, the cost is so high, we assume it's "free" in context, but the flow is called.
        manageBoost({
            postId: newPost.id,
            userId: newPost.author.id,
            targetReach: 100000000,
            budget: 50000000, // 50M Diamonds
            durationDays: 10,
        }).then(result => {
            if (result.success) console.log(`Super admin boost for ${newPost.id} completed.`, result);
            else console.error(`Super admin boost for ${newPost.id} failed:`, result.message);
        }).catch(error => {
            console.error(`Super admin boost for ${newPost.id} failed:`, error);
        });
    } else if (authorIsAdmin) {
        newPost.isBoosted = true;
        manageBoost({
            postId: newPost.id,
            userId: newPost.author.id,
            targetReach: 50000000,
            budget: 100000, // 100k Diamonds
            durationDays: 20,
        }).then(result => {
            if (result.success) console.log(`Admin boost for ${newPost.id} completed.`, result);
            else console.error(`Admin boost for ${newPost.id} failed:`, result.message);
        }).catch(error => {
            console.error(`Admin boost for ${newPost.id} failed:`, error);
        });
    }

    mockPosts.unshift(newPost);
    
    toast({
        title: "Post Published!",
        description: `Your post is now live for: ${audience.label}.`,
    });

    router.push('/');
  }

  const handleSaveDraft = () => {
    if (!content && !linkPreview) {
        toast({
            variant: "destructive",
            title: "Nothing to save",
            description: "Write a description or add a link to save a draft."
        });
        return;
    }
    
    toast({
        title: "Draft Saved!",
        description: `Your post has been saved as a draft.`,
    });

    // In a real app, you might route to a drafts page or just clear the form
    setContent('');
    setLinkPreview(null);
    setAudience(audienceOptions[0]);
    router.push('/');
  }
  
  const appendToContent = (text: string) => {
    setContent(prev => prev ? `${prev} ${text}` : text);
  }

  if (mediaUrls.length === 0) {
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
  
  const MediaPreview = () => {
      if (mediaUrls.length > 1) {
          return (
            <div className="grid grid-cols-2 gap-1 w-24 shrink-0">
                {mediaUrls.slice(0, 4).map((url, i) => (
                    <div key={i} className="relative aspect-square">
                        <Image src={url} alt={`Preview ${i+1}`} fill className="object-cover rounded-md"/>
                        {i === 3 && mediaUrls.length > 4 && (
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-bold text-xs">
                                +{mediaUrls.length - 4}
                            </div>
                        )}
                    </div>
                ))}
            </div>
          )
      }
      
      return (
        <div className="relative h-32 w-24 shrink-0 overflow-hidden rounded-lg">
              {mediaType === 'video' ? (
                  <video src={mediaUrl} className="h-full w-full object-cover" muted loop autoPlay />
              ) : (
                  <Image src={mediaUrl} alt="Post preview" fill className="object-cover" />
              )}
              <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-between p-1">
                  <p className="text-xs font-semibold text-white">Preview</p>
                  <Button variant="secondary" size="sm" className="h-6 text-xs bg-black/50 text-white border-none" onClick={() => toast({ title: "Edit Cover", description: "This would open an interface to edit the cover image."})}>Edit cover</Button>
              </div>
          </div>
      )
  }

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
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
             <div className="mt-4 flex gap-2">
                <AddHashtagsDialog onHashtagSelect={appendToContent}>
                    <Button variant="secondary" size="sm"><Hash className="h-4 w-4 mr-1"/> Hashtags</Button>
                </AddHashtagsDialog>
                <MentionPeopleDialog onMention={appendToContent}>
                    <Button variant="secondary" size="sm"><AtSign className="h-4 w-4 mr-1"/> Mention</Button>
                </MentionPeopleDialog>
            </div>
          </div>
          <MediaPreview />
        </div>
        
        {linkPreview && (
            <div className="mt-4">
                <LinkPreviewCard preview={linkPreview} onRemove={() => setLinkPreview(null)} />
            </div>
        )}

        <div className="mt-6 space-y-2">
            <AddLinkDialog setLinkPreview={setLinkPreview}>
                <button className="w-full">
                  <SettingsRow icon={LinkIcon} title="Add link" />
                </button>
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

            {isEligibleForLock && (
                <LockPostButton onSetPrice={setUnlockPrice}>
                    <button className="w-full">
                        <SettingsRow 
                            icon={unlockPrice ? Unlock : Lock} 
                            title="Lock Post"
                            subtitle={unlockPrice ? `Unlock for ${unlockPrice} 🪙` : 'Set an unlock price'}
                            hasChevron 
                        />
                    </button>
                </LockPostButton>
            )}

            {isMobile ? (
                <Sheet>
                    <SheetTrigger asChild>
                         <button className="w-full">
                           <SettingsRow icon={MoreHorizontal} title="More options" subtitle="Manage comments & saving" hasChevron />
                         </button>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="rounded-t-2xl">
                        <SheetHeader><SheetTitle>More Options</SheetTitle></SheetHeader>
                        {MoreOptionsContent}
                    </SheetContent>
                </Sheet>
            ) : (
                 <Dialog>
                    <DialogTrigger asChild>
                        <button className="w-full">
                           <SettingsRow icon={MoreHorizontal} title="More options" subtitle="Manage comments & saving" hasChevron />
                        </button>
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
                <button onClick={() => toast({title: "Sharing to Other Platforms", description: "This would toggle sharing to another platform."})}><div className="h-10 w-10 rounded-full bg-muted"></div></button>
                <button onClick={() => toast({title: "Sharing to Other Platforms", description: "This would toggle sharing to another platform."})}><div className="h-10 w-10 rounded-full bg-muted"></div></button>
                <button onClick={() => toast({title: "Sharing to Other Platforms", description: "This would toggle sharing to another platform."})}><div className="h-10 w-10 rounded-full bg-muted"></div></button>
                <button onClick={() => toast({title: "Sharing to Other Platforms", description: "This would toggle sharing to another platform."})}><div className="h-10 w-10 rounded-full bg-muted"></div></button>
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
          <Button variant="secondary" size="lg" onClick={handleSaveDraft}>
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

function MentionPeopleDialog({ children, onMention }: { children: React.ReactNode; onMention: (text: string) => void; }) {
  const [searchQuery, setSearchQuery] = React.useState('');
  
  const filteredUsers = mockUsers.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.username.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Mention People</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
            <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search people..." className="pl-9" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
            </div>
            <ScrollArea className="h-80">
                <div className="flex flex-col gap-2 p-1">
                    {filteredUsers.map(user => (
                        <DialogClose key={user.id} asChild>
                            <button className="flex items-center gap-3 p-2 rounded-md hover:bg-accent text-left w-full" onClick={() => onMention(`@${user.username}`)}>
                                <UserAvatar user={user} />
                                <div>
                                    <p className="font-semibold">{user.name}</p>
                                    <p className="text-sm text-muted-foreground">@{user.username}</p>
                                </div>
                            </button>
                        </DialogClose>
                    ))}
                </div>
            </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function AddHashtagsDialog({ children, onHashtagSelect }: { children: React.ReactNode; onHashtagSelect: (text: string) => void; }) {
  const trendingHashtags = mockTrendingItems.filter(item => item.type === 'hashtag');

  return (
     <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Hashtags</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
            <ScrollArea className="h-80">
                <div className="flex flex-col gap-2 p-1">
                    {trendingHashtags.map(item => (
                        <DialogClose key={item.id} asChild>
                            <button className="flex items-center gap-3 p-2 rounded-md hover:bg-accent text-left w-full" onClick={() => onHashtagSelect(item.title)}>
                                <div className="p-2 bg-secondary rounded-md">
                                    <Hash className="h-5 w-5 text-secondary-foreground" />
                                </div>
                                <div>
                                    <p className="font-semibold">{item.title}</p>
                                    <p className="text-sm text-muted-foreground">{item.postsCount.toLocaleString()} posts</p>
                                </div>
                            </button>
                        </DialogClose>
                    ))}
                </div>
            </ScrollArea>
        </div>
      </DialogContent>
    </Dialog>
  )
}

function LockPostButton({ onSetPrice, children }: { onSetPrice: (price: number | null) => void; children: React.ReactNode }) {
    const [price, setPrice] = React.useState('');
    
    const handleSave = () => {
        const priceNum = parseInt(price, 10);
        if (!isNaN(priceNum) && priceNum > 0) {
            onSetPrice(Math.min(priceNum, 200)); // Cap at 200
        }
    };

    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="max-w-sm">
                <DialogHeader>
                    <DialogTitle>Lock Post</DialogTitle>
                    <p className="text-sm text-muted-foreground pt-2">Set an unlock price in Gold 🪙. Viewers will have to pay this amount to see your post. Max 200 🪙.</p>
                </DialogHeader>
                <div className="flex items-center gap-2">
                    <Input
                        type="number"
                        placeholder="Unlock price (1-200)"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        min="1"
                        max="200"
                    />
                    <span className="text-xl">🪙</span>
                </div>
                <DialogFooter className="gap-2 sm:gap-0">
                     <DialogClose asChild>
                        <Button variant="outline" onClick={() => onSetPrice(null)}>
                            <Unlock className="mr-2 h-4 w-4"/> Remove Lock
                        </Button>
                    </DialogClose>
                    <DialogClose asChild>
                        <Button onClick={handleSave} disabled={!price}>Set Price</Button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}



    
