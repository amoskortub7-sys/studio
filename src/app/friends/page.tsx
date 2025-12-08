

'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserAvatar } from '@/components/user-avatar';
import { Button } from '@/components/ui/button';
import { User, mockConversations } from '@/lib/data';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Search, MessageCircle, ChevronDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { VerifiedBadge } from '@/components/verified-badge';
import { getUsers, getFollowers, getFollowing } from '@/services/userService';
import { AppContext } from '@/components/app-shell';

export default function FriendsPage() {
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);
  const currentUser = appContext?.currentUser;

  const [suggestions, setSuggestions] = React.useState<User[]>([]);
  const [followers, setFollowers] = React.useState<User[]>([]);
  const [friends, setFriends] = React.useState<User[]>([]);

  React.useEffect(() => {
    const fetchFriendsData = async () => {
      if (!currentUser) return;
      const allUsers = await getUsers();
      const userFollowers = await getFollowers(currentUser.id);
      const userFollowing = await getFollowing(currentUser.id);

      setFollowers(userFollowers);
      setFriends(userFollowing);
      
      const nonFriends = allUsers.filter(u => u.id !== currentUser.id && !userFollowing.some(f => f.id === u.id));
      setSuggestions(nonFriends);
    }
    fetchFriendsData();
  }, [currentUser]);


  const handleFollow = (userToFollow: User) => {
    // Move from suggestions to friends (simulating following)
    setSuggestions(prev => prev.filter(u => u.id !== userToFollow.id));
    setFriends(prev => [userToFollow, ...prev]);
    toast({ title: `You are now following ${userToFollow.name}` });
  };

  const handleFollowBack = (userToFollow: User) => {
    // Move from followers to friends
    setFollowers(prev => prev.filter(u => u.id !== userToFollow.id));
    setFriends(prev => [userToFollow, ...prev]);
    toast({ title: `You followed back ${userToFollow.name}. You are now friends.` });
  };
  
  const handleUnfollow = (userToUnfollow: User) => {
    // Move from friends to suggestions (simulating unfollowing)
    setFriends(prev => prev.filter(u => u.id !== userToUnfollow.id));
    // In a real app, this logic would be more complex (e.g., they might become a follower if they followed you)
    // For this simulation, we'll just move them back to suggestions.
    if (!followers.some(f => f.id === userToUnfollow.id)) {
        setSuggestions(prev => [userToUnfollow, ...prev]);
    }
    toast({ title: `You unfollowed ${userToUnfollow.name}` });
  };
  
  if (!currentUser) return null;

  return (
    <div className="container mx-auto max-w-4xl py-4 sm:py-6">
      <header className="mb-6">
        <h1 className="font-headline text-3xl font-bold">Friends</h1>
      </header>
      <Tabs defaultValue="suggestions" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
          <TabsTrigger value="followers">Followers</TabsTrigger>
          <TabsTrigger value="friends">Friends</TabsTrigger>
        </TabsList>
        <TabsContent value="suggestions" className="mt-6">
          <UserListCard
            users={suggestions}
            actionType="follow"
            onAction={handleFollow}
            title="Suggestions"
            description="People you might know."
            friendsList={friends}
            currentUser={currentUser}
          />
        </TabsContent>
        <TabsContent value="followers" className="mt-6">
          <UserListCard
            users={followers}
            actionType="follow_back"
            onAction={handleFollowBack}
            title="Followers"
            description="Users who are following you."
            friendsList={friends}
            currentUser={currentUser}
          />
        </TabsContent>
        <TabsContent value="friends" className="mt-6">
          <UserListCard
            users={friends}
            actionType="unfollow"
            onAction={handleUnfollow}
            title="Friends"
            description="People you follow."
            friendsList={friends}
            currentUser={currentUser}
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface UserListCardProps {
  users: User[];
  actionType: 'follow' | 'unfollow' | 'follow_back';
  onAction: (user: User) => void;
  title: string;
  description: string;
  friendsList: User[];
  currentUser: User;
}

function UserListCard({ users, actionType, onAction, title, description, friendsList, currentUser }: UserListCardProps) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const router = useRouter();

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const handleMessage = (user: User) => {
    const conversation = mockConversations.find(c => c.participants.some(p => p.id === user.id));
    if (conversation) {
      router.push(`/messages?conversationId=${conversation.id}`);
    }
  };

  const getButton = (type: UserListCardProps['actionType'], user: User) => {
    if (user.id === currentUser.id) return null;

    if (type === 'unfollow') {
      return (
        <div className="flex items-center gap-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button size="sm" variant="outline">Friends <ChevronDown className="h-4 w-4 ml-1"/></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem onSelect={() => onAction(user)}>Unfollow</DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            <Button size="sm" variant="ghost" className="px-2" onClick={() => handleMessage(user)}>
                <MessageCircle className="h-5 w-5 text-muted-foreground" />
            </Button>
        </div>
      );
    }
    
    // For followers tab, check if they are also in the friends list
    if (type === 'follow_back') {
      const isFriend = friendsList.some(friend => friend.id === user.id);
      if (isFriend) {
          // This user has been followed back and is now a friend, so render the 'friends' state buttons
          return getButton('unfollow', user);
      }
      return <Button size="sm" onClick={() => onAction(user)}>Follow Back</Button>;
    }

    // Default 'follow' button
    return <Button size="sm" onClick={() => onAction(user)}>Follow</Button>;
  }

  return (
    <Card>
      <CardContent className="p-4 sm:p-6">
        <div className="mb-4">
            <h2 className="text-xl font-bold">{title}</h2>
            <p className="text-sm text-muted-foreground">{description}</p>
        </div>
        <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
                placeholder="Search..." 
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
        </div>
        <ScrollArea className="h-[60vh]">
          <div className="flex flex-col gap-4 pr-4">
            {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                    <div key={user.id} className="flex items-center gap-4">
                        <Link href={`/profile/${user.username}`}>
                            <UserAvatar user={user} className="h-12 w-12" />
                        </Link>
                        <div className="flex-1">
                            <Link href={`/profile/${user.username}`} className="hover:underline inline-flex items-center">
                                <p className="font-semibold">{user.name}</p>
                                <VerifiedBadge user={user} />
                            </Link>
                            <p className="text-sm text-muted-foreground">@{user.username}</p>
                        </div>
                        {getButton(actionType, user)}
                    </div>
                ))
            ) : (
                <div className="text-center text-muted-foreground py-10">
                    <p>No users found.</p>
                </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
