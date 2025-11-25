'use client';

import { Check } from 'lucide-react';

export function VerifiedBadge() {
  return (
    <span className="inline-block h-4 w-4 ml-1 rounded-full bg-purple-500 flex-shrink-0">
      <Check className="h-4 w-4 text-white p-0.5" />
    </span>
  );
}
