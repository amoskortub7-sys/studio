
'use client';

import * as React from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Mic, MicOff, PhoneOff, Video, VideoOff, Loader2, AlertTriangle, User, Move } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/user-avatar';
import { mockUsers } from '@/lib/data';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { formatTime } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';

export default function CallPage() {
  const router = useRouter();
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const callType = searchParams.get('type') || 'video';
  const conversationId = searchParams.get('conversationId');

  const localVideoRef = React.useRef<HTMLVideoElement>(null);
  const remoteVideoRef = React.useRef<HTMLVideoElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);

  const [status, setStatus] = React.useState<'connecting' | 'connected' | 'denied'>('connecting');
  const [hasPermission, setHasPermission] = React.useState(true);
  const [isMuted, setIsMuted] = React.useState(false);
  const [isCameraOff, setIsCameraOff] = React.useState(callType === 'audio');
  const [callDuration, setCallDuration] = React.useState(0);
  
  const remoteUser = mockUsers[1];

  React.useEffect(() => {
    let timer: NodeJS.Timeout | undefined;
    if (status === 'connected') {
      timer = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [status]);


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
    const params = new URLSearchParams();
    if (conversationId) {
      params.set('conversationId', conversationId);
      if (callDuration > 0) {
        params.set('callEnded', 'true');
        params.set('callDuration', callDuration.toString());
        params.set('callType', callType);
      }
    }
    router.push(`/messages?${params.toString()}`);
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
      <div className="flex h-screen w-full flex-col items-center justify-center gap-4 bg-gray-900">
        <UserAvatar user={remoteUser} className="h-32 w-32 mb-4" />
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="text-lg text-white">Connecting to {remoteUser.name}...</p>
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
    <div className="relative flex h-screen w-full flex-col bg-gray-900 text-white">
      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between p-4">
        <div className="text-center text-white">
            <p className="text-xl font-bold">{remoteUser.name}</p>
        </div>
        {status === 'connected' && 
            <div className="flex items-center gap-2 rounded-full bg-black/30 px-3 py-1 text-sm font-mono">
                <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                {formatTime(callDuration)}
            </div>
        }
      </header>

      {/* Main content */}
      <main className="flex-1 flex items-center justify-center overflow-hidden p-4">
        <div className="relative w-full h-full max-w-6xl max-h-[80vh] aspect-video">
            {showRemoteVideo ? (
                <video ref={remoteVideoRef} autoPlay playsInline className="h-full w-full object-cover rounded-xl bg-black" />
            ) : (
                <Card className="h-full w-full bg-gray-800/50 border-gray-700 flex flex-col items-center justify-center text-center">
                    <CardContent className="flex flex-col items-center justify-center p-6">
                        <UserAvatar user={remoteUser} className="h-40 w-40 mb-6" />
                        <h2 className="text-3xl font-bold">{remoteUser.name}</h2>
                        {callType === 'video' && isCameraOff ? (
                            <p className="text-muted-foreground mt-2">Camera is off</p>
                        ) : (
                             <p className="text-muted-foreground mt-2">Audio Call</p>
                        )}
                    </CardContent>
                </Card>
            )}

            {callType === 'video' && <LocalVideoPreview videoRef={localVideoRef} isCameraOff={isCameraOff} />}
        </div>
      </main>

      {/* Call Controls */}
      <footer className="absolute bottom-0 left-0 right-0 z-20 flex justify-center p-6">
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
      </footer>
    </div>
  );
}


// --- Draggable Local Video Preview ---
interface LocalVideoPreviewProps {
    videoRef: React.RefObject<HTMLVideoElement>;
    isCameraOff: boolean;
}

function LocalVideoPreview({ videoRef, isCameraOff }: LocalVideoPreviewProps) {
    const [position, setPosition] = React.useState({ x: 20, y: 20 });
    const dragStartPosRef = React.useRef({ x: 0, y: 0 });
    const elementStartPosRef = React.useRef({ x: 0, y: 0 });
    const isDraggingRef = React.useRef(false);
    const boundsRef = React.useRef<HTMLDivElement>(null);

    const handleDragStart = (e: React.MouseEvent | React.TouchEvent) => {
        isDraggingRef.current = true;
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
        dragStartPosRef.current = { x: clientX, y: clientY };
        elementStartPosRef.current = { x: position.x, y: position.y };
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDragMove = React.useCallback((e: MouseEvent | TouchEvent) => {
        if (!isDraggingRef.current || !boundsRef.current) return;

        const parentRect = boundsRef.current.offsetParent?.getBoundingClientRect();
        if (!parentRect) return;

        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
        
        const deltaX = clientX - dragStartPosRef.current.x;
        const deltaY = clientY - dragStartPosRef.current.y;
        
        const newX = elementStartPosRef.current.x + deltaX;
        const newY = elementStartPosRef.current.y + deltaY;

        const clampedX = Math.max(0, Math.min(newX, parentRect.width - boundsRef.current.offsetWidth));
        const clampedY = Math.max(0, Math.min(newY, parentRect.height - boundsRef.current.offsetHeight));

        setPosition({ x: clampedX, y: clampedY });

    }, []);

    const handleDragEnd = React.useCallback(() => {
        isDraggingRef.current = false;
    }, []);
    
    React.useEffect(() => {
        window.addEventListener('mousemove', handleDragMove);
        window.addEventListener('touchmove', handleDragMove);
        window.addEventListener('mouseup', handleDragEnd);
        window.addEventListener('touchend', handleDragEnd);

        return () => {
            window.removeEventListener('mousemove', handleDragMove);
            window.removeEventListener('touchmove', handleDragMove);
            window.removeEventListener('mouseup', handleDragEnd);
            window.removeEventListener('touchend', handleDragEnd);
        };
    }, [handleDragMove, handleDragEnd]);


    return (
        <div
            ref={boundsRef}
            className="absolute h-48 w-36 overflow-hidden rounded-lg border-2 border-primary bg-black group shadow-lg"
            style={{ 
                left: `${position.x}px`,
                top: `${position.y}px`,
                touchAction: 'none'
            }}
        >
             <div 
                className="absolute top-0 right-0 z-20 cursor-move p-2 text-white/50 group-hover:text-white"
                onMouseDown={handleDragStart}
                onTouchStart={handleDragStart}
             >
                <Move className="h-4 w-4" />
             </div>
            <video ref={videoRef} autoPlay playsInline muted className={cn("h-full w-full object-cover scale-x-[-1]", isCameraOff && 'hidden')} />
            {isCameraOff && (
              <div className="flex h-full w-full items-center justify-center">
                <VideoOff className="h-8 w-8 text-muted-foreground" />
              </div>
            )}
            <div className="absolute bottom-1 left-1 text-xs bg-black/50 px-1 rounded z-10">You</div>
        </div>
    );
}

