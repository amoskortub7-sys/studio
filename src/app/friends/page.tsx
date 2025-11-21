
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserAvatar } from '@/components/user-avatar';
import { Button } from '@/components/ui/button';
import { User, mockSuggestions, mockFollowers, mockFriends } from '@/lib/data';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export default function FriendsPage() {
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
            users={mockSuggestions}
            actionType="follow"
            title="Suggestions"
            description="People you might know."
          />
        </TabsContent>
        <TabsContent value="followers" className="mt-6">
          <UserListCard
            users={mockFollowers}
            actionType="follow_back"
            title="Followers"
            description="Users who are following you."
          />
        </TabsContent>
        <TabsContent value="friends" className="mt-6">
          <UserListCard
            users={mockFriends}
            actionType="unfollow"
            title="Friends"
            description="People you follow and who follow you back."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface UserListCardProps {
  users: User[];
  actionType: 'follow' | 'unfollow' | 'follow_back';
  title: string;
  description: string;
}

function UserListCard({ users, actionType, title, description }: UserListCardProps) {
  const [searchQuery, setSearchQuery] = React.useState('');

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.username.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const getButton = (type: UserListCardProps['actionType'], user: User) => {
    // For followers tab, some might already be followed back (and are friends)
    if (type === 'follow_back') {
      const isFollowing = mockFriends.some(friend => friend.id === user.id);
      return isFollowing
        ? <Button size="sm" variant="outline">Following</Button>
        : <Button size="sm">Follow Back</Button>;
    }

    switch (type) {
      case 'follow':
        return <Button size="sm">Follow</Button>;
      case 'unfollow':
        return <Button size="sm" variant="outline">Following</Button>;
      default:
        return null;
    }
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
                            <Link href={`/profile/${user.username}`} className="hover:underline">
                                <p className="font-semibold">{user.name}</p>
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
