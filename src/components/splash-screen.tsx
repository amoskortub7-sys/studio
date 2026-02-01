
'use client';

import { VIMoreLogo } from './icons/logo';
import { motion, AnimatePresence } from 'framer-motion';
import * as React from 'react';

interface SplashScreenProps {
  isFinished: boolean;
  onExitComplete?: () => void;
}

export function SplashScreen({ isFinished, onExitComplete }: SplashScreenProps) {
  const containerVariants = {
    initial: { opacity: 1 },
    exit: { opacity: 0, transition: { duration: 0.5, delay: 0.8 } },
  };

  const contentVariants = {
    exit: {
      scale: 10,
      opacity: 0,
      transition: { duration: 0.8, ease: 'easeIn' },
    },
  };
  
  const logoVariants = {
    initial: { scale: 0.8, opacity: 0 },
    animate: {
      scale: 1,
      opacity: 1,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };
  
  const textVariants = {
    initial: { opacity: 0, y: -10 },
    animate: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, delay: 0.2, ease: "easeOut" },
    },
  };

  const dotContainerVariants = {
    animate: {
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.3,
      },
    },
  };

  const dotVariants = {
    initial: {
      backgroundColor: 'hsl(var(--muted-foreground) / 0.5)',
    },
    animate: {
      backgroundColor: 'hsl(var(--primary))',
      transition: { duration: 0.3 },
    },
  };
  
  const footerVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.5 } },
    exit: { opacity: 0, y: 20, transition: { duration: 0.3 } },
  };

  return (
    <AnimatePresence onExitComplete={onExitComplete}>
      {!isFinished && (
        <motion.div
          key="splash"
          variants={containerVariants}
          initial="initial"
          exit="exit"
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background"
        >
          <motion.div
            variants={contentVariants}
            exit="exit"
            className="flex flex-col items-center justify-center gap-4"
          >
            <motion.div variants={logoVariants} initial="initial" animate="animate">
              <VIMoreLogo className="h-24 w-24" />
            </motion.div>

            <motion.h1 
              className="font-headline text-5xl font-bold tracking-tighter text-primary"
              variants={textVariants}
              initial="initial"
              animate="animate"
            >
              VIMore
            </motion.h1>

            <motion.div
              className="flex gap-2"
              variants={dotContainerVariants}
              initial="initial"
              animate="animate"
            >
              {Array.from({ length: 5 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="h-2.5 w-2.5 rounded-full"
                  variants={dotVariants}
                />
              ))}
            </motion.div>
          </motion.div>
          
          <motion.p 
            className="absolute bottom-10 text-sm text-muted-foreground"
            variants={footerVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            From Media Tech Liberia
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
