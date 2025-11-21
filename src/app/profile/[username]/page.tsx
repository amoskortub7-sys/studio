
'use client';

import Image from 'next/image';
import { useParams, notFound } from 'next/navigation';
import { Briefcase, GraduationCap, Heart, Home, MessageCircle, Rss, UserPlus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserAvatar } from '@/components/user-avatar';
import { mockPosts, mockUsers } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { PostCard } from '@/components/post-card';
import { Separator } from '@/components/ui/separator';

export default function ProfilePage() {
  const params = useParams();
  const username = params.username as string;

  const user = mockUsers.find((u) => u.username === username);
  const currentUser = mockUsers[0];

  if (!user) {
    notFound();
  }
  
  const userPosts = mockPosts.filter((post) => post.author.id === user.id);

  return (
    <div className="bg-secondary/30">
      <div className="container mx-auto max-w-5xl py-4 sm:py-6">
        {/* Profile Header */}
        <Card className="overflow-visible">
          <CardContent className="p-0">
            {/* Cover Photo */}
            <div className="relative h-48 w-full rounded-t-lg sm:h-64">
              <Image 
                src={user.coverPhoto.imageUrl}
                alt={`${user.name}'s cover photo`}
                fill
                className="rounded-t-lg object-cover"
                data-ai-hint={user.coverPhoto.imageHint}
              />
            </div>
            
            <div className="p-4 sm:p-6">
              {/* Avatar & Actions */}
              <div className="relative -mt-20 flex flex-col items-center gap-4 sm:-mt-24 sm:flex-row sm:items-end">
                <UserAvatar user={user} className="h-32 w-32 border-4 border-card sm:h-40 sm:w-40" />
                <div className="flex flex-1 flex-col items-center sm:items-start sm:pb-4">
                  <h1 className="font-headline text-2xl font-bold md:text-3xl">{user.name}</h1>
                   {user.pronouns && (
                    <p className="text-sm text-muted-foreground">{user.pronouns}</p>
                  )}
                  <p className="mt-1 text-sm font-medium text-muted-foreground">1.2k followers · 340 following</p>
                </div>

                {user.id !== currentUser.id && (
                  <div className="flex gap-2">
                    <Button size="lg">
                      <UserPlus className="mr-2 h-5 w-5" /> Follow
                    </Button>
                    <Button size="lg" variant="secondary">
                       <MessageCircle className="mr-2 h-5 w-5" /> Message
                    </Button>
                  </div>
                )}
                 {user.id === currentUser.id && (
                  <div className="flex gap-2">
                    <Button size="lg">Edit Profile</Button>
                  </div>
                 )}
              </div>

              <Separator className="my-4" />
              
              {/* Tabs */}
              <Tabs defaultValue="posts" className="w-full">
                <TabsList>
                  <TabsTrigger value="posts">Posts</TabsTrigger>
                  <TabsTrigger value="about">About</TabsTrigger>
                  <TabsTrigger value="friends">Friends</TabsTrigger>
                  <TabsTrigger value="media">Media</TabsTrigger>
                </TabsList>
              </Tabs>
            </div>
          </CardContent>
        </Card>

        {/* Content */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Column */}
            <div className="lg:col-span-5">
              <Card>
                <CardHeader>
                  <CardTitle>Intro</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p>{user.bio}</p>
                   <Separator />
                   <div className="space-y-3 text-sm text-foreground">
                    {user.work && (
                        <div className="flex items-center gap-3">
                            <Briefcase className="h-5 w-5 text-muted-foreground" />
                            <span>{user.work}</span>
                        </div>
                    )}
                     {user.education && (
                        <div className="flex items-center gap-3">
                            <GraduationCap className="h-5 w-5 text-muted-foreground" />
                            <span>{user.education}</span>
                        </div>
                    )}
                     {user.homeTown && (
                        <div className="flex items-center gap-3">
                            <Home className="h-5 w-5 text-muted-foreground" />
                            <span>From <strong>{user.homeTown}</strong></span>
                        </div>
                    )}
                    {user.relationshipStatus && (
                        <div className="flex items-center gap-3">
                            <Heart className="h-5 w-5 text-muted-foreground" />
                            <span>{user.relationshipStatus}</span>
                        </div>
                    )}
                   </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Right Column (Posts) */}
            <div className="space-y-6 lg:col-span-7">
                {userPosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                ))}
                {userPosts.length === 0 && (
                    <Card className="flex h-48 items-center justify-center">
                        <p className="text-muted-foreground">No posts yet.</p>
                    </Card>
                )}
            </div>
        </div>
      </div>
    </div>
  );
}
