
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { 
    X, 
    Music, 
    ChevronDown, 
    Sparkles, 
    Timer, 
    Camera, 
    Check,
    RotateCcw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function CreateVideoPage() {
  const router = useRouter();
  const { toast } = useToast();
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const [hasCameraPermission, setHasCameraPermission] = React.useState(true);
  const [recordingStatus, setRecordingStatus] = React.useState<'idle' | 'recording' | 'recorded'>('idle');
  const [duration, setDuration] = React.useState(15);
  const [progress, setProgress] = React.useState(0);

  React.useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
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
    
    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [toast]);
  
   React.useEffect(() => {
    let timer: NodeJS.Timeout;
    if (recordingStatus === 'recording') {
      const startTime = Date.now();
      timer = setInterval(() => {
        const elapsedTime = Date.now() - startTime;
        const newProgress = (elapsedTime / (duration * 1000)) * 100;
        if (newProgress >= 100) {
          setProgress(100);
          setRecordingStatus('recorded');
          clearInterval(timer);
        } else {
          setProgress(newProgress);
        }
      }, 100);
    }
    return () => clearInterval(timer);
  }, [recordingStatus, duration]);

  const handleRecord = () => {
    if (recordingStatus === 'idle') {
      setRecordingStatus('recording');
    } else if (recordingStatus === 'recording') {
      setRecordingStatus('recorded');
    }
  };
  
  const handleRetake = () => {
    setRecordingStatus('idle');
    setProgress(0);
  }
  
  const handlePost = () => {
    toast({
        title: "Video ready to post!",
        description: "Your video has been attached and is ready for posting."
    });
    router.back();
  }


  return (
    <div className="h-screen w-screen bg-black text-white flex flex-col">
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
         {/* Progress Bar */}
        {recordingStatus !== 'idle' && (
            <div className="absolute top-0 left-0 right-0 h-1.5 bg-gray-500/50">
                <div className="h-full bg-primary" style={{ width: `${progress}%` }} />
            </div>
        )}
      </div>

      {/* Right Sidebar Controls */}
       <aside className="absolute top-1/2 -translate-y-1/2 right-4 z-10 flex flex-col gap-6">
            <IconButton icon={RotateCcw} label="Flip" />
            <IconButton icon={Sparkles} label="Effects" />
            <IconButton icon={Timer} label="Timer" />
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
                <Button variant="ghost" size="lg" onClick={handleRetake}>Retake</Button>
              )}
            </div>
            <button onClick={handleRecord} disabled={!hasCameraPermission} className="relative h-20 w-20 rounded-full border-4 border-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed">
                {recordingStatus === 'idle' && <div className="h-full w-full rounded-full bg-primary" />}
                {recordingStatus === 'recording' && <div className="h-8 w-8 bg-primary rounded-sm" />}
                {recordingStatus === 'recorded' && <div className="h-12 w-12 flex items-center justify-center rounded-full bg-white text-primary"><Check /></div>}
            </button>
             <div className="w-24 flex justify-center">
              {recordingStatus === 'idle' && (
                <Button variant="ghost">Upload</Button>
              )}
              {recordingStatus === 'recorded' && (
                <Button onClick={handlePost} size="lg" className="rounded-lg">Next</Button>
              )}
            </div>
        </div>
      </footer>
    </div>
  );
}


function IconButton({ icon: Icon, label }: { icon: React.ElementType, label: string }) {
  return (
    <button className="flex flex-col items-center gap-1 text-xs">
      <Icon className="h-7 w-7" />
      <span>{label}</span>
    </button>
  )
}

    