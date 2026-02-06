
"use client";

import Link from 'next/link';
import Image from 'next/image';
import { PlusCircle, Loader2 } from 'lucide-react';
import type { Story } from '@/lib/data';
import { UserAvatar } from './user-avatar';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import * as React from 'react';
import { AppContext } from '@/context/app-context';
import { getAllStoriesForUsers, type StoriesData } from '@/services/storyService';
import { getFollowing } from '@/services/userService';
import { Skeleton } from './ui/skeleton';

function StorySkeleton() {
    return (
        <Card className="h-48 w-28 shrink-0 overflow-hidden">
            <Skeleton className="w-full h-full" />
        </Card>
    );
}

export function Stories() {
  const appContext = React.useContext(AppContext);
  const [stories, setStories] = React.useState<StoriesData[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  if (!appContext) {
    return null;
  }
  
  const { isFreeMode, currentUser } = appContext;
  
  React.useEffect(() => {
    if (!currentUser) return;

    const fetchStories = async () => {
      setIsLoading(true);
      try {
        const following = await getFollowing(currentUser.id);
        const userIds = [currentUser.id, ...following.map(f => f.id)];
        const fetchedStories = await getAllStoriesForUsers(userIds);
        setStories(fetchedStories);
      } catch (error) {
        console.error("Failed to fetch stories:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStories();
  }, [currentUser]);


  if (isFreeMode || !currentUser) {
    return null;
  }

  const allUserIdsWithStories = stories.map(s => s.userId).join(',');

  return (
    <section>
        <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-2 p-2">
                <Link href="/create/photo?story=true">
                   <Card className="relative h-48 w-28 shrink-0 overflow-hidden group">
                        <Image
                            src={currentUser.avatar.imageUrl}
                            alt="Your story"
                            fill
                            className="object-cover transition-transform group-hover:scale-105"
                            data-ai-hint={currentUser.avatar.imageHint}
                        />
                        <div className="absolute inset-0 bg-black/20"></div>
                        <CardContent className="absolute bottom-0 flex h-full flex-col justify-end p-2 text-white">
                             <div className="flex-grow flex items-center justify-center">
                                <div className="rounded-full bg-primary text-primary-foreground p-1">
                                    <PlusCircle className="h-6 w-6" />
                                </div>
                            </div>
                            <p className="w-full truncate text-center text-xs font-semibold">Create Story</p>
                        </CardContent>
                    </Card>
                </Link>

                {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => <StorySkeleton key={i} />)
                ) : (
                    stories.map(({ user, stories }) => (
                        <Link key={user.username} href={`/stories/${user.username}?users=${allUserIdsWithStories}`}>
                            <Card className="relative h-48 w-28 shrink-0 overflow-hidden group">
                                <Image
                                    src={stories[0].pages[0].image.imageUrl}
                                    alt={`Story by ${user.name}`}
                                    fill
                                    className="object-cover transition-transform group-hover:scale-105"
                                    data-ai-hint={stories[0].pages[0].image.imageHint}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                <CardContent className="absolute inset-0 flex flex-col p-2 text-white">
                                    <UserAvatar
                                        user={{...user, id: user.username}} // Dummy user obj for avatar
                                        className={cn("h-9 w-9 border-2", user.id === currentUser.id ? 'border-blue-500' : 'border-primary')}
                                    />
                                    <div className="mt-auto">
                                      <p className="w-full truncate text-xs font-semibold">{user.name}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))
                )}
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
    </section>
  );
}
