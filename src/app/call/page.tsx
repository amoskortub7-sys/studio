
'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { getDoc, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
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
            const callDoc = await getDoc(doc(db, 'calls', sessionId));
            if (callDoc.exists()) {
                const data = callDoc.data();
                setSession({ 
                    id: callDoc.id, 
                    ...data,
                    createdAt: data.createdAt.toDate(),
                } as CallSession);
            } else {
                console.error("Call session not found");
                router.replace('/');
            }
            setLoading(false);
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

    return <CallClient session={session} currentUser={appContext.currentUser} otherUser={otherUser as User} />;
}
