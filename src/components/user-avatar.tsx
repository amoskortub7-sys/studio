
'use client';

import Image from 'next/image';
import type { User } from '@/lib/data';
import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getFileUrl, STORAGE_BUCKET_ID_IMAGES } from '@/lib/appwrite';
import { PlaceHolderImages } from '@/lib/placeholder-images';


type UserAvatarProps = {
  user: Partial<User>; // Using Partial<User> to handle cases where full user object might not be available
  className?: string;
  isOnline?: boolean;
};

export function UserAvatar({ user, className, isOnline: isOnlineProp }: UserAvatarProps) {
  const isOnline = isOnlineProp === undefined ? user.isOnline : isOnlineProp;
  const nameInitial = user.name?.charAt(0) ?? '';
  
  // Construct the URL from Appwrite file ID, or use a placeholder if not available.
  let avatarUrl: string;
  if (user.avatarId) {
    avatarUrl = getFileUrl(STORAGE_BUCKET_ID_IMAGES, user.avatarId).href;
  } else {
    // Fallback logic, e.g., using a placeholder from your JSON file
    avatarUrl = PlaceHolderImages.find(p => p.id === 'profile1')?.imageUrl || '';
  }


  return (
    <div className={cn("relative shrink-0", className)}>
      <Avatar>
          <AvatarImage src={avatarUrl} alt={user.name} />
          <AvatarFallback>{nameInitial}</AvatarFallback>
      </Avatar>
      {isOnline && (
        <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 translate-x-1/3 translate-y-1/3 rounded-full bg-green-500 ring-2 ring-background" />
      )}
    </div>
  );
}
