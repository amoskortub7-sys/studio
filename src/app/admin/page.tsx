// This page has been removed as it relied on backend services.
'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

export default function AdminDashboardPage() {
    const router = useRouter();
    React.useEffect(() => {
        router.replace('/');
    }, [router]);
    return null;
}
