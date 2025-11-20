import { CreatePostForm } from '@/components/create-post-form';
import { PostCard } from '@/components/post-card';
import { Stories } from '@/components/stories';
import { Separator } from '@/components/ui/separator';
import { mockPosts, mockUsers } from '@/lib/data';

export default function Home() {
  const currentUser = mockUsers[0];

  return (
    <div className="container mx-auto max-w-2xl py-4 sm:py-6">
      <div className="flex flex-col gap-6">
        <Stories />
        <CreatePostForm user={currentUser} />
        <Separator />
        <div className="flex flex-col gap-6">
          {mockPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </div>
  );
}
