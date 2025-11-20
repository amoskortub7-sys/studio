import Image from 'next/image';
import { Heart, MessageCircle, Bookmark, MoreHorizontal } from 'lucide-react';
import type { Post } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { UserAvatar } from './user-avatar';

export function PostCard({ post }: { post: Post }) {
  return (
    <Card className="rounded-none border-x-0 border-b border-t-0 shadow-none sm:rounded-lg sm:border">
      <CardHeader className="flex-row items-center gap-3 p-3">
        <UserAvatar user={post.author} className="h-9 w-9" />
        <div className="flex-1">
          <p className="font-semibold">{post.author.name}</p>
          <p className="text-xs text-muted-foreground">@{post.author.username}</p>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
            <MoreHorizontal className="h-5 w-5" />
        </Button>
      </CardHeader>
      
      {post.image && (
        <div className="relative aspect-[4/5] w-full overflow-hidden border-y">
          <Image
            src={post.image.imageUrl}
            alt={post.image.description}
            fill
            className="object-cover"
            data-ai-hint={post.image.imageHint}
          />
        </div>
      )}

      <CardContent className="p-3">
         <div className="flex items-center justify-between text-muted-foreground">
          <div className="flex items-center gap-2">
            <ActionButton icon={Heart} />
            <ActionButton icon={MessageCircle} />
          </div>
          <ActionButton icon={Bookmark} />
        </div>
        <div className="mt-2 space-y-1 text-sm">
            <p className="font-semibold">{post.likes.toLocaleString()} likes</p>
            <p>
                <span className="mr-2 font-semibold">{post.author.username}</span>
                {post.content}
            </p>
            <p className="text-xs text-muted-foreground">View all {post.comments.toLocaleString()} comments</p>
            <p className="text-xs uppercase text-muted-foreground">{post.createdAt}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function ActionButton({ icon: Icon }: { icon: React.ElementType }) {
  return (
    <Button variant="ghost" size="icon" className="h-9 w-9 text-muted-foreground hover:text-foreground">
      <Icon className="h-6 w-6" />
    </Button>
  );
}
