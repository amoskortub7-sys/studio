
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
import { User, mockConversations } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';
import { VerifiedBadge } from './verified-badge';
import { AppContext } from './app-shell';
import { Skeleton } from './ui/skeleton';
import { getFollowers, getFollowing } from '@/services/userService';

export function UserListDialog({ title, users, children }: { title: string, users: User[], children: React.ReactNode }) {
    if (users.length === 0) {
        return <div>{children}</div>;
    }
    
    return (
        <Dialog>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                </DialogHeader>
                <UserList users={users} />
            </DialogContent>
        </Dialog>
    )
}

function UserList({ users }: { users: User[] }) {
    const router = useRouter();
    const { toast } = useToast();
    const appContext = React.useContext(AppContext);

    if (!appContext || !appContext.currentUser) {
        return (
            <div className="h-96">
                <Skeleton className="h-full w-full" />
            </div>
        );
    }
    
    const { currentUser } = appContext;

    // These would eventually be derived from the current user's data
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
        <ScrollArea className="h-96">
            <div className="flex flex-col gap-4 p-4">
                {users.map(user => (
                    <div key={user.id} className="flex items-center gap-4">
                        <Link href={`/profile/${user.username}`}>
                            <UserAvatar user={user} />
                        </Link>
                        <div className="flex-1">
                            <Link href={`/profile/${user.username}`} className="hover:underline">
                                <p className="font-semibold inline-flex items-center">
                                  {user.name}
                                  <VerifiedBadge user={user} />
                                </p>
                            </Link>
                            <p className="text-sm text-muted-foreground">@{user.username}</p>
                        </div>
                        {getButtonAction(user)}
                    </div>
                ))}
            </div>
        </ScrollArea>
    );
}
