
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { 
    X, 
    Music, 
    Sparkles, 
    RotateCcw,
    Zap,
    ZapOff
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function CreateVideoPage() {
  const router = useRouter();
  const { toast } = useToast();
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const videoInputRef = React.useRef<HTMLInputElement>(null);

  const [hasCameraPermission, setHasCameraPermission] = React.useState(true);
  const [recordingStatus, setRecordingStatus] = React.useState<'idle' | 'recording' | 'recorded'>('idle');
  const [duration, setDuration] = React.useState(15);
  const [elapsedTime, setElapsedTime] = React.useState(0);
  const [facingMode, setFacingMode] = React.useState<'user' | 'environment'>('user');
  const [isFlashOn, setIsFlashOn] = React.useState(false);
  const [recordedChunks, setRecordedChunks] = React.useState<Blob[]>([]);


  React.useEffect(() => {
    // Stop any existing stream when component unmounts
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  React.useEffect(() => {
    const getCameraPermission = async () => {
      // Stop previous stream before getting a new one
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: facingMode }, 
            audio: true 
        });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }

        mediaRecorderRef.current = new MediaRecorder(stream, { mimeType: 'video/webm' });
        mediaRecorderRef.current.ondataavailable = (event) => {
            if (event.data.size > 0) {
                setRecordedChunks((prev) => [...prev, event.data]);
            }
        };

      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
        toast({
          variant: 'destructive',
          title: 'Camera Access Denied',
          description: 'Please enable camera permissions in your browser settings to use this app.',
        });
      }
    };

    getCameraPermission();
    
  }, [facingMode, toast]);
  
   React.useEffect(() => {
    let timer: NodeJS.Timeout;
    if (recordingStatus === 'recording') {
      const startTime = Date.now();
      timer = setInterval(() => {
        const currentElapsedTime = Date.now() - startTime;
        setElapsedTime(currentElapsedTime);

        if (currentElapsedTime >= duration * 1000) {
          handleStopRecording();
        }
      }, 100);
    }
    return () => clearInterval(timer);
  }, [recordingStatus, duration]);

  const handleStartRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'inactive') {
      setRecordedChunks([]);
      setElapsedTime(0);
      mediaRecorderRef.current.start();
      setRecordingStatus('recording');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
        setRecordingStatus('recorded');
    }
  };
  
  const handleRetake = () => {
    setRecordingStatus('idle');
    setElapsedTime(0);
    setRecordedChunks([]);
  }
  
  const handleNext = () => {
    if (recordedChunks.length === 0) {
        toast({
            variant: "destructive",
            title: "No video recorded",
            description: "Please record a video before proceeding."
        });
        return;
    }
    
    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => {
      const base64data = reader.result;
      if (typeof base64data === 'string') {
        sessionStorage.setItem('videoToPreview', base64data);
        router.push('/create/preview');
      }
    };
  }

  const handleUploadClick = () => {
    videoInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        const base64data = reader.result;
        if (typeof base64data === 'string') {
          sessionStorage.setItem('videoToPreview', base64data);
          router.push('/create/preview');
        }
      };
    }
  };

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
  }
  
  const handleFlipCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  }

  const handleToggleFlash = () => {
    if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        const videoTrack = stream.getVideoTracks()[0];
        if (videoTrack) {
            try {
                const capabilities = videoTrack.getCapabilities();
                // @ts-ignore
                if (capabilities.torch) {
                    // @ts-ignore
                    videoTrack.applyConstraints({
                        // @ts-ignore
                        advanced: [{ torch: !isFlashOn }]
                    }).then(() => {
                        setIsFlashOn(!isFlashOn);
                    }).catch(e => {
                        console.error('Failed to toggle flash:', e);
                        toast({
                            variant: 'destructive',
                            title: 'Flash Error',
                            description: 'Could not toggle the flash.'
                        });
                    });
                } else {
                     toast({
                        variant: 'destructive',
                        title: 'Flash Unavailable',
                        description: 'Flash is not available on this device.'
                    });
                }
            } catch (error) {
                console.error("Error toggling flash:", error)
                 toast({
                    variant: 'destructive',
                    title: 'Flash Error',
                    description: 'An error occurred while trying to use the flash.'
                });
            }
        }
    }
  };


  return (
    <div className="h-screen w-screen bg-black text-white flex flex-col">
      {/* Hidden file input for upload */}
      <input 
        type="file" 
        ref={videoInputRef}
        className="hidden"
        accept="video/*"
        onChange={handleFileSelect}
      />

      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4">
        <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
          <X />
        </Button>
        <Button variant="ghost" className="rounded-full">
          <Music className="mr-2 h-4 w-4" /> Add sound
        </Button>
        <div /> 
      </header>

      {/* Camera View */}
      <div className="relative flex-1 flex items-center justify-center">
        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
         { !hasCameraPermission && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80">
                <Alert variant="destructive" className="max-w-sm">
                    <AlertTitle>Camera Access Required</AlertTitle>
                    <AlertDescription>
                        Please allow camera access in your browser settings to record video.
                    </AlertDescription>
                </Alert>
            </div>
         )}
         {/* Recording Timer */}
        {recordingStatus === 'recording' && (
            <div className="absolute top-16 left-1/2 -translate-x-1/2 text-white font-mono text-lg bg-black/50 px-2 py-1 rounded-md">
                {formatTime(elapsedTime)}
            </div>
        )}
      </div>

      {/* Right Sidebar Controls */}
       <aside className="absolute top-1/2 -translate-y-1/2 right-4 z-10 flex flex-col gap-6">
            <IconButton icon={RotateCcw} label="Flip" onClick={handleFlipCamera} />
            <IconButton icon={isFlashOn ? Zap : ZapOff} label="Flash" onClick={handleToggleFlash} />
            <IconButton icon={Sparkles} label="Effects" />
       </aside>

      {/* Footer */}
      <footer className="w-full p-4 z-10 flex flex-col items-center gap-4">
        <div className="flex items-center gap-4 text-sm font-medium">
          {[15, 60, 180].map(d => (
            <button key={d} onClick={() => setDuration(d)} className={cn(duration === d ? 'text-white' : 'text-gray-400', 'disabled:opacity-50')} disabled={recordingStatus !== 'idle'}>
              {d}s
            </button>
          ))}
        </div>

        <div className="w-full flex items-center justify-center gap-4">
            <div className="w-24 flex justify-center">
              {recordingStatus === 'recorded' && (
                <Button variant="outline" size="lg" onClick={handleRetake} className="bg-transparent text-white border-white">Retake</Button>
              )}
            </div>
            <button onClick={recordingStatus === 'recording' ? handleStopRecording : handleStartRecording} disabled={!hasCameraPermission} className="relative h-20 w-20 rounded-full border-4 border-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed">
                {recordingStatus === 'idle' && <div className="h-full w-full rounded-full bg-primary" />}
                {recordingStatus === 'recording' && <div className="h-8 w-8 bg-primary rounded-sm" />}
            </button>
             <div className="w-24 flex justify-center">
              {recordingStatus === 'idle' && (
                <Button variant="outline" onClick={handleUploadClick} className="bg-white/90 text-black">Upload</Button>
              )}
              {recordingStatus === 'recorded' && (
                <Button onClick={handleNext} size="lg" className="bg-primary">Next</Button>
              )}
            </div>
        </div>
      </footer>
    </div>
  );
}


function IconButton({ icon: Icon, label, ...props }: { icon: React.ElementType, label: string } & React.ComponentProps<'button'>) {
  return (
    <button className="flex flex-col items-center gap-1 text-xs" {...props}>
      <Icon className="h-7 w-7" />
      <span>{label}</span>
    </button>
  )
}
