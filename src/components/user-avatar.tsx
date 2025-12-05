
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
  return (
    <div className={cn("relative shrink-0", className)}>
      <Image 
        src={user.avatar.imageUrl}
        alt={user.name}
        width={40}
        height={40}
        className="rounded-md"
        data-ai-hint={user.avatar.imageHint}
      />
      {isOnline && (
        <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 translate-x-1/3 translate-y-1/3 rounded-full bg-green-500 ring-2 ring-background" />
      )}
    </div>
  );
}
