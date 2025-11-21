import { PageHeader } from '@/components/music/page-header';

export default function DiscoverPage() {
  return (
    <div className="container mx-auto max-w-5xl py-4 sm:py-6">
      <PageHeader
        title="Discover"
        description="Find new music, trending charts, and curated playlists."
      />
      <div className="flex h-96 items-center justify-center rounded-lg border-2 border-dashed">
        <p className="text-muted-foreground">Discover content coming soon...</p>
      </div>
    </div>
  );
}
