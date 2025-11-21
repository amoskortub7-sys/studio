
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { 
    X, 
    Music, 
    Sparkles, 
    RotateCcw,
    Zap,
    ZapOff,
    Camera,
    Palette,
    Smile,
    Wind,
    Sun,
    Star,
    Heart,
    Ghost,
    Drama,
    Bot,
    Plus,
    FilterX,
    Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { applyVideoEffect } from '@/ai/flows/apply-video-effect';

const effects = [
  { name: 'Beauty Mode', icon: Palette, isAi: true, prompt: 'Apply a subtle beauty filter, smoothing skin and enhancing features slightly.' },
  { name: 'Bling Effect', icon: Star },
  { name: 'Vintage Cam', icon: Camera },
  { name: 'Color Filters', icon: Sun },
  { name: 'Anime Eyes', icon: Heart, isAi: true, prompt: 'Give the person in this photo large, expressive anime-style eyes. Make sure the rest of the face and background look realistic.' },
  { name: 'Big Head', icon: Bot, isAi: true, prompt: 'Exaggerate the size of the person\'s head in this photo while keeping the background normal. Make it look like a caricature.' },
  { name: 'Wacky Mirror', icon: Wind },
  { name: 'Sad Face', icon: Drama, isAi: true, prompt: 'Subtly alter the person\'s expression to look sad and pouty.' },
  { name: 'Goofy Mouth', icon: Ghost, isAi: true, prompt: 'Give the person a comically large, goofy smile.' },
  { name: 'AR Makeup', icon: Palette, isAi: true, prompt: 'Apply glamorous, artistic makeup to the person in the photo.' },
  { name: '3D Objects', icon: Plus, isAi: true, prompt: 'Add floating, vibrant 3D geometric shapes around the person in the photo.' },
  { name: 'Rain Effect', icon: Wind },
];

type Effect = (typeof effects)[number];
type EffectName = Effect['name'] | null;


export default function CreateVideoPage() {
  const router = useRouter();
  const { toast } = useToast();
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const mediaRecorderRef = React.useRef<MediaRecorder | null>(null);
  const videoInputRef = React.useRef<HTMLInputElement>(null);
  const streamRef = React.useRef<MediaStream | null>(null);

  const [hasCameraPermission, setHasCameraPermission] = React.useState(true);
  const [recordingStatus, setRecordingStatus] = React.useState<'idle' | 'recording' | 'recorded'>('idle');
  const [duration, setDuration] = React.useState(15);
  const [elapsedTime, setElapsedTime] = React.useState(0);
  const [facingMode, setFacingMode] = React.useState<'user' | 'environment'>('user');
  const [isFlashOn, setIsFlashOn] = React.useState(false);
  const [recordedChunks, setRecordedChunks] = React.useState<Blob[]>([]);
  const [activeEffect, setActiveEffect] = React.useState<Effect | null>(null);
  const [isProcessingAi, setIsProcessingAi] = React.useState(false);


  // Cleanup stream on component unmount
  React.useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  // Get and set up camera stream
  React.useEffect(() => {
    const getCameraStream = async () => {
      // Stop previous stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      setIsFlashOn(false); // Reset flash state on camera switch

      try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: facingMode }, 
            audio: true 
        });
        streamRef.current = stream;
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

    getCameraStream();
    
  }, [facingMode, toast]);
  
   React.useEffect(() => {
    let timer: NodeJS.Timeout | undefined;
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
    const url = URL.createObjectURL(blob);
    router.push(`/create/preview?videoUrl=${encodeURIComponent(url)}`);
  }

  const handleUploadClick = () => {
    videoInputRef.current?.click();
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      router.push(`/create/preview?videoUrl=${encodeURIComponent(url)}`);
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

  const handleToggleFlash = async () => {
    if (streamRef.current) {
        const videoTrack = streamRef.current.getVideoTracks()[0];
        if (videoTrack) {
            const capabilities = videoTrack.getCapabilities();
            // @ts-ignore
            if (capabilities.torch) {
                try {
                    // @ts-ignore
                    await videoTrack.applyConstraints({ advanced: [{ torch: !isFlashOn }] });
                    setIsFlashOn(!isFlashOn);
                } catch (e) {
                    console.error('Failed to toggle flash:', e);
                    toast({
                        variant: 'destructive',
                        title: 'Flash Error',
                        description: 'Could not toggle the flash.'
                    });
                }
            } else {
                 toast({
                    variant: 'destructive',
                    title: 'Flash Unavailable',
                    description: 'Flash is not available on this device or camera.'
                });
            }
        }
    }
  };

  const handleAiEffectCapture = async () => {
    if (!videoRef.current || !activeEffect || !activeEffect.isAi || !activeEffect.prompt) {
      return;
    }

    setIsProcessingAi(true);

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setIsProcessingAi(false);
      toast({ variant: 'destructive', title: 'Could not process image' });
      return;
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const photoDataUri = canvas.toDataURL('image/jpeg');

    try {
      const result = await applyVideoEffect({
        photoDataUri,
        effectPrompt: activeEffect.prompt,
      });

      // AI models can return images as webp, which isn't supported as a video codec.
      // We'll treat it as a static image and pass it to the preview page.
      // A more advanced solution would convert it, but this is a good start.
      const isVideo = result.imageDataUri.includes('video');
      const param = isVideo ? 'videoUrl' : 'imageUrl';

      router.push(`/create/preview?${param}=${encodeURIComponent(result.imageDataUri)}`);
    } catch (error) {
      console.error('AI Effect failed:', error);
      toast({
        variant: 'destructive',
        title: 'Effect Failed',
        description: 'The AI effect could not be applied. Please try again.',
      });
    } finally {
      setIsProcessingAi(false);
    }
  };

  const isAiEffectActive = !!activeEffect?.isAi;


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
      <div className="relative flex-1 flex items-center justify-center overflow-hidden">
        <video 
            ref={videoRef} 
            className={cn("w-full h-full object-cover transition-transform duration-300", {
                'sepia contrast-125': activeEffect?.name === 'Vintage Cam',
                'animate-hue-rotate': activeEffect?.name === 'Color Filters',
                'scale-150': activeEffect?.name === 'Big Head',
                'animate-skew': activeEffect?.name === 'Wacky Mirror',
            })}
            autoPlay 
            playsInline 
            muted
        />
        {activeEffect?.name === 'Bling Effect' && <BlingOverlay />}
        {activeEffect?.name === 'Rain Effect' && <RainOverlay />}

         { !hasCameraPermission && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/80 p-4">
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
        {isProcessingAi && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4 text-lg">Applying AI effect...</p>
            </div>
        )}
      </div>

      {/* Right Sidebar Controls */}
       <aside className="absolute top-1/2 -translate-y-1/2 right-4 z-10 flex flex-col gap-6">
            <IconButton icon={RotateCcw} label="Flip" onClick={handleFlipCamera} disabled={recordingStatus !== 'idle'} />
            <IconButton icon={isFlashOn ? Zap : ZapOff} label="Flash" onClick={handleToggleFlash} />
            <EffectsButton onSelectEffect={setActiveEffect} activeEffect={activeEffect}>
                <IconButton icon={Sparkles} label="Effects" />
            </EffectsButton>
       </aside>

      {/* Footer */}
      <footer className="w-full p-4 z-10 flex flex-col items-center gap-4">
        { !isAiEffectActive && (
        <div className="flex items-center gap-4 text-sm font-medium">
          {[15, 60, 180].map(d => (
            <button key={d} onClick={() => setDuration(d)} className={cn(duration === d ? 'text-white' : 'text-gray-400', 'disabled:opacity-50')} disabled={recordingStatus !== 'idle'}>
              {d}s
            </button>
          ))}
        </div>
        )}

        <div className="w-full flex items-center justify-center gap-4">
            <div className="w-24 flex justify-center">
              {recordingStatus === 'recorded' && (
                <Button variant="outline" size="lg" onClick={handleRetake} className="bg-transparent text-white border-white">Retake</Button>
              )}
            </div>

            { isAiEffectActive ? (
                 <button onClick={handleAiEffectCapture} disabled={!hasCameraPermission || isProcessingAi} className="relative h-20 w-20 rounded-full border-4 border-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed">
                    <div className="h-full w-full rounded-full bg-primary/50 flex items-center justify-center">
                        <Camera className="h-8 w-8 text-white"/>
                    </div>
                 </button>
            ) : (
                <button onClick={recordingStatus === 'recording' ? handleStopRecording : handleStartRecording} disabled={!hasCameraPermission} className="relative h-20 w-20 rounded-full border-4 border-white flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed">
                    {recordingStatus === 'idle' && <div className="h-full w-full rounded-full bg-primary" />}
                    {recordingStatus === 'recording' && <div className="h-8 w-8 bg-primary rounded-sm" />}
                </button>
            )}


             <div className="w-24 flex justify-center">
              {recordingStatus === 'idle' && !isAiEffectActive && (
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
    <button className="flex flex-col items-center gap-1 text-xs text-white/90 disabled:opacity-50" {...props}>
      <Icon className="h-7 w-7 drop-shadow-md" />
      <span>{label}</span>
    </button>
  )
}

function EffectsButton({ children, onSelectEffect, activeEffect }: { children: React.ReactNode; onSelectEffect: (effect: Effect | null) => void; activeEffect: Effect | null }) {
    const isEffectActive = !!activeEffect;
    
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent className="bg-black/80 border-gray-700 text-white max-w-sm">
                <DialogHeader className="flex-row items-center justify-between pr-10">
                    <DialogTitle>Effects</DialogTitle>
                    {isEffectActive && (
                        <DialogClose asChild>
                            <Button variant="ghost" size="icon" className="rounded-full" onClick={() => onSelectEffect(null)}>
                                <FilterX className="w-5 h-5" />
                            </Button>
                        </DialogClose>
                    )}
                </DialogHeader>
                <ScrollArea className="h-96">
                    <div className="grid grid-cols-3 gap-4 p-4 text-center">
                        {effects.map((effect) => (
                            <DialogClose key={effect.name} asChild>
                                <button 
                                    onClick={() => onSelectEffect(effect)} 
                                    className={cn(
                                        "flex flex-col items-center gap-2 text-xs hover:scale-105 transition-transform",
                                        activeEffect?.name === effect.name && "scale-105"
                                    )}
                                >
                                    <div className={cn(
                                        "w-16 h-16 rounded-md bg-gray-700 flex items-center justify-center relative",
                                        activeEffect?.name === effect.name && "border-2 border-primary"
                                    )}>
                                        <effect.icon className="w-8 h-8 text-primary" />
                                        {effect.isAi && (
                                            <div className="absolute top-1 right-1 text-white bg-primary/80 rounded-full">
                                                <Sparkles className="w-3 h-3" />
                                            </div>
                                        )}
                                    </div>
                                    <span>{effect.name}</span>
                                </button>
                            </DialogClose>
                        ))}
                    </div>
                </ScrollArea>
            </DialogContent>
        </Dialog>
    );
}


// --- Effect Overlays ---

// Simple Bling Effect Overlay
function BlingOverlay() {
  const sparkles = Array.from({ length: 15 });
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {sparkles.map((_, i) => (
        <div
          key={i}
          className="absolute bg-white rounded-full animate-sparkle"
          style={{
            top: `${Math.random() * 100}%`,
            left: `${Math.random() * 100}%`,
            width: `${Math.random() * 2 + 1}px`,
            height: `${Math.random() * 2 + 1}px`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${Math.random() * 2 + 1}s`,
          }}
        />
      ))}
    </div>
  );
}

// Simple Rain Effect Overlay
function RainOverlay() {
  const drops = Array.from({ length: 50 });
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {drops.map((_, i) => (
        <div
          key={i}
          className="absolute bg-white/50 animate-rain"
          style={{
            left: `${Math.random() * 100}%`,
            width: '1px',
            height: `${Math.random() * 20 + 10}px`,
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${Math.random() * 1 + 0.5}s`,
          }}
        />
      ))}
    </div>
  );
}
