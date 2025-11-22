
'use client';

import { Info } from 'lucide-react';

export function AdBanner() {
  return (
    <div className="fixed bottom-16 left-0 right-0 z-20 flex h-14 items-center justify-center bg-secondary text-secondary-foreground md:left-64">
      <div className="flex items-center gap-2 text-sm">
        <Info className="h-4 w-4" />
        <p>This is a placeholder for a banner ad.</p>
      </div>
    </div>
  );
}

    