'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/user-avatar';
import { mockUsers } from '@/lib/data';
import { cn } from '@/lib/utils';

export default function CallPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callType = searchParams.get('type') || 'video';
  const [status, setStatus] = React.useState<'connecting' | 'connected'>('connecting');
  const [isMuted, setIsMuted] = React.useState(false);
  const [isCameraOff, setIsCameraOff] = React.useState(callType === 'audio');

  React.useEffect(() => {
    const timer = setTimeout(() => setStatus('connected'), 2500);
    return () => clearTimeout(timer);
  }, []);

  const handleEndCall = () => {
    router.push('/messages');
  };

  if (status === 'connecting') {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-lg text-muted-foreground">Connecting...</p>
      </div>
    );
  }

  return (
    <div className="relative flex h-screen w-full items-center justify-center bg-gray-900 text-white">
      {/* Remote video feed */}
      <div className="absolute inset-0 flex items-center justify-center">
        <UserAvatar user={mockUsers[1]} className="h-48 w-48" />
        {isCameraOff && <p className="absolute mt-64 text-muted-foreground">{mockUsers[1].name}'s camera is off</p>}
      </div>

      {/* Local video feed */}
      <div className="absolute bottom-24 right-6 h-48 w-36 overflow-hidden rounded-lg border-2 border-primary bg-black">
        {isCameraOff ? (
          <div className="flex h-full w-full items-center justify-center">
            <VideoOff className="h-8 w-8 text-muted-foreground" />
          </div>
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <UserAvatar user={mockUsers[0]} className="h-24 w-24"/>
          </div>
        )}
      </div>

      {/* Call Controls */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-center p-6">
        <div className="flex items-center gap-4 rounded-full bg-black/50 p-3 backdrop-blur-sm">
          <Button
            variant="ghost"
            size="icon"
            className="h-14 w-14 rounded-full bg-white/10 hover:bg-white/20"
            onClick={() => setIsMuted(!isMuted)}
          >
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>

          {callType === 'video' && (
            <Button
              variant="ghost"
              size="icon"
              className="h-14 w-14 rounded-full bg-white/10 hover:bg-white/20"
              onClick={() => setIsCameraOff(!isCameraOff)}
            >
              {isCameraOff ? <VideoOff className="h-6 w-6" /> : <Video className="h-6 w-6" />}
            </Button>
          )}

          <Button
            size="icon"
            className="h-14 w-14 rounded-full bg-destructive hover:bg-destructive/80"
            onClick={handleEndCall}
          >
            <PhoneOff className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </div>
  );
}
