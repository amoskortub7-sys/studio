
import { PageHeader } from '@/components/music/page-header';

export default function LibraryPage() {
  return (
    <div className="container mx-auto max-w-5xl py-4 sm:py-6">
      <PageHeader
        title="My Library"
        description="Your playlists, liked songs, followed artists, and downloads."
      />
      <div className="flex h-96 items-center justify-center rounded-lg border-2 border-dashed">
        <p className="text-muted-foreground">Library content coming soon...</p>
      </div>
    </div>
  );
}
