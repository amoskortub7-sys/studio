

'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MessageCircle } from 'lucide-react';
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
import { Post, User, mockFollowers, mockFriends, mockConversations, PostReaction } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { VerifiedBadge } from './verified-badge';

export function LikesDialog({ post, reactionCount, children }: { post: Post, reactionCount: number, children: React.ReactNode }) {
    if (reactionCount === 0) {
        return <div>{children}</div>;
    }
    
    return (
        <Dialog>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Reactions</DialogTitle>
                </DialogHeader>
                <LikesList post={post} />
            </DialogContent>
        </Dialog>
    )
}

function LikesList({ post }: { post: Post }) {
    const router = useRouter();
    const { toast } = useToast();
    
    // Simulate relationship state management within the dialog
    const [friends, setFriends] = React.useState<User[]>(mockFriends);
    const [followers, setFollowers] = React.useState<User[]>(mockFollowers);
    const [reactions, setReactions] = React.useState<PostReaction[]>(post.reactions);

    const handleMessage = (user: User) => {
        const conversation = mockConversations.find(c => c.participants.some(p => p.id === user.id));
        if (conversation) {
            router.push(`/messages?conversationId=${conversation.id}`);
        }
    };
    
    const handleFollow = (userToFollow: User) => {
        setFriends(prev => [...prev, userToFollow]);
        toast({ title: `You are now following ${userToFollow.name}` });
    };
    
    const handleUnfollow = (userToUnfollow: User) => {
        setFriends(prev => prev.filter(u => u.id !== userToUnfollow.id));
        toast({ title: `You unfollowed ${userToUnfollow.name}` });
    };

    const handleFollowBack = (userToFollowBack: User) => {
        setFollowers(prev => prev.filter(u => u.id !== userToFollowBack.id));
        setFriends(prev => [...prev, userToFollowBack]);
        toast({ title: `You followed back ${userToFollowBack.name}.`});
    };
    
    const getButtonAction = (user: User) => {
        const isFriend = friends.some(f => f.id === user.id);
        const isFollower = followers.some(f => f.id === user.id);

        if (isFriend) {
            return (
                <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleUnfollow(user)}>Friends</Button>
                    <Button size="sm" variant="ghost" className="px-2" onClick={() => handleMessage(user)}>
                        <MessageCircle className="h-5 w-5 text-muted-foreground" />
                    </Button>
                </div>
            );
        }
        if (isFollower) {
            return <Button size="sm" onClick={() => handleFollowBack(user)}>Follow Back</Button>;
        }
        return <Button size="sm" onClick={() => handleFollow(user)}>Follow</Button>;
    };

    return (
        <ScrollArea className="h-96">
            <div className="flex flex-col gap-4 p-4">
                {reactions.map(reaction => (
                    <div key={reaction.user.id} className="flex items-center gap-4">
                        <Link href={`/profile/${reaction.user.username}`}>
                            <UserAvatar user={reaction.user} />
                        </Link>
                        <div className="flex-1">
                            <Link href={`/profile/${reaction.user.username}`} className="hover:underline">
                                <p className="font-semibold inline-flex items-center">
                                  {reaction.user.name}
                                  {reaction.user.isVerified && <VerifiedBadge />}
                                </p>
                            </Link>
                            <p className="text-sm text-muted-foreground">@{reaction.user.username}</p>
                        </div>
                         <div className="flex items-center gap-2">
                            <span className="text-xl">{reaction.type === 'like' ? '❤️' : '😠'}</span>
                            {getButtonAction(reaction.user)}
                        </div>
                    </div>
                ))}
            </div>
        </ScrollArea>
    );
}
