

'use client';

import Image from 'next/image';
import { useParams, notFound } from 'next/navigation';
import * as React from 'react';
import { MessageCircle, MoreHorizontal, Rss, UserPlus, Pin, Link as LinkIcon, AlertTriangle, ShieldX } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserAvatar } from '@/components/user-avatar';
import { mockPosts, mockUsers, StoryHighlight, User } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { PostCard } from '@/components/post-card';
import { Separator } from '@/components/ui/separator';
import { formatNumber } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { ImageLightbox } from '@/components/image-lightbox';

export default function ProfilePage() {
  const params = useParams();
  const { toast } = useToast();
  const username = params.username as string;
  
  const [isLightboxOpen, setIsLightboxOpen] = React.useState(false);
  const [lightboxImages, setLightboxImages] = React.useState<string[]>([]);
  const [lightboxStartIndex, setLightboxStartIndex] = React.useState(0);

  const user = mockUsers.find((u) => u.username === username);
  const currentUser = mockUsers[0];

  if (!user) {
    notFound();
  }
  
  const userPosts = mockPosts.filter((post) => post.author.id === user.id);
  const pinnedPost = userPosts.find(post => post.isPinned);
  const otherPosts = userPosts.filter(post => !post.isPinned);
  const videoPosts = userPosts.filter(post => post.video);
  const imagePosts = userPosts.filter(post => post.images && post.images.length > 0);

  const isCurrentUserProfile = user.id === currentUser.id;

  const handleBlock = () => {
    toast({
      title: `Blocked ${user.name}`,
      description: "You will no longer see their posts or profile.",
    });
  };

  const handleReport = () => {
    toast({
      title: `Reported ${user.name}`,
      description: "Thank you for helping keep the community safe.",
    });
  };

  const openLightbox = (images: string[], startIndex: number) => {
    setLightboxImages(images);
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
      />
      <div className="bg-background">
        <div className="container mx-auto max-w-4xl py-4 sm:py-6">
          {/* Profile Header */}
          <Card className="overflow-hidden rounded-lg border shadow-sm">
            <CardContent className="p-0">
              {/* Cover Photo */}
              <button className="relative h-48 w-full sm:h-60 block" onClick={() => openLightbox([user.coverPhoto.imageUrl], 0)}>
                <Image 
                  src={user.coverPhoto.imageUrl}
                  alt={`${user.name}'s cover photo`}
                  fill
                  className="object-cover"
                  data-ai-hint={user.coverPhoto.imageHint}
                  priority
                />
              </button>
              
              <div className="relative flex flex-col items-center p-4 pt-0">
                {/* Avatar */}
                <div className="absolute -top-16">
                  <button onClick={() => openLightbox([user.avatar.imageUrl], 0)} className="block rounded-full">
                    <UserAvatar user={user} className="h-32 w-32 border-4 border-background" />
                  </button>
                </div>

                {/* Name, Bio, and Actions */}
                <div className="mt-16 w-full text-center">
                    <h1 className="font-headline text-2xl font-bold md:text-3xl">{user.name}</h1>
                    {user.pronouns && (
                      <p className="text-sm text-muted-foreground">{user.pronouns}</p>
                    )}
                    <p className="mt-2 text-sm">
                        <strong>{formatNumber(user.followers)}</strong> followers
                        <span className="mx-1">·</span>
                        <strong>{formatNumber(user.following)}</strong> following
                    </p>
                    <p className="mx-auto mt-2 max-w-prose text-sm text-muted-foreground">{user.bio}</p>
                </div>

                {/* Actions */}
                <div className="mt-4 flex w-full flex-wrap items-center justify-center gap-2">
                  {isCurrentUserProfile ? (
                      <Button size="lg" className="flex-1">Edit Profile</Button>
                  ) : (
                    <>
                      <Button size="lg" className="flex-1">
                          <UserPlus className="mr-2 h-5 w-5" /> Follow
                      </Button>
                      <Button size="lg" variant="secondary" className="flex-1">
                          <MessageCircle className="mr-2 h-5 w-5" /> Message
                      </Button>
                    </>
                  )}
                  <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button size="lg" variant="secondary" className="px-3">
                            <MoreHorizontal className="h-5 w-5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent>
                          {!isCurrentUserProfile && (
                          <>
                              <DropdownMenuItem onSelect={handleBlock}>
                                  <ShieldX className="mr-2 h-4 w-4" /> Block User
                              </DropdownMenuItem>
                              <DropdownMenuItem onSelect={handleReport}>
                                  <AlertTriangle className="mr-2 h-4 w-4" /> Report User
                              </DropdownMenuItem>
                          </>
                          )}
                      </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                {user.highlights && user.highlights.length > 0 && (
                  <div className="w-full">
                    <Separator className="mt-6 mb-4" />
                    <StoryHighlights highlights={user.highlights} />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="posts" className="w-full pt-4">
            <TabsList className="flex w-full justify-around rounded-none border-b bg-transparent p-0">
              <TabsTrigger value="posts" className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none">Posts</TabsTrigger>
              <TabsTrigger value="about" className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none">About</TabsTrigger>
              <TabsTrigger value="reels" className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none">Reels</TabsTrigger>
              <TabsTrigger value="media" className="flex-1 rounded-none data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:shadow-none">Media</TabsTrigger>
            </TabsList>
            <TabsContent value="posts" className="mt-6 space-y-6">
                {pinnedPost && (
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2 flex items-center gap-2 px-1">
                      <Pin className="w-4 h-4" /> Pinned Post
                    </p>
                    <PostCard post={pinnedPost} />
                  </div>
                )}
                {otherPosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                ))}
                {userPosts.length === 0 && (
                    <Card className="flex h-48 items-center justify-center rounded-lg border">
                        <p className="text-muted-foreground">No posts yet.</p>
                    </Card>
                )}
            </TabsContent>
            <TabsContent value="about" className="mt-6">
                <Card className="p-6">
                    <h3 className="font-bold text-lg mb-4">Details</h3>
                    <div className="space-y-3 text-sm text-foreground">
                        {user.work && (
                            <div className="flex items-center gap-3">
                                <Rss className="h-5 w-5 text-muted-foreground" />
                                <span>{user.work}</span>
                            </div>
                        )}
                        {user.education && (
                            <div className="flex items-center gap-3">
                                <Rss className="h-5 w-5 text-muted-foreground" />
                                <span>{user.education}</span>
                            </div>
                        )}
                        {user.homeTown && (
                            <div className="flex items-center gap-3">
                                <Rss className="h-5 w-5 text-muted-foreground" />
                                <span>From {user.homeTown}</span>
                            </div>
                        )}
                        {user.website && (
                            <div className="flex items-center gap-3">
                                <LinkIcon className="h-5 w-5 text-muted-foreground" />
                                <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                                    {user.website}
                                </a>
                            </div>
                        )}
                    </div>
                </Card>
            </TabsContent>
            <TabsContent value="reels" className="mt-6">
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-1">
                    {videoPosts.map(post => (
                        <div key={post.id} className="relative aspect-[9/16] bg-black rounded-md overflow-hidden">
                            <video src={post.video} className="w-full h-full object-cover" muted />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                        </div>
                    ))}
                </div>
                {videoPosts.length === 0 && (
                    <Card className="flex h-48 items-center justify-center rounded-lg border">
                        <p className="text-muted-foreground">No reels yet.</p>
                    </Card>
                )}
            </TabsContent>
            <TabsContent value="media" className="mt-6">
                 <div className="grid grid-cols-3 gap-1">
                  {imagePosts.flatMap((post, postIndex) => 
                    post.images?.map((image, imageIndex) => {
                      // Get all image URLs from all image posts for the lightbox
                      const allImageUrls = imagePosts.flatMap(p => p.images?.map(i => i.imageUrl) || []);
                      // Calculate the correct start index for the lightbox
                      const currentImageGlobalIndex = imagePosts.slice(0, postIndex).reduce((acc, p) => acc + (p.images?.length || 0), 0) + imageIndex;
                      
                      return (
                        <button 
                          key={image.id} 
                          className="relative aspect-square bg-muted rounded-md overflow-hidden" 
                          onClick={() => openLightbox(allImageUrls, currentImageGlobalIndex)}
                        >
                          <Image src={image.imageUrl} alt={image.description} fill className="object-cover" />
                        </button>
                      );
                    })
                  )}
                </div>
                {imagePosts.length === 0 && (
                    <Card className="flex h-48 items-center justify-center rounded-lg border">
                        <p className="text-muted-foreground">No media yet.</p>
                    </Card>
                )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}


function StoryHighlights({ highlights }: { highlights: StoryHighlight[] }) {
  return (
    <div>
        <h2 className="font-bold text-lg text-left">Story Highlights</h2>
        <p className="text-sm text-muted-foreground mb-4 text-left">Keep your favorite stories on your profile</p>
        <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-4 pb-4">
                {highlights.map(highlight => (
                    <div key={highlight.id} className="flex flex-col items-center gap-2 text-center w-20 shrink-0">
                        <button className="h-20 w-20 rounded-full border-2 border-border overflow-hidden flex items-center justify-center">
                            <Image
                                src={highlight.cover.imageUrl}
                                alt={highlight.title}
                                width={80}
                                height={80}
                                className="object-cover w-full h-full"
                            />
                        </button>
                        <p className="text-sm font-medium truncate w-full">{highlight.title}</p>
                    </div>
                ))}
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
    </div>
  )
}
