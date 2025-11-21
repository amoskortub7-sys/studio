
'use client';

import Image from 'next/image';
import { useParams, notFound } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UserAvatar } from '@/components/user-avatar';
import { mockPosts, mockUsers } from '@/lib/data';
import { Button } from '@/components/ui/button';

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
    <div className="container mx-auto max-w-4xl py-4 sm:py-6">
      <header className="mb-8">
        <Card className="overflow-hidden">
          <div className="h-32 w-full bg-secondary md:h-48" />
          <CardContent className="p-4 sm:p-6">
            <div className="relative flex flex-col items-center gap-4 text-center md:flex-row md:text-left">
              <div className="-mt-16 md:-mt-24">
                <UserAvatar user={user} className="h-24 w-24 border-4 border-card md:h-32 md:w-32" />
              </div>
              <div className="flex-1">
                <h2 className="font-headline text-2xl font-bold md:text-3xl">{user.name}</h2>
                <p className="text-muted-foreground">@{user.username}</p>
                <p className="mt-2 max-w-prose">{user.bio}</p>
              </div>
              {user.id !== currentUser.id && (
                <Button size="lg" className="md:ml-auto">Follow</Button>
              )}
            </div>
            <div className="mt-6 flex justify-center gap-6 md:justify-start md:pl-36">
              <div className="text-center">
                <p className="font-bold text-lg">{userPosts.length}</p>
                <p className="text-sm text-muted-foreground">Posts</p>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg">1.2k</p>
                <p className="text-sm text-muted-foreground">Followers</p>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg">340</p>
                <p className="text-sm text-muted-foreground">Following</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </header>

      <Tabs defaultValue="posts" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="posts">Posts</TabsTrigger>
          <TabsTrigger value="media">Media</TabsTrigger>
        </TabsList>
        <TabsContent value="posts">
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
            {userPosts.map((post) => (
              post.images && post.images.length > 0 && (
                 <Card key={post.id} className="group overflow-hidden">
                    <div className="relative aspect-square">
                        <Image
                            src={post.images[0].imageUrl}
                            alt={post.images[0].description}
                            fill
                            className="object-cover transition-transform group-hover:scale-105"
                            data-ai-hint={post.images[0].imageHint}
                        />
                    </div>
                </Card>
              )
            ))}
             {userPosts.filter(p => p.images && p.images.length > 0).length === 0 && (
                <p className="col-span-full text-center text-muted-foreground">No posts with images yet.</p>
             )}
          </div>
        </TabsContent>
        <TabsContent value="media">
           <div className="mt-6 flex h-48 items-center justify-center rounded-lg bg-card">
              <p className="text-muted-foreground">No media found.</p>
           </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
