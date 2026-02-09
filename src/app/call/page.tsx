// This page has been removed as the backend calling service is no longer used.
'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

export default function CallPage() {
    const router = useRouter();
    React.useEffect(() => {
        router.replace('/');
    }, [router]);
    return null;
}
