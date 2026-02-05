
// This page is now obsolete as the project has been migrated to Appwrite.
// Appwrite's verification and recovery flows use direct redirects or are handled
// within the app, making this generic action handler unnecessary.

'use client';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { Loader2 } from 'lucide-react';

export default function DeprecatedVerifyActionPage() {
    const router = useRouter();
    React.useEffect(() => {
        router.replace('/login');
    }, [router]);

    return (
         <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background p-4 text-center">
            <Loader2 className="h-16 w-16 animate-spin text-primary" />
            <h1 className="text-2xl font-bold mt-4">Redirecting...</h1>
        </div>
    );
}
