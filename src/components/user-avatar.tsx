import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { User } from "@/lib/data";
import { cn } from "@/lib/utils";
import { User as UserIcon } from 'lucide-react';

type UserAvatarProps = {
  user: User;
  className?: string;
  isOnline?: boolean;
  isFreeMode?: boolean;
};

export function UserAvatar({ user, className, isOnline = user.isOnline, isFreeMode = false }: UserAvatarProps) {
  const initial = user.name.charAt(0);
  
  return (
    <div className="relative">
      <Avatar className={cn("h-10 w-10", className)}>
        {!isFreeMode ? (
            <AvatarImage 
              src={user.avatar.imageUrl}
              alt={user.name}
              data-ai-hint={user.avatar.imageHint}
            />
        ) : (
             <div className="w-full h-full bg-muted flex items-center justify-center">
                <UserIcon className="w-1/2 h-1/2 text-muted-foreground" />
             </div>
        )}
        <AvatarFallback>{initial}</AvatarFallback>
      </Avatar>
      {isOnline && !isFreeMode && (
        <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-500 ring-2 ring-background" />
      )}
    </div>
  );
}
