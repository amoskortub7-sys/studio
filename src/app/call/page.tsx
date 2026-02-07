
'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AgoraRTC, {
  IAgoraRTCClient, IAgoraRTCRemoteUser, ICameraVideoTrack, IMicrophoneAudioTrack
} from 'agora-rtc-sdk-ng';
import { PhoneOff, Mic, MicOff, Video, VideoOff, Volume2, Loader2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/user-avatar';
import { AppContext } from '@/context/app-context';
import { generateToken } from '@/app/actions/agora';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { getUser as fetchUserFromDb } from '@/services/userService';
import type { User as UserType } from '@/lib/data';

const agoraClient: IAgoraRTCClient = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

export default function CallPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);

  const channelName = searchParams.get('conversationId');
  const remoteUserIdStr = searchParams.get('userId');
  const callType = searchParams.get('callType');

  const [remoteUser, setRemoteUser] = React.useState<IAgoraRTCRemoteUser | null>(null);
  const [remoteUserInfo, setRemoteUserInfo] = React.useState<UserType | null>(null);

  const [localVideoTrack, setLocalVideoTrack] = React.useState<ICameraVideoTrack | null>(null);
  const [localAudioTrack, setLocalAudioTrack] = React.useState<IMicrophoneAudioTrack | null>(null);
  
  const [isJoined, setIsJoined] = React.useState(false);
  const [isMuted, setIsMuted] = React.useState(false);
  const [isCameraOff, setIsCameraOff] = React.useState(callType === 'audio');
  const [isLoading, setIsLoading] = React.useState(true);

  const localPlayerRef = React.useRef<HTMLDivElement>(null);
  const remotePlayerRef = React.useRef<HTMLDivElement>(null);

  // Convert string user ID to a safe integer for Agora UID
  const stringToInteger = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32bit integer
    }
    return Math.abs(hash);
  };
  
  const uid = React.useMemo(() => {
    return appContext?.currentUser ? stringToInteger(appContext.currentUser.id) : 0;
  }, [appContext?.currentUser]);

  // Fetch remote user's profile info
  React.useEffect(() => {
    if (remoteUserIdStr) {
      fetchUserFromDb(remoteUserIdStr).then(setRemoteUserInfo);
    }
  }, [remoteUserIdStr]);


  const joinChannel = React.useCallback(async () => {
    if (!channelName || !uid) return;

    try {
        setIsLoading(true);
        const token = await generateToken(channelName, uid);
        const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID || '';
        
        if (!appId) {
            throw new Error("Agora App ID is not configured in environment variables (NEXT_PUBLIC_AGORA_APP_ID).");
        }

        await agoraClient.join(appId, channelName, token, uid);
        
        // Create and publish local tracks
        const [audioTrack, videoTrack] = await Promise.all([
            AgoraRTC.createMicrophoneAudioTrack(),
            callType === 'video' ? AgoraRTC.createCameraVideoTrack() : Promise.resolve(null)
        ]);

        setLocalAudioTrack(audioTrack);
        if (videoTrack) {
            setLocalVideoTrack(videoTrack);
            if (localPlayerRef.current) {
               videoTrack.play(localPlayerRef.current);
            }
            await agoraClient.publish([audioTrack, videoTrack]);
        } else {
            await agoraClient.publish(audioTrack);
        }
        
        setIsJoined(true);

    } catch (error: any) {
        console.error('Failed to join channel:', error);
        toast({
            variant: 'destructive',
            title: 'Call Failed',
            description: error.message || 'Could not connect to the call. Please check your connection and permissions.'
        });
        router.back();
    } finally {
        setIsLoading(false);
    }
  }, [channelName, uid, callType, router, toast]);


  React.useEffect(() => {
    if (!channelName || !uid) return;

    const handleUserPublished = async (user: IAgoraRTCRemoteUser, mediaType: 'audio' | 'video') => {
        await agoraClient.subscribe(user, mediaType);
        if (mediaType === 'video' && remotePlayerRef.current) {
            setRemoteUser(user);
            user.videoTrack?.play(remotePlayerRef.current);
        }
        if (mediaType === 'audio') {
            user.audioTrack?.play();
        }
    };
    
    const handleUserUnpublished = () => {
        setRemoteUser(null);
    };

    agoraClient.on('user-published', handleUserPublished);
    agoraClient.on('user-unpublished', handleUserUnpublished);
    
    joinChannel();

    return () => {
        agoraClient.off('user-published', handleUserPublished);
        agoraClient.off('user-unpublished', handleUserUnpublished);
        localAudioTrack?.close();
        localVideoTrack?.close();
        agoraClient.leave();
    };
  }, [channelName, uid, joinChannel, localAudioTrack, localVideoTrack]);

  const endCall = async () => {
    await agoraClient.leave();
    localAudioTrack?.close();
    localVideoTrack?.close();
    router.replace(`/messages?conversationId=${channelName}&callEnded=true&callDuration=15&callType=${callType}`);
  };
  
  const toggleMute = async () => {
    if (localAudioTrack) {
        await localAudioTrack.setMuted(!isMuted);
        setIsMuted(!isMuted);
    }
  };
  
  const toggleCamera = async () => {
      if(localVideoTrack) {
          await localVideoTrack.setEnabled(!isCameraOff);
          setIsCameraOff(!isCameraOff);
      }
  };

  return (
    <div className="flex h-screen w-full flex-col bg-gray-900 text-white overflow-hidden">
        {/* Remote video */}
        <div ref={remotePlayerRef} className="absolute inset-0 w-full h-full">
          {(!remoteUser?.hasVideo && remoteUserInfo) && (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gray-800">
                <UserAvatar user={remoteUserInfo} className="w-40 h-40" />
                <h2 className="mt-4 text-3xl font-bold">{remoteUserInfo.name}</h2>
                <p className="text-xl text-gray-400 mt-2">
                    {isLoading ? "Connecting..." : isJoined ? "Connected" : "Waiting..."}
                </p>
            </div>
          )}
        </div>

        {/* Local video */}
        <div 
          ref={localPlayerRef} 
          className={cn(
              "absolute top-4 right-4 w-32 h-48 sm:w-40 sm:h-64 rounded-lg overflow-hidden border-2 border-white/50 shadow-lg z-10 bg-black",
              callType === 'audio' || isCameraOff ? "hidden" : "block"
          )}
        />
        
        {/* Loading/Status overlay */}
        {isLoading && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/50">
                <Loader2 className="w-12 h-12 animate-spin" />
                <p className="mt-4 text-lg">Joining call...</p>
            </div>
        )}

        {/* Controls */}
        <div className="absolute bottom-0 left-0 right-0 z-20 p-8 flex flex-col items-center justify-end h-full bg-gradient-to-t from-black/70 to-transparent">
            <div className="flex items-center gap-6 mb-8">
                <Button variant="secondary" size="icon" className="w-16 h-16 rounded-full bg-white/10 text-white hover:bg-white/20" onClick={toggleMute}>
                    {isMuted ? <MicOff /> : <Mic />}
                </Button>
                {callType === 'video' && (
                    <Button variant="secondary" size="icon" className="w-16 h-16 rounded-full bg-white/10 text-white hover:bg-white/20" onClick={toggleCamera}>
                        {isCameraOff ? <VideoOff /> : <Video />}
                    </Button>
                )}
                 <Button variant="secondary" size="icon" className="w-16 h-16 rounded-full bg-white/10 text-white hover:bg-white/20">
                    <Volume2 />
                </Button>
            </div>
            <Button variant="destructive" size="icon" className="w-20 h-20 rounded-full" onClick={endCall}>
                <PhoneOff className="w-8 h-8" />
            </Button>
        </div>
    </div>
  );
}
