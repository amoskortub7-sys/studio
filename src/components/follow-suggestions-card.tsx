
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/user-avatar';
import { type User } from '@/lib/data';
import Image from 'next/image';
import { X, UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { getFriendSuggestions, toggleFollow } from '@/services/userService';
import { AppContext } from '@/context/app-context';

export function FollowSuggestionsCard() {
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);
  const currentUser = appContext?.currentUser;

  const [suggestions, setSuggestions] = React.useState<User[]>([]);

  React.useEffect(() => {
    const fetchSuggestions = async () => {
      if (!currentUser) return;
      
      try {
        const userSuggestions = await getFriendSuggestions(currentUser.id, 10);
        setSuggestions(userSuggestions);
      } catch (error) {
        console.error("Failed to fetch friend suggestions:", error);
      }
    };
    fetchSuggestions();
  }, [currentUser]);

  const handleFollow = async (userToFollow: User) => {
    if (!currentUser) return;

    // Optimistically update the UI
    handleDismiss(userToFollow.id);
    
    try {
      await toggleFollow(currentUser.id, userToFollow.id, false); // false because we are following
      toast({
        title: `You are now following ${userToFollow.name}`,
      });
    } catch (error) {
      // If it fails, we don't add the user back to the suggestions list
      // as it's a minor inconvenience. A more robust implementation might.
      toast({
        variant: "destructive",
        title: "Something went wrong",
        description: `Could not follow ${userToFollow.name}. Please try again.`,
      });
    }
  };

  const handleDismiss = (userIdToDismiss: string) => {
    setSuggestions(prev => prev.filter(user => user.id !== userIdToDismiss));
  };
  
  if (suggestions.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Suggestions for You</CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="w-full">
          <div className="flex gap-4 pb-4">
            {suggestions.map((user) => (
                <div key={user.id} className="relative w-40 shrink-0">
                     <Card className="overflow-hidden group">
                        <div className="relative h-24 w-full">
                             <Image src={user.coverPhoto.imageUrl} alt={`${user.name}'s cover photo`} fill className="object-cover" />
                             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/3">
                                <UserAvatar user={user} className="h-16 w-16 border-4 border-card"/>
                             </div>
                        </div>
                        <CardContent className="p-4 pt-10 text-center">
                            <Link href={`/profile/${user.username}`}>
                              <p className="font-semibold text-sm truncate hover:underline">{user.name}</p>
                            </Link>
                            <p className="text-xs text-muted-foreground truncate">@{user.username}</p>
                            <Button className="mt-4 w-full" size="sm" onClick={() => handleFollow(user)}>
                                <UserPlus className="mr-2 h-4 w-4"/>
                                Follow
                            </Button>
                        </CardContent>
                     </Card>
                     <Button 
                        variant="secondary" 
                        size="icon" 
                        className="absolute top-2 right-2 h-6 w-6 rounded-full bg-black/40 text-white hover:bg-black/60"
                        onClick={() => handleDismiss(user.id)}
                    >
                        <X className="h-4 w-4" />
                     </Button>
                </div>
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
