// This component has been removed as the backend calling service is no longer used.
'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

export default function CallPageClient() {
    const router = useRouter();
    React.useEffect(() => {
        router.replace('/');
    }, [router]);
    return null;
}
