
'use client';

import { useEffect } from 'react';
import { cn } from '@/lib/utils';

declare global {
    interface Window {
        adsbygoogle: any;
    }
}

export function AdBanner({ className }: { className?: string }) {
    useEffect(() => {
        try {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch (err) {
            console.error(err);
        }
    }, []);

  return (
    <div className={cn("flex items-center justify-center rounded-lg bg-secondary text-secondary-foreground overflow-hidden", className)}>
        <ins 
            className="adsbygoogle"
            style={{ display: 'block' }}
            data-ad-client="ca-pub-XXXXXXXXXXXXXXXX" // TODO: Replace with your publisher ID
            data-ad-slot="1234567890"                 // TODO: Replace with your ad slot ID
            data-ad-format="auto"
            data-full-width-responsive="true"
        ></ins>
    </div>
  );
}
