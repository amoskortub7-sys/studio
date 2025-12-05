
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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { UserAvatar } from '@/components/user-avatar';
import { Post, User, mockConversations, PostReaction } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { VerifiedBadge } from './verified-badge';
import { useIsMobile } from '@/hooks/use-mobile';
import { getFollowers, getFollowing } from '@/services/userService';
import { AppContext } from './app-shell';
import { Skeleton } from './ui/skeleton';

export function ReactionsDialog({ post, reactions, children }: { post: Post, reactions: PostReaction[], children: React.ReactNode }) {
  const isMobile = useIsMobile();
  const reactionCount = reactions.length;

  if (reactionCount === 0) {
    return <>{children}</>;
  }
  
  if (isMobile) {
    return (
        <Sheet>
            <SheetTrigger asChild>{children}</SheetTrigger>
            <SheetContent side="bottom" className="h-[80vh] flex flex-col p-0">
                 <SheetHeader className="p-4">
                    <SheetTitle>Reactions</SheetTitle>
                </SheetHeader>
                <ReactionsList reactions={reactions} />
            </SheetContent>
        </Sheet>
    )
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
        <ReactionsList reactions={reactions} />
      </DialogContent>
    </Dialog>
  );
}

function ReactionsList({ reactions }: { reactions: PostReaction[] }) {
    const router = useRouter();
    const { toast } = useToast();
    const appContext = React.useContext(AppContext);

    if (!appContext || !appContext.currentUser) {
        return <div className="h-96"><Skeleton className="h-full w-full" /></div>;
    }
    const { currentUser } = appContext;
    
    // Simulate relationship state management within the dialog
    const [friends, setFriends] = React.useState<User[]>([]);
    const [followers, setFollowers] = React.useState<User[]>([]);
    
    React.useEffect(() => {
        const fetchRelations = async () => {
            if (!currentUser) return;
            const userFollowers = await getFollowers(currentUser.id);
            const userFollowing = await getFollowing(currentUser.id);
            setFollowers(userFollowers);
            setFriends(userFollowing);
        }
        fetchRelations();
    }, [currentUser]);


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

    const reactionEmojis: Record<PostReaction['type'], string> = {
        like: '❤️',
        angry: '😠',
        sad: '😢',
        funny: '😂',
        wow: '😮',
    };
    
    const getButtonAction = (user: User) => {
        if (user.id === currentUser.id) return null;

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
        <ScrollArea className="flex-1">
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
                                  <VerifiedBadge user={reaction.user} />
                                </p>
                            </Link>
                            <p className="text-sm text-muted-foreground">@{reaction.user.username}</p>
                        </div>
                         <div className="flex items-center gap-2">
                            <span className="text-xl">{reactionEmojis[reaction.type]}</span>
                            {getButtonAction(reaction.user)}
                        </div>
                    </div>
                ))}
            </div>
        </ScrollArea>
    );
}
