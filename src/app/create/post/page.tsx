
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
  MoreHorizontal,
  Folder,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { mockUsers, mockPosts, Post } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

export default function CreatePostPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();

  const mediaUrl = searchParams.get('mediaUrl');
  const mediaType = searchParams.get('mediaType');

  React.useEffect(() => {
    if (!mediaUrl) {
      router.replace('/create/video');
    }
  }, [mediaUrl, router]);

  const handlePost = () => {
    // In a real app, this would submit the data to a server
    // For now, we'll just simulate it and add to our mock data.

    const newPost: Post = {
        id: `post-${Date.now()}`,
        author: mockUsers[0],
        content: 'This is the description from the new post page!',
        video: mediaType === 'video' ? mediaUrl! : undefined,
        images: mediaType === 'image' ? [{ id: `img-${Date.now()}`, imageUrl: mediaUrl!, description: 'new post', imageHint: 'new post' }] : undefined,
        likedBy: [],
        comments: [],
        shares: 0,
        createdAt: 'Just now',
    };

    mockPosts.unshift(newPost);
    
    toast({
        title: "Post Published!",
        description: "Your content is now live on the feed.",
    });

    router.push('/');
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
            />
             <div className="mt-4 flex gap-2">
                <Button variant="secondary" size="sm"><Hash className="h-4 w-4 mr-1"/> Hashtags</Button>
                <Button variant="secondary" size="sm"><AtSign className="h-4 w-4 mr-1"/> Mention</Button>
            </div>
          </div>
          {mediaUrl && (
            <div className="relative h-32 w-24 shrink-0 overflow-hidden rounded-lg">
                {mediaType === 'video' ? (
                    <video src={mediaUrl} className="h-full w-full object-cover" muted />
                ) : (
                    <Image src={mediaUrl} alt="Post preview" fill className="object-cover" />
                )}
                <div className="absolute inset-0 bg-black/30 flex flex-col items-center justify-between p-1">
                    <p className="text-xs font-semibold text-white">Preview</p>
                    <Button variant="secondary" size="sm" className="h-6 text-xs bg-black/50 text-white border-none">Edit cover</Button>
                </div>
            </div>
          )}
        </div>
        
        <div className="mt-6 space-y-2">
            <SettingsRow icon={LinkIcon} title="Add link" />
            <SettingsRow icon={Globe} title="Everyone can view this post" />
            <SettingsRow icon={MoreHorizontal} title="More options" subtitle="Manage upload quality" />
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

function SettingsRow({ icon: Icon, title, subtitle }: { icon: React.ElementType, title: string, subtitle?: string }) {
    return (
        <button className="flex w-full items-center gap-3 py-3 text-left">
            <Icon className="h-5 w-5 text-muted-foreground" />
            <div className="flex-1">
                <p className="font-medium">{title}</p>
                {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
            </div>
             <ChevronRight className="h-5 w-5 text-muted-foreground" />
        </button>
    )
}

function ChevronRight(props: React.ComponentProps<'svg'>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="m9 18 6-6-6-6"/></svg>
    )
}

    