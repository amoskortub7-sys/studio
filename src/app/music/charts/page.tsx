
import { PageHeader } from '@/components/music/page-header';

export default function ChartsPage() {
  return (
    <div className="container mx-auto max-w-5xl py-4 sm:py-6">
      <PageHeader
        title="Charts"
        description="Top songs, albums, and artists."
      />
      <div className="flex h-96 items-center justify-center rounded-lg border-2 border-dashed">
        <p className="text-muted-foreground">Charts content coming soon...</p>
      </div>
    </div>
  );
}
