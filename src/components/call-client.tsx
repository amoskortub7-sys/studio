
'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import AgoraRTC, {
  IAgoraRTCClient, IAgoraRTCRemoteUser, ICameraVideoTrack, IMicrophoneAudioTrack
} from 'agora-rtc-sdk-ng';
import { Phone, PhoneOff, Mic, MicOff, Video, VideoOff, Volume2, Loader2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/user-avatar';
import { AppContext } from '@/context/app-context';
import { generateToken } from '@/app/actions/agora';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { getUser as fetchUserFromDb } from '@/services/userService';
import type { User as UserType, CallSession } from '@/lib/data';
import { onSnapshot, doc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { updateCallStatus } from '@/services/chatService';

const agoraClient: IAgoraRTCClient = AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' });

export default function CallPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const appContext = React.useContext(AppContext);

  const callSessionId = searchParams.get('callSessionId');
  
  const [callSession, setCallSession] = React.useState<CallSession | null>(null);
  const [remoteUser, setRemoteUser] = React.useState<IAgoraRTCRemoteUser | null>(null);
  
  const [localVideoTrack, setLocalVideoTrack] = React.useState<ICameraVideoTrack | null>(null);
  const [localAudioTrack, setLocalAudioTrack] = React.useState<IMicrophoneAudioTrack | null>(null);
  
  const [isMuted, setIsMuted] = React.useState(false);
  const [isCameraOff, setIsCameraOff] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(true);

  const localPlayerRef = React.useRef<HTMLDivElement>(null);
  const remotePlayerRef = React.useRef<HTMLDivElement>(null);

  const uid = React.useMemo(() => {
    return appContext?.currentUser ? stringToInteger(appContext.currentUser.id) : 0;
  }, [appContext?.currentUser]);
  
  // Fetch and listen to call session
  React.useEffect(() => {
    if (!db || !callSessionId) {
        router.back();
        return;
    }
    const callDocRef = doc(db, 'calls', callSessionId);
    const unsubscribe = onSnapshot(callDocRef, (doc) => {
        if (doc.exists()) {
            const sessionData = { id: doc.id, ...doc.data() } as CallSession;
            setCallSession(sessionData);
            
            if(sessionData.status === 'answered' || (sessionData.caller.id === appContext?.currentUser?.id && sessionData.status === 'ringing')) {
              // Proceed to join
            } else if (sessionData.status === 'declined' || sessionData.status === 'missed' || sessionData.status === 'ended') {
                toast({ title: "Call Ended" });
                router.replace(`/messages?conversationId=${sessionData.channelName}`);
            }
        } else {
            toast({ variant: "destructive", title: "Call not found" });
            router.back();
        }
    });
    return () => unsubscribe();
  }, [callSessionId, router, toast, appContext?.currentUser?.id]);

  const joinChannel = React.useCallback(async () => {
    if (!callSession || !uid) return;

    try {
        setIsLoading(true);
        const token = await generateToken(callSession.channelName, uid);
        const appId = process.env.NEXT_PUBLIC_AGORA_APP_ID || '';
        
        await agoraClient.join(appId, callSession.channelName, token, uid);
        
        const [audioTrack, videoTrack] = await Promise.all([
            AgoraRTC.createMicrophoneAudioTrack(),
            callSession.type === 'video' ? AgoraRTC.createCameraVideoTrack() : Promise.resolve(null)
        ]);

        setLocalAudioTrack(audioTrack);
        if (videoTrack) {
            setLocalVideoTrack(videoTrack);
            setIsCameraOff(false);
            if (localPlayerRef.current) videoTrack.play(localPlayerRef.current);
            await agoraClient.publish([audioTrack, videoTrack]);
        } else {
            setIsCameraOff(true);
            await agoraClient.publish(audioTrack);
        }
    } catch (error: any) {
        console.error('Failed to join channel:', error);
        toast({ variant: 'destructive', title: 'Call Failed', description: 'Could not connect to the call.'});
        endCall();
    } finally {
        setIsLoading(false);
    }
  }, [callSession, uid, toast]);

  // Handle joining channel once status is 'answered'
  React.useEffect(() => {
    if (callSession?.status === 'answered') {
      joinChannel();
    }
  }, [callSession?.status, joinChannel]);

  // Agora listeners
  React.useEffect(() => {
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
    const handleUserUnpublished = () => setRemoteUser(null);
    agoraClient.on('user-published', handleUserPublished);
    agoraClient.on('user-unpublished', handleUserUnpublished);
    return () => {
        agoraClient.off('user-published', handleUserPublished);
        agoraClient.off('user-unpublished', handleUserUnpublished);
    };
  }, []);

  const endCall = async () => {
    if(callSession) await updateCallStatus(callSession.id, 'ended');
    localAudioTrack?.close();
    localVideoTrack?.close();
    await agoraClient.leave();
    router.replace(`/messages?conversationId=${callSession?.channelName}`);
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

  const stringToInteger = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
        const char = str.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash);
  };
  
  if (!callSession || !appContext?.currentUser) return <div className="h-screen w-full flex items-center justify-center bg-gray-900"><Loader2 className="w-12 h-12 animate-spin text-white"/></div>;

  const isCaller = callSession.caller.id === appContext.currentUser.id;
  const otherUser = isCaller ? callSession.receiver : callSession.caller;
  
  if (isCaller && callSession.status === 'ringing') {
    return (
       <div className="flex h-screen w-full flex-col items-center justify-between bg-gray-800 text-white p-8">
            <div className="text-center mt-20">
              <UserAvatar user={otherUser as UserType} className="w-32 h-32 mx-auto border-4 border-white/50" />
              <h1 className="text-4xl font-bold mt-6">{otherUser.name}</h1>
              <p className="text-xl text-gray-300 mt-2">Ringing...</p>
            </div>
            <Button variant="destructive" size="icon" className="w-20 h-20 rounded-full" onClick={endCall}>
                <PhoneOff className="w-8 h-8" />
            </Button>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col bg-gray-900 text-white overflow-hidden">
        {/* Remote video */}
        <div ref={remotePlayerRef} className="absolute inset-0 w-full h-full">
          {(!remoteUser?.hasVideo && otherUser) && (
            <div className="w-full h-full flex flex-col items-center justify-center bg-gray-800">
                <UserAvatar user={otherUser as UserType} className="w-40 h-40" />
                <h2 className="mt-4 text-3xl font-bold">{otherUser.name}</h2>
                <p className="text-xl text-gray-400 mt-2">
                    {isLoading ? "Connecting..." : "Connected"}
                </p>
            </div>
          )}
        </div>

        {/* Local video */}
        <div 
          ref={localPlayerRef} 
          className={cn(
              "absolute top-4 right-4 w-32 h-48 sm:w-40 sm:h-64 rounded-lg overflow-hidden border-2 border-white/50 shadow-lg z-10 bg-black",
              callSession.type === 'audio' || isCameraOff ? "hidden" : "block"
          )}
        />
        
        {isLoading && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/50">
                <Loader2 className="w-12 h-12 animate-spin" />
                <p className="mt-4 text-lg">Joining call...</p>
            </div>
        )}

        <div className="absolute bottom-0 left-0 right-0 z-20 p-8 flex flex-col items-center justify-end h-full bg-gradient-to-t from-black/70 to-transparent">
            <div className="flex items-center gap-6 mb-8">
                <Button variant="secondary" size="icon" className="w-16 h-16 rounded-full bg-white/10 text-white hover:bg-white/20" onClick={toggleMute}>
                    {isMuted ? <MicOff /> : <Mic />}
                </Button>
                {callSession.type === 'video' && (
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
