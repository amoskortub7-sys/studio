
'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PhoneOff, Mic, MicOff, Video, VideoOff, Volume2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/user-avatar';
import { formatTime } from '@/lib/utils';
import type { User } from '@/lib/data';
import { getUser } from '@/services/userService';

export default function CallPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const userId = searchParams.get('userId');
  const callType = searchParams.get('callType');
  const conversationId = searchParams.get('conversationId');

  const [otherUser, setOtherUser] = React.useState<User | null>(null);
  const [callStatus, setCallStatus] = React.useState('Connecting...');
  const [callDuration, setCallDuration] = React.useState(0);
  
  const [isMuted, setIsMuted] = React.useState(false);
  const [isCameraOff, setIsCameraOff] = React.useState(callType === 'audio');

  React.useEffect(() => {
    if (userId) {
      getUser(userId).then(setOtherUser);
    }
  }, [userId]);

  React.useEffect(() => {
    // Simulate call connection
    const connectTimer = setTimeout(() => {
      setCallStatus('Connected');
    }, 2500);

    return () => clearTimeout(connectTimer);
  }, []);

  React.useEffect(() => {
    let durationInterval: NodeJS.Timeout;
    if (callStatus === 'Connected') {
      durationInterval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(durationInterval);
  }, [callStatus]);
  
  const endCall = () => {
    setCallStatus('Ending...');
    setTimeout(() => {
        router.replace(`/messages?conversationId=${conversationId}&callEnded=true&callDuration=${callDuration}&callType=${callType}`);
    }, 500);
  }
  
  // Simulate ending the call after a short period for demonstration
  React.useEffect(() => {
    if (callDuration > 15) {
        endCall();
    }
  }, [callDuration]);

  if (!otherUser) {
    return <div className="flex h-screen items-center justify-center bg-background"><Loader2 className="h-10 w-10 animate-spin" /></div>;
  }

  return (
    <div className="flex h-screen w-full flex-col items-center justify-between bg-background p-8">
        <div className="text-center mt-16">
            <UserAvatar user={otherUser} className="h-32 w-32 mx-auto mb-4" />
            <h1 className="text-4xl font-bold">{otherUser.name}</h1>
            <p className="text-xl text-muted-foreground mt-2">
                {callStatus === 'Connected' ? formatTime(callDuration) : callStatus}
            </p>
        </div>
        
        <div className="flex items-center gap-6">
            <Button variant="secondary" size="icon" className="w-16 h-16 rounded-full" onClick={() => setIsMuted(!isMuted)}>
                {isMuted ? <MicOff /> : <Mic />}
            </Button>
            {callType === 'video' && (
                <Button variant="secondary" size="icon" className="w-16 h-16 rounded-full" onClick={() => setIsCameraOff(!isCameraOff)}>
                    {isCameraOff ? <VideoOff /> : <Video />}
                </Button>
            )}
             <Button variant="secondary" size="icon" className="w-16 h-16 rounded-full">
                <Volume2 />
            </Button>
        </div>

        <Button variant="destructive" size="icon" className="w-20 h-20 rounded-full" onClick={endCall}>
            <PhoneOff className="w-8 h-8" />
        </Button>
    </div>
  );
}
