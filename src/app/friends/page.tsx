
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserAvatar } from '@/components/user-avatar';
import { Button } from '@/components/ui/button';
import { User, mockUsers, currentUserFollowers, currentUserFollowing, currentUserFollowBack } from '@/lib/data';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

export default function FriendsPage() {
  return (
    <div className="container mx-auto max-w-4xl py-4 sm:py-6">
      <header className="mb-6">
        <h1 className="font-headline text-3xl font-bold">Friends</h1>
      </header>
      <Tabs defaultValue="followers" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="followers">Followers</TabsTrigger>
          <TabsTrigger value="following">Following</TabsTrigger>
          <TabsTrigger value="follow_back">Follow Back</TabsTrigger>
        </TabsList>
        <TabsContent value="followers" className="mt-6">
          <UserListCard
            users={currentUserFollowers}
            actionType="remove"
            title="Followers"
            description="Users who are following you."
          />
        </TabsContent>
        <TabsContent value="following" className="mt-6">
          <UserListCard
            users={currentUserFollowing}
            actionType="unfollow"
            title="Following"
            description="Users you are following."
          />
        </TabsContent>
        <TabsContent value="follow_back" className="mt-6">
          <UserListCard
            users={currentUserFollowBack}
            actionType="follow"
            title="Follow Back"
            description="People you might know."
          />
        </TabsContent>
      </Tabs>
    </div>
  );
}

interface UserListCardProps {
  users: User[];
  actionType: 'follow' | 'unfollow' | 'remove';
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
  
  const getButton = (type: UserListCardProps['actionType']) => {
    switch (type) {
      case 'follow':
        return <Button size="sm">Follow</Button>;
      case 'unfollow':
        return <Button size="sm" variant="outline">Following</Button>;
      case 'remove':
        return <Button size="sm" variant="secondary">Remove</Button>;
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
                        {getButton(actionType)}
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
