
'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Loader2, AlertTriangle, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/user-avatar';
import { mockUsers } from '@/lib/data';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';

export default function CallPage() {
  const router = useRouter();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const callType = searchParams.get('type') || 'video';

  const localVideoRef = React.useRef<HTMLVideoElement>(null);
  const remoteVideoRef = React.useRef<HTMLVideoElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);

  const [status, setStatus] = React.useState<'connecting' | 'connected' | 'denied'>('connecting');
  const [hasPermission, setHasPermission] = React.useState(true);
  const [isMuted, setIsMuted] = React.useState(false);
  const [isCameraOff, setIsCameraOff] = React.useState(callType === 'audio');
  
  const remoteUser = mockUsers[1];

  React.useEffect(() => {
    const getMedia = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: callType === 'video',
          audio: true,
        });
        streamRef.current = stream;
        setHasPermission(true);

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        // Simulate connection and show remote stream
        const connectionTimer = setTimeout(() => {
          setStatus('connected');
          if (remoteVideoRef.current) {
            // In a real app, this would be the remote stream
            // For simulation, we reuse the local stream for video calls
            // For audio calls, we don't show any remote video stream
            if (callType === 'video') {
                remoteVideoRef.current.srcObject = stream;
            }
          }
        }, 2500);

        return () => clearTimeout(connectionTimer);

      } catch (error) {
        console.error('Error accessing media devices.', error);
        setHasPermission(false);
        setStatus('denied');
        toast({
          variant: 'destructive',
          title: 'Permissions Denied',
          description: 'Camera and/or microphone access is required for calls.',
        });
      }
    };

    getMedia();

    return () => {
      // Cleanup: stop all tracks on component unmount
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast, callType]);

  const handleEndCall = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    router.push('/messages');
  };

  const toggleMute = () => {
    if (streamRef.current) {
      streamRef.current.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsMuted(prev => !prev);
    }
  };

  const toggleCamera = () => {
    if (callType !== 'video') return;
    if (streamRef.current) {
      streamRef.current.getVideoTracks().forEach(track => {
        track.enabled = !track.enabled;
      });
      setIsCameraOff(prev => !prev);
    }
  };


  if (status === 'connecting') {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background">
        <UserAvatar user={remoteUser} className="h-32 w-32 mb-4" />
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-lg text-muted-foreground">Connecting to {remoteUser.name}...</p>
      </div>
    );
  }
  
   if (status === 'denied') {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-background p-4">
        <Alert variant="destructive" className="max-w-md">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Permissions Required</AlertTitle>
            <AlertDescription>
                Camera and/or microphone access has been denied. Please enable them in your browser settings to use this feature.
            </AlertDescription>
        </Alert>
        <Button onClick={() => router.push('/messages')}>Back to Messages</Button>
      </div>
    );
  }

  const showRemoteVideo = callType === 'video' && status === 'connected';

  return (
    <div className="relative flex h-screen w-full items-center justify-center bg-gray-900 text-white">
      {/* Remote feed */}
      <div className="absolute inset-0">
        {showRemoteVideo ? (
             <video ref={remoteVideoRef} autoPlay playsInline className="h-full w-full object-cover" />
        ) : (
            <div className="h-full w-full bg-gray-800" />
        )}
         <div className="absolute inset-0 bg-black/30" />
         {(status === 'connected' && callType === 'audio') || (status === 'connected' && isCameraOff) ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                <UserAvatar user={remoteUser} className="h-48 w-48" />
                {callType === 'video' && isCameraOff ? (
                    <p className="text-muted-foreground">{remoteUser.name}'s camera is off</p>
                ) : callType === 'audio' ? (
                    <p className="text-xl font-semibold">Audio call with {remoteUser.name}</p>
                ): null}
            </div>
        ) : null}
      </div>

      {/* Local video feed */}
      {callType === 'video' && (
        <div className="absolute bottom-24 right-6 h-48 w-36 overflow-hidden rounded-lg border-2 border-primary bg-black group">
            <video ref={localVideoRef} autoPlay playsInline muted className={cn("h-full w-full object-cover scale-x-[-1]", isCameraOff && 'hidden')} />
            {isCameraOff && (
              <div className="flex h-full w-full items-center justify-center">
                <VideoOff className="h-8 w-8 text-muted-foreground" />
              </div>
            )}
            <div className="absolute bottom-1 left-1 text-xs bg-black/50 px-1 rounded">You</div>
        </div>
      )}


      {/* Call Controls */}
      <div className="absolute bottom-0 left-0 right-0 flex justify-center p-6">
        <div className="flex items-center gap-4 rounded-full bg-black/50 p-3 backdrop-blur-sm">
          <Button
            variant="ghost"
            size="icon"
            className={cn("h-14 w-14 rounded-full hover:bg-white/20", isMuted ? "bg-white/10" : "bg-primary/80")}
            onClick={toggleMute}
          >
            {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
          </Button>

          {callType === 'video' && (
            <Button
              variant="ghost"
              size="icon"
              className={cn("h-14 w-14 rounded-full hover:bg-white/20", isCameraOff ? "bg-white/10" : "bg-primary/80")}
              onClick={toggleCamera}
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
