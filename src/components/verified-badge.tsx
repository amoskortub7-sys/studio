'use client';

import { Check } from 'lucide-react';
import type { User } from '@/lib/data';
import { isUserVerified } from '@/lib/data';

export function VerifiedBadge({ user }: { user: User }) {
  if (!isUserVerified(user)) {
    return null;
  }
  
  return (
    <span className="inline-block h-4 w-4 ml-1 rounded-full bg-purple-500 flex-shrink-0">
      <Check className="h-4 w-4 text-white p-0.5" />
    </span>
  );
}
