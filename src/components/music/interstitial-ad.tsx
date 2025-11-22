
'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { Button } from '../ui/button';

export function InterstitialAd({ onClose }: { onClose: () => void }) {
  const [countdown, setCountdown] = React.useState(5);

  React.useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black">
      <div className="absolute top-4 right-4">
        {countdown === 0 ? (
          <Button variant="ghost" size="icon" className="text-white" onClick={onClose}>
            <X className="h-6 w-6" />
          </Button>
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white font-bold">
            {countdown}
          </div>
        )}
      </div>

      <div className="text-center text-white">
        <p className="text-sm text-muted-foreground">Advertisement</p>
        <h2 className="text-3xl font-bold mt-2">Placeholder Full-Screen Ad</h2>
        <p className="mt-4">Your content will resume shortly.</p>
      </div>
    </div>
  );
}

    