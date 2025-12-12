
'use client';

// This component is not used when authentication is disabled.
// It is kept for when auth is re-enabled.

import * as React from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  
  React.useEffect(() => {
    router.push('/');
  }, [router]);

  return null;
}
