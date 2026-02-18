
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { UserAvatar } from '@/components/user-avatar';
import { useIsMobile } from '@/hooks/use-is-mobile';
import type { Post, Comment, User } from '@/lib/data';
import { VerifiedBadge } from './verified-badge';
import { formatDistanceToNow } from 'date-fns';
import { addComment } from '@/services/postService';
import { Timestamp } from 'firebase/firestore'; // This will be unused after migration
import { useToast } from '@/hooks/use-toast';
import { databases, Query, DATABASE_ID, COMMENTS_COLLECTION_ID } from '@/lib/appwrite';
import { Skeleton } from './ui/skeleton';

export function CommentsSheet({ post, children, currentUser }: { post: Post; children: React.ReactNode, currentUser: User }) {
  const isMobile = useIsMobile();
  const [open, setOpen] = React.useState(false);

  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>{children}</SheetTrigger>
        <SheetContent side="bottom" className="h-[95vh] flex flex-col p-0">
          <SheetHeader className="p-4">
            <SheetTitle>Comments</SheetTitle>
          </SheetHeader>
          {open && <CommentSection post={post} currentUser={currentUser} />}
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Comments</DialogTitle>
        </DialogHeader>
        {open && <CommentSection post={post} currentUser={currentUser} />}
      </DialogContent>
    </Dialog>
  );
}

function CommentSection({ post, currentUser }: { post: Post, currentUser: User }) {
  const [comments, setComments] = React.useState<Comment[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [newComment, setNewComment] = React.useState('');
  const scrollAreaRef = React.useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    const fetchComments = async () => {
        try {
            const response = await databases.listDocuments(DATABASE_ID, COMMENTS_COLLECTION_ID, [
                Query.equal('postId', post.id),
                Query.orderDesc('createdAt')
            ]);
            const fetchedComments = response.documents.map(doc => ({
                id: doc.$id,
                ...doc,
                createdAt: new Date(doc.createdAt)
            } as Comment));
            setComments(fetchedComments);
        } catch (error) {
            console.error("Failed to fetch comments", error);
        } finally {
            setIsLoading(false);
        }
    }
    fetchComments();

    // Note: Real-time updates with Appwrite would use `client.subscribe`.
    // This is a one-time fetch for now.

  }, [post.id]);

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const authorInfo = {
        id: currentUser.id,
        name: currentUser.name,
        username: currentUser.username,
        avatarUrl: currentUser.avatarUrl,
        isVerified: currentUser.isVerified,
        isSuperAdmin: currentUser.isSuperAdmin,
        adminRole: currentUser.adminRole,
    };
    
    const optimisticComment: Comment = {
      id: `temp-${Date.now()}`,
      author: authorInfo as User,
      content: newComment,
      createdAt: new Date(),
    };
    
    // Optimistic UI update
    setComments([optimisticComment, ...comments]);
    const originalNewComment = newComment;
    setNewComment('');

    try {
      const commentData = {
          author: authorInfo,
          content: originalNewComment,
      }
      await addComment(post.id, commentData as Omit<Comment, 'id' | 'createdAt'>);
      // After successful creation, Appwrite real-time would update the list.
      // For now, we rely on the optimistic update.
    } catch (error) {
        toast({
            variant: 'destructive',
            title: 'Failed to post comment',
            description: 'Please try again.'
        });
        // Revert optimistic update
        setComments(prev => prev.filter(c => c.id !== optimisticComment.id));
        setNewComment(originalNewComment);
    }
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
       <ScrollArea className="flex-1" ref={scrollAreaRef}>
        <div className="p-4 space-y-4">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-start gap-3">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-48" />
                  </div>
                </div>
              ))
            ) : comments.length > 0 ? (
                comments.map((comment) => (
                <div key={comment.id} className="flex items-start gap-3">
                    <Link href={`/profile/${comment.author.username}`}>
                        <UserAvatar user={comment.author} className="h-8 w-8" />
                    </Link>
                    <div className="flex-1">
                    <div className="text-sm bg-secondary rounded-lg p-2 px-3">
                        <Link href={`/profile/${comment.author.username}`} className="hover:underline inline-flex items-center">
                            <span className="font-semibold">{comment.author.name}</span>
                            <VerifiedBadge user={comment.author} />
                        </Link>
                        <p className="whitespace-pre-wrap">{comment.content}</p>
                    </div>
                    <div className="text-xs text-muted-foreground flex gap-2 px-2 pt-1">
                        <span>{formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}</span>
                        <button className="font-semibold hover:underline">Like</button>
                        <button className="font-semibold hover:underline">Reply</button>
                    </div>
                    </div>
                </div>
                ))
            ) : (
                <p className="text-sm text-center text-muted-foreground py-10">No comments yet. Be the first!</p>
            )}
        </div>
      </ScrollArea>
      <div className="mt-auto border-t bg-background p-4">
        <form onSubmit={handlePostComment} className="flex items-start gap-3">
          <UserAvatar user={currentUser} className="h-8 w-8" />
          <Textarea
            placeholder="Write a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            className="flex-1 text-sm bg-secondary border-0 focus-visible:ring-1"
            rows={1}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handlePostComment(e);
              }
            }}
          />
          <Button type="submit" size="sm" disabled={!newComment.trim()}>
            Post
          </Button>
        </form>
      </div>
    </div>
  );
}
