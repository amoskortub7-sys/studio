import { MusicPlayerProvider } from '@/components/music/music-player-provider';
import { MusicShell } from '@/components/music-shell';

export default function MusicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MusicPlayerProvider>
      <MusicShell>{children}</MusicShell>
    </MusicPlayerProvider>
  );
}
