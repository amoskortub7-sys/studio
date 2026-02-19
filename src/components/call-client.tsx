
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Loader2 } from 'lucide-react';
import { type CallSession, type User } from '@/lib/data';
import { Button } from './ui/button';
import { UserAvatar } from '@/components/user-avatar';
import { cn } from '@/lib/utils';
import { updateCallSessionStatus } from '@/services/chatService';
import AgoraRTC, { createClient, IAgoraRTCRemoteUser, ICameraVideoTrack, IMicrophoneAudioTrack } from 'agora-rtc-sdk-ng';
import { useToast } from '@/hooks/use-toast';

interface CallClientProps {
  session: CallSession;
  currentUser: User;
  otherUser: User;
}

const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID!;
// It's safe to create the client instance here as it's only used on the client-side.
const client = createClient({ mode: 'rtc', codec: 'vp8' });

export function CallClient({ session, currentUser, otherUser }: CallClientProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [token, setToken] = React.useState<string | null>(null);
  const [localMicTrack, setLocalMicTrack] = React.useState<IMicrophoneAudioTrack | null>(null);
  const [localCameraTrack, setLocalCameraTrack] = React.useState<ICameraVideoTrack | null>(null);
  const [remoteUsers, setRemoteUsers] = React.useState<IAgoraRTCRemoteUser[]>([]);

  const [micOn, setMicOn] = React.useState(true);
  const [cameraOn, setCameraOn] = React.useState(session.type === 'video');
  const [callStartTime] = React.useState(Date.now());
  
  React.useEffect(() => {
    const fetchToken = async () => {
      try {
        const response = await fetch('/api/agora', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ channelName: session.channelName, uid: currentUser.id }),
        });
        if (!response.ok) throw new Error('Failed to fetch token');
        const { token } = await response.json();
        setToken(token);
      } catch (error) {
        toast({ variant: 'destructive', title: 'Could not connect to call', description: 'Failed to get an authentication token.' });
        router.back();
      }
    };
    fetchToken();
  }, [session.channelName, currentUser.id, router, toast]);

  React.useEffect(() => {
    if (!token) return;

    const joinChannel = async () => {
      try {
        await client.join(appId, session.channelName, token, currentUser.id);

        const micTrack = await AgoraRTC.createMicrophoneAudioTrack();
        setLocalMicTrack(micTrack);

        let tracksToPublish: (IMicrophoneAudioTrack | ICameraVideoTrack)[] = [micTrack];

        if (session.type === 'video') {
          const camTrack = await AgoraRTC.createCameraVideoTrack();
          setLocalCameraTrack(camTrack);
          tracksToPublish.push(camTrack);
        }

        await client.publish(tracksToPublish);
        await updateCallSessionStatus(session.id, 'answered');

      } catch (error) {
        console.error("Failed to join Agora channel:", error);
        toast({ variant: 'destructive', title: 'Call Failed', description: 'Could not establish a connection.' });
      }
    };
    
    joinChannel();

    const handleUserPublished = async (user: IAgoraRTCRemoteUser, mediaType: 'audio' | 'video') => {
        await client.subscribe(user, mediaType);
        if (mediaType === "video") {
            const remoteVideoTrack = user.videoTrack;
            if (remoteVideoTrack) {
                const playerContainer = document.getElementById(`remote-user-${user.uid}`);
                if (playerContainer) {
                    remoteVideoTrack.play(playerContainer);
                }
            }
        }
        if (mediaType === "audio") {
            user.audioTrack?.play();
        }
        setRemoteUsers(Array.from(client.remoteUsers));
    };

    const handleUserUnpublished = (user: IAgoraRTCRemoteUser) => {
        setRemoteUsers(Array.from(client.remoteUsers));
    };

    const handleUserLeft = (user: IAgoraRTCRemoteUser) => {
        setRemoteUsers(Array.from(client.remoteUsers));
        toast({ title: `${otherUser.name} left the call.` });
        handleEndCall();
    };

    client.on("user-published", handleUserPublished);
    client.on("user-unpublished", handleUserUnpublished);
    client.on("user-left", handleUserLeft);

    return () => {
      localMicTrack?.close();
      localCameraTrack?.close();
      client.leave();
      client.off("user-published", handleUserPublished);
      client.off("user-unpublished", handleUserUnpublished);
      client.off("user-left", handleUserLeft);
    };
  }, [token, session.id, session.channelName, currentUser.id, session.type, toast, otherUser.name]);

  const handleToggleMic = async () => {
    if (localMicTrack) {
        await localMicTrack.setEnabled(!micOn);
        setMicOn(!micOn);
    }
  }

  const handleToggleCamera = async () => {
    if (localCameraTrack) {
        await localCameraTrack.setEnabled(!cameraOn);
        setCameraOn(!cameraOn);
    }
  }

  const handleEndCall = async () => {
    const duration = Date.now() - callStartTime;
    await updateCallSessionStatus(session.id, 'ended');
    router.replace(`/messages?conversationId=${session.channelName}&callEnded=true&callDuration=${duration}&callType=${session.type}`);
  };
  
  if (!token) {
    return (
        <div className="h-screen w-screen bg-black flex items-center justify-center text-white">
            <Loader2 className="h-12 w-12 animate-spin" />
            <p className="ml-4">Connecting...</p>
        </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-black text-white flex flex-col relative">
      <div className="flex-1 relative bg-gray-900 flex items-center justify-center">
        {remoteUsers.length > 0 && remoteUsers[0].videoTrack ? (
          <div id={`remote-user-${remoteUsers[0].uid}`} className="w-full h-full" />
        ) : (
          <div className="text-center">
            <UserAvatar user={otherUser} className="w-32 h-32" />
            <p className="mt-4 font-semibold text-xl">
                {remoteUsers.length > 0 ? `On call with ${otherUser.name}` : `Connecting to ${otherUser.name}...`}
            </p>
          </div>
        )}
      </div>

      <div className="absolute top-4 right-4 w-32 h-48 sm:w-48 sm:h-64 bg-gray-800 rounded-lg overflow-hidden border-2 border-gray-600">
         {cameraOn && localCameraTrack ? (
            <div id="local-video" className="w-full h-full" ref={(node) => { if (node && localCameraTrack?.isPublished) localCameraTrack.play(node); }} />
         ) : (
            <div className="w-full h-full flex flex-col items-center justify-center">
                <UserAvatar user={currentUser} className="w-16 h-16"/>
                <p className="mt-2 text-sm">Your Camera Off</p>
            </div>
         )}
      </div>
      
      <div className="absolute bottom-0 left-0 right-0 p-4 z-10 flex justify-center">
        <div className="flex items-center gap-4 bg-gray-800/70 backdrop-blur-sm p-3 rounded-full">
          <Button
            variant="ghost"
            size="icon"
            className={cn("w-14 h-14 rounded-full", micOn ? 'bg-white/20 hover:bg-white/30' : 'bg-red-500 hover:bg-red-600')}
            onClick={handleToggleMic}
          >
            {micOn ? <Mic /> : <MicOff />}
          </Button>
           <Button
            variant="ghost"
            size="icon"
            className={cn("w-14 h-14 rounded-full", cameraOn ? 'bg-white/20 hover:bg-white/30' : 'bg-red-500 hover:bg-red-600')}
            onClick={handleToggleCamera}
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
