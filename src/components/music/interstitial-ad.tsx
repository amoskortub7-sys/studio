
'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { Button } from '../ui/button';
import { motion, AnimatePresence } from 'framer-motion';

interface InterstitialAdProps {
  duration: number;
  onClose: () => void;
}

export function InterstitialAd({ duration, onClose }: InterstitialAdProps) {
  const [countdown, setCountdown] = React.useState(duration);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    } else {
      onClose();
    }
    return () => clearTimeout(timer);
  }, [countdown, onClose]);

  React.useEffect(() => {
    videoRef.current?.play().catch(e => console.error("Ad video playback failed:", e));
  }, []);
  
  const showCloseButton = countdown === 0;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black"
      >
        <div className="absolute top-4 right-4 z-10">
          {showCloseButton ? (
            <Button variant="ghost" size="icon" className="text-white bg-black/50 hover:bg-black/70" onClick={onClose}>
              <X className="h-6 w-6" />
            </Button>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-black/50 text-white font-bold">
              {countdown}
            </div>
          )}
        </div>

        <motion.div
            key={duration}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.5 }}
            className="w-full h-full"
        >
            <video
                ref={videoRef}
                src="https://storage.googleapis.com/static.a-studio.dev/videos/ad-placeholder.mp4"
                playsInline
                muted
                loop
                className="w-full h-full object-cover"
            />
        </motion.div>

        <div className="absolute bottom-4 left-4 text-white/70 text-xs">
          <p>Advertisement</p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
