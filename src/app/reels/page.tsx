
'use client';

import * as React from 'react';
import { mockPosts } from '@/lib/data';
import type { Post } from '@/lib/data';
import { VideoPost } from '@/components/video-post';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export default function ReelsPage() {
  const router = useRouter();
  const videoPosts = React.useMemo(() => mockPosts.filter(p => p.video), []);

  return (
    <div className="relative h-screen w-screen overflow-hidden snap-y snap-mandatory bg-black">
      <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-4">
        <Button variant="ghost" size="icon" className="rounded-full bg-black/30 text-white" onClick={() => router.back()}>
            <ArrowLeft />
        </Button>
        <h1 className="text-xl font-bold text-white drop-shadow-md">Reels</h1>
        <div className="w-10"></div>
      </header>
      {videoPosts.map((post) => (
        <div key={post.id} className="relative h-screen w-screen snap-start">
          <VideoPost post={post} />
        </div>
      ))}
    </div>
  );
}
