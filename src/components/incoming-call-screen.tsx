
'use client';

import * as React from 'react';
import type { CallSession, User as UserType } from '@/lib/data';
import { UserAvatar } from '@/components/user-avatar';
import { Button } from '@/components/ui/button';
import { Phone, PhoneOff } from 'lucide-react';

export function IncomingCallScreen({ call, onAnswer, onDecline }: { call: CallSession, onAnswer: () => void, onDecline: () => void }) {
  const ringtoneRef = React.useRef<HTMLAudioElement>(null);

  React.useEffect(() => {
    // Attempt to play the ringtone, catching errors if autoplay is blocked.
    ringtoneRef.current?.play().catch(e => console.error("Ringtone play failed:", e));
    return () => {
      // Ensure audio is stopped and reset when the component unmounts.
      if (ringtoneRef.current) {
        ringtoneRef.current.pause();
        ringtoneRef.current.currentTime = 0;
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between bg-gray-800 text-white p-8">
      <audio ref={ringtoneRef} src="https://cdn.pixabay.com/audio/2022/10/14/audio_17cc48c8a8.mp3" loop />
      <div className="text-center mt-20">
        <UserAvatar user={call.caller as UserType} className="w-32 h-32 mx-auto border-4 border-white" />
        <h1 className="text-4xl font-bold mt-6">{call.caller.name}</h1>
        <p className="text-xl text-gray-300 mt-2">VIMore {call.type} call...</p>
      </div>
      <div className="flex items-center justify-center gap-12">
        <div className="text-center">
          <Button variant="destructive" size="icon" className="w-20 h-20 rounded-full" onClick={onDecline}>
            <PhoneOff className="w-8 h-8" />
          </Button>
          <p className="mt-2">Decline</p>
        </div>
        <div className="text-center">
          <Button size="icon" className="w-20 h-20 rounded-full bg-green-500 hover:bg-green-600" onClick={onAnswer}>
            <Phone className="w-8 h-8" />
          </Button>
          <p className="mt-2">Answer</p>
        </div>
      </div>
    </div>
  );
}
