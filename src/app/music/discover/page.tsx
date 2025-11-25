

import Image from 'next/image';
import { PageHeader } from '@/components/music/page-header';
import { AlbumCard } from '@/components/music/album-card';
import { PlaylistCard } from '@/components/music/playlist-card';
import { mockAlbums, mockMadeForYou, mockRecentlyPlayed, Album, Playlist } from '@/lib/data';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { AdBanner } from '@/components/music/ad-banner';

export default function DiscoverPage() {
  return (
    <div className="container mx-auto max-w-5xl py-4 sm:py-6">
      <PageHeader
        title="Discover"
        description="Find new music, trending charts, and curated playlists."
      />
      <div className="space-y-8">
        <ContentSection title="Recently Played">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {mockRecentlyPlayed.slice(0, 6).map((item) => {
              if ('artist' in item) { // Type guard for Album
                return <AlbumCard key={item.id} album={item as Album} className="w-full" width={250} height={250}/>;
              }
              return <PlaylistCard key={item.id} playlist={item as Playlist} className="w-full aspect-square" />;
            })}
          </div>
        </ContentSection>
        
        <AdBanner />

        <ContentSection title="Made for You">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {mockMadeForYou.map((playlist) => (
                    <PlaylistCard key={playlist.id} playlist={playlist} className="aspect-[4/3]"/>
                ))}
            </div>
        </ContentSection>

        <AdBanner />

        <ContentSection title="New Releases">
           <ScrollArea>
                <div className="flex space-x-4 pb-4">
                    {mockAlbums.map((album) => (
                        <AlbumCard key={album.id} album={album} className="w-[250px]" width={250} height={250} />
                    ))}
                </div>
                <ScrollBar orientation="horizontal" />
            </ScrollArea>
        </ContentSection>

      </div>
    </div>
  );
}


function ContentSection({ title, children }: { title: string, children: React.ReactNode }) {
    return (
        <section>
            <h2 className="text-2xl font-bold mb-4">{title}</h2>
            {children}
        </section>
    )
}
