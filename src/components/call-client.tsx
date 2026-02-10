
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import AgoraRTC, {
  AgoraRTCProvider,
  useLocalMicrophoneTrack,
  useLocalCameraTrack,
  useRemoteUsers,
  RemoteUser,
  LocalVideoTrack,
  useRTCClient,
} from 'agora-rtc-react';
import { Mic, MicOff, Video, VideoOff, PhoneOff, Users, ScreenShare, Loader2, Maximize, Minimize } from 'lucide-react';
import { type CallSession, type User } from '@/lib/data';
import { Button } from './ui/button';
import { UserAvatar } from './user-avatar';
import { cn } from '@/lib/utils';
import { updateCallSessionStatus } from '@/services/chatService';

interface CallClientProps {
  session: CallSession;
  currentUser: User;
  otherUser: User;
}

export function CallClient({ session, currentUser, otherUser }: CallClientProps) {
  const router = useRouter();
  const agoraClient = useRTCClient(AgoraRTC.createClient({ codec: 'vp8', mode: 'rtc' }));

  const [micOn, setMicOn] = React.useState(true);
  const [cameraOn, setCameraOn] = React.useState(session.type === 'video');
  const [inCall, setInCall] = React.useState(false);
  const [token, setToken] = React.useState<string | null>(session.token);
  const [mainViewUser, setMainViewUser] = React.useState<User | null>(otherUser);
  
  const { localMicrophoneTrack } = useLocalMicrophoneTrack(micOn);
  const { localCameraTrack } = useLocalCameraTrack(cameraOn);
  const remoteUsers = useRemoteUsers();

  const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID || '';
  
  // Fetch token if not already present in the session (e.g., for the receiver)
  React.useEffect(() => {
    if (!token) {
      const fetchToken = async () => {
        try {
          const response = await fetch(`/api/agora?channelName=${session.channelName}`);
          const data = await response.json();
          if (data.token) {
            setToken(data.token);
          } else {
            throw new Error('Failed to fetch token');
          }
        } catch (error) {
          console.error(error);
          router.replace(`/messages?conversationId=${session.channelName}`);
        }
      };
      fetchToken();
    }
  }, [token, session.channelName, router]);
  
  // Join channel when token is available
  React.useEffect(() => {
    if (token && appId) {
      agoraClient.join(appId, session.channelName, token, currentUser.id)
        .then(() => setInCall(true))
        .catch(console.error);

      return () => {
        agoraClient.leave();
      };
    }
  }, [agoraClient, appId, session.channelName, token, currentUser.id]);

  const handleEndCall = async () => {
    setInCall(false);
    await updateCallSessionStatus(session.id, 'ended');
    router.replace(`/messages?conversationId=${session.channelName}`);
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
    <AgoraRTCProvider client={agoraClient}>
      <div className="h-screen w-screen bg-black text-white flex flex-col relative">
        {/* Main Video View */}
        <div className="flex-1 relative bg-gray-900 flex items-center justify-center">
            {remoteUsers.length > 0 ? (
                <RemoteUser user={remoteUsers[0]} className="w-full h-full object-contain" />
            ) : (
                <div className="text-center">
                    <UserAvatar user={otherUser} className="w-32 h-32" />
                    <p className="mt-4 font-semibold text-xl">Waiting for {otherUser.name}...</p>
                </div>
            )}
        </div>

        {/* Local Video Thumbnail */}
        <div className="absolute top-4 right-4 w-32 h-48 sm:w-48 sm:h-64 bg-gray-800 rounded-lg overflow-hidden border-2 border-gray-600">
          {cameraOn ? (
            <LocalVideoTrack track={localCameraTrack} play={true} className="w-full h-full object-cover" />
          ) : (
             <div className="w-full h-full flex flex-col items-center justify-center">
                <UserAvatar user={currentUser} className="w-16 h-16"/>
                <p className="mt-2 text-sm">Camera Off</p>
             </div>
          )}
        </div>

        {/* Controls */}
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
    </AgoraRTCProvider>
  );
}
