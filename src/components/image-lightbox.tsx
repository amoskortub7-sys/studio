'use client';

import * as React from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Heart, MessageCircle, Share2 } from 'lucide-react';
import { Button } from './ui/button';

interface ImageLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageHint?: string;
}

export function ImageLightbox({ isOpen, onClose, imageUrl, imageHint }: ImageLightboxProps) {
  React.useEffect(() => {
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [onClose]);
  
  if (!isOpen) {
    return null;
  }

  return (
    <AnimatePresence>
        {isOpen && (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            >
                {/* Header */}
                <header className="absolute top-0 left-0 right-0 z-20 flex justify-end p-4">
                    <Button variant="ghost" size="icon" className="rounded-full text-white hover:bg-white/20 hover:text-white" onClick={onClose}>
                        <X className="h-6 w-6" />
                    </Button>
                </header>

                {/* Image */}
                <motion.div 
                    className="relative w-[90vw] h-[80vh]"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 200 }}
                    onClick={(e) => e.stopPropagation()} // Prevent closing when clicking on image
                >
                    <Image
                        src={imageUrl}
                        alt="Lightbox view"
                        fill
                        className="object-contain"
                        data-ai-hint={imageHint}
                    />
                </motion.div>


                {/* Footer Actions */}
                 <footer className="absolute bottom-0 left-0 right-0 z-20 flex justify-center p-6">
                    <div className="flex items-center gap-4 rounded-full bg-black/50 p-3 backdrop-blur-sm text-white">
                        <Button variant="ghost" className="rounded-full gap-2">
                            <Heart className="h-6 w-6"/>
                            <span>Like</span>
                        </Button>
                         <Button variant="ghost" className="rounded-full gap-2">
                            <MessageCircle className="h-6 w-6"/>
                            <span>Comment</span>
                        </Button>
                         <Button variant="ghost" className="rounded-full gap-2">
                            <Share2 className="h-6 w-6"/>
                            <span>Share</span>
                        </Button>
                    </div>
                </footer>
            </motion.div>
        )}
    </AnimatePresence>
  );
}
