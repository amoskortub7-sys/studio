
import { PostCard } from '@/components/post-card';
import { Stories } from '@/components/stories';
import { mockPosts } from '@/lib/data';

export default function Home() {
  return (
    <div className="container mx-auto max-w-2xl py-4 sm:py-6">
      <div className="flex flex-col gap-6">
        <Stories />
        <div className="flex flex-col gap-6">
          {mockPosts.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      </div>
    </div>
  );
}
