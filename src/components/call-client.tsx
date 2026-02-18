
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Loader2 } from 'lucide-react';
import { type CallSession, type User } from '@/lib/data';
import { Button } from './ui/button';
import { UserAvatar } from '@/components/user-avatar';
import { cn } from '@/lib/utils';
import { updateCallSessionStatus } from '@/services/chatService';
import { Alert, AlertTitle, AlertDescription } from './ui/alert';

interface CallClientProps {
  session: CallSession;
  currentUser: User;
  otherUser: User;
}

export function CallClient({ session, currentUser, otherUser }: CallClientProps) {
  const router = useRouter();

  const [micOn, setMicOn] = React.useState(true);
  const [cameraOn, setCameraOn] = React.useState(session.type === 'video');
  const [callStartTime] = React.useState(Date.now());
  
  const handleEndCall = async () => {
    const duration = Date.now() - callStartTime;
    await updateCallSessionStatus(session.id, 'ended');
    router.replace(`/messages?conversationId=${session.channelName}&callEnded=true&callDuration=${duration}&callType=${session.type}`);
  };

  return (
    <div className="h-screen w-screen bg-black text-white flex flex-col relative">
      <div className="flex-1 relative bg-gray-900 flex items-center justify-center">
        <div className="text-center">
            <UserAvatar user={otherUser} className="w-32 h-32" />
            <p className="mt-4 font-semibold text-xl">On call with {otherUser.name}</p>
        </div>
         <Alert className="absolute top-4 left-4 max-w-sm" variant="destructive">
            <AlertTitle>Calling Feature Disabled</AlertTitle>
            <AlertDescription>
                The real-time calling functionality (Agora) has been removed during the backend migration. This is a placeholder UI.
            </AlertDescription>
        </Alert>
      </div>

      <div className="absolute top-4 right-4 w-32 h-48 sm:w-48 sm:h-64 bg-gray-800 rounded-lg overflow-hidden border-2 border-gray-600">
         <div className="w-full h-full flex flex-col items-center justify-center">
            <UserAvatar user={currentUser} className="w-16 h-16"/>
            <p className="mt-2 text-sm">Your Camera Off</p>
         </div>
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 p-4 z-10 flex justify-center">
        <div className="flex items-center gap-4 bg-gray-800/70 backdrop-blur-sm p-3 rounded-full">
          <Button
            variant="ghost"
            size="icon"
            className={cn("w-14 h-14 rounded-full", micOn ? 'bg-white/20 hover:bg-white/30' : 'bg-red-500 hover:bg-red-600')}
            onClick={() => setMicOn(!micOn)}
          >
            {micOn ? <Mic /> : <MicOff />}
          </Button>
           <Button
            variant="ghost"
            size="icon"
            className={cn("w-14 h-14 rounded-full", cameraOn ? 'bg-white/20 hover:bg-white/30' : 'bg-red-500 hover:bg-red-600')}
            onClick={() => setCameraOn(!cameraOn)}
            disabled={session.type === 'audio'}
          >
            {cameraOn ? <Video /> : <VideoOff />}
          </Button>
          <Button
            variant="destructive"
            size="icon"
            className="w-16 h-14 rounded-full"
            onClick={handleEndCall}
          >
            <PhoneOff />
          </Button>
        </div>
      </div>
    </div>
  );
}
