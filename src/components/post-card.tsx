import Image from 'next/image';
import { Heart, MessageCircle, Share2 } from 'lucide-react';
import type { Post } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { UserAvatar } from './user-avatar';
import { cn } from '@/lib/utils';

export function PostCard({ post }: { post: Post }) {
  return (
    <Card>
      <CardHeader className="flex-row items-center gap-4 p-4">
        <UserAvatar user={post.author} />
        <div>
          <p className="font-semibold">{post.author.name}</p>
          <p className="text-sm text-muted-foreground">@{post.author.username} &middot; {post.createdAt}</p>
        </div>
      </CardHeader>
      <CardContent className="space-y-4 px-4 pb-2">
        <p className="whitespace-pre-wrap">{post.content}</p>
        {post.image && (
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-lg border">
            <Image
              src={post.image.imageUrl}
              alt={post.image.description}
              fill
              className="object-cover"
              data-ai-hint={post.image.imageHint}
            />
          </div>
        )}
      </CardContent>
      <CardFooter className="px-4 pb-4">
        <div className="flex w-full items-center justify-between text-muted-foreground">
          <ActionButton icon={Heart} count={post.likes} />
          <ActionButton icon={MessageCircle} count={post.comments} />
          <ActionButton icon={Share2} count={post.shares} />
        </div>
      </CardFooter>
    </Card>
  );
}

function ActionButton({ icon: Icon, count }: { icon: React.ElementType; count: number }) {
  return (
    <Button variant="ghost" size="sm" className="flex items-center gap-2 text-muted-foreground">
      <Icon className="h-5 w-5" />
      <span className="text-sm">{count}</span>
    </Button>
  );
}
