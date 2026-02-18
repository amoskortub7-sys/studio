
'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { databases, DATABASE_ID, CALLS_COLLECTION_ID } from '@/lib/appwrite';
import type { CallSession, User } from '@/lib/data';
import { CallClient } from '@/components/call-client';
import { AppContext } from '@/context/app-context';

export default function CallPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const sessionId = searchParams.get('sessionId');
    const appContext = React.useContext(AppContext);

    const [session, setSession] = React.useState<CallSession | null>(null);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        if (!sessionId) {
            router.replace('/');
            return;
        }

        const fetchSession = async () => {
            setLoading(true);
            try {
                const callDoc = await databases.getDocument(DATABASE_ID, CALLS_COLLECTION_ID, sessionId);
                if (callDoc) {
                    const data = callDoc;
                    setSession({ 
                        id: callDoc.$id, 
                        ...data,
                        createdAt: new Date(data.createdAt),
                    } as CallSession);
                } else {
                    console.error("Call session not found");
                    router.replace('/');
                }
            } catch (error) {
                console.error("Failed to fetch call session:", error);
                router.replace('/');
            } finally {
                setLoading(false);
            }
        };
        fetchSession();
    }, [sessionId, router]);
    
    if (loading || !session || !appContext?.currentUser) {
        return (
            <div className="h-screen w-screen bg-black flex items-center justify-center text-white">
                <Loader2 className="h-12 w-12 animate-spin" />
            </div>
        );
    }
    
    const otherUser = session.caller.id === appContext.currentUser.id ? session.receiver : session.caller;

    // The CallClient is currently non-functional as Agora was removed.
    // This page will likely be blank or show an error.
    return <CallClient session={session} currentUser={appContext.currentUser} otherUser={otherUser as User} />;
}
