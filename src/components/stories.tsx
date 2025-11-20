"use client";

import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { mockStories, mockUsers } from '@/lib/data';
import { UserAvatar } from './user-avatar';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

export function Stories() {
  const currentUser = mockUsers[0];

  return (
    <section>
        <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex gap-4 p-2">
                {/* Add your own story */}
                <Link href="/stories/create">
                    <div className="flex w-20 flex-col items-center gap-1">
                        <div className="relative">
                            <UserAvatar user={currentUser} className="h-16 w-16" />
                            <div className="absolute bottom-0 right-0 rounded-full bg-primary text-primary-foreground">
                                <PlusCircle className="h-5 w-5" />
                            </div>
                        </div>
                        <p className="w-full truncate text-center text-xs">Your Story</p>
                    </div>
                </Link>

                {/* Other users' stories */}
                {mockStories.map((story) => (
                    <Link key={story.id} href={`/stories/${story.user.username}`}>
                        <div className="flex w-20 flex-col items-center gap-1">
                            <div className="rounded-full bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500 p-0.5">
                                <div className="rounded-full bg-background p-0.5">
                                    <UserAvatar user={story.user} className="h-16 w-16" />
                                </div>
                            </div>
                            <p className="w-full truncate text-center text-xs">{story.user.username}</p>
                        </div>
                    </Link>
                ))}
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
    </section>
  );
}
