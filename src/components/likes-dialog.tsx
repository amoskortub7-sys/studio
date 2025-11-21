
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserAvatar } from '@/components/user-avatar';
import type { Post } from '@/lib/data';

export function LikesDialog({ post, likeCount, children }: { post: Post, likeCount: number, children: React.ReactNode }) {
    if (likeCount === 0) {
        return <div>{children}</div>;
    }
    
    return (
        <Dialog>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Liked by</DialogTitle>
                </DialogHeader>
                <ScrollArea className="h-96">
                    <div className="flex flex-col gap-4 p-4">
                        {post.likedBy.map(user => (
                            <div key={user.id} className="flex items-center gap-4">
                                <Link href={`/profile/${user.username}`}>
                                    <UserAvatar user={user} />
                                </Link>
                                <div className="flex-1">
                                    <Link href={`/profile/${user.username}`} className="hover:underline">
                                        <p className="font-semibold">{user.name}</p>
                                    </Link>
                                    <p className="text-sm text-muted-foreground">@{user.username}</p>
                                </div>
                                <Button variant="outline" size="sm">Follow</Button>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    )
}

    