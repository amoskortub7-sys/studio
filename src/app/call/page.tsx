
'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const CallPageClient = dynamic(
  () => import('@/components/call-client'),
  {
    ssr: false,
    loading: () => (
      <div className="h-screen w-full flex items-center justify-center bg-gray-900">
        <Loader2 className="w-12 h-12 animate-spin text-white" />
      </div>
    ),
  }
);

export default function CallPage() {
  return <CallPageClient />;
}
