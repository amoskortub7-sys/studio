
'use client';

import Image from 'next/image';
import type { User } from '@/lib/data';
import { cn } from '@/lib/utils';

type UserAvatarProps = {
  user: User;
  className?: string;
  isOnline?: boolean;
};

export function UserAvatar({ user, className, isOnline = user.isOnline }: UserAvatarProps) {
  const initial = user.name.charAt(0);
  
  return (
    <div className={cn("relative h-10 w-10 shrink-0", className)}>
      <div className="relative h-full w-full overflow-hidden rounded-md">
        <Image 
          src={user.avatar.imageUrl}
          alt={user.name}
          fill
          className="object-cover"
          data-ai-hint={user.avatar.imageHint}
        />
      </div>
      {isOnline && (
        <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 translate-x-1/3 translate-y-1/3 rounded-full bg-green-500 ring-2 ring-background" />
      )}
    </div>
  );
}
