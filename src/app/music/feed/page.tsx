
import { PageHeader } from '@/components/music/page-header';

export default function FeedPage() {
  return (
    <div className="container mx-auto max-w-5xl py-4 sm:py-6">
      <PageHeader
        title="Music Feed"
        description="Updates from artists you follow and what your friends are listening to."
      />
       <div className="flex h-96 items-center justify-center rounded-lg border-2 border-dashed">
        <p className="text-muted-foreground">Feed content coming soon...</p>
      </div>
    </div>
  );
}
