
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
    exit: { opacity: 0, transition: { duration: 0.5, delay: 0.5 } },
  };

  const logoVariants = {
    initial: { scale: 0.8, opacity: 0 },
    animate: {
      scale: 1,
      opacity: 1,
      transition: { duration: 0.5, ease: "easeOut" },
    },
    pulsing: {
      scale: [1, 1.05, 1],
      transition: { duration: 1.5, repeat: Infinity, ease: "easeInOut" },
    },
    exit: {
      scale: 10,
      opacity: 0,
      transition: { duration: 0.8, ease: "easeIn" },
    },
  };

  return (
    <AnimatePresence onExitComplete={onExitComplete}>
      {!isFinished && (
        <motion.div
          key="splash"
          variants={containerVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="fixed inset-0 z-[100] flex h-screen w-full items-center justify-center bg-background"
        >
          <motion.div
            variants={logoVariants}
            initial="initial"
            animate={["animate", "pulsing"]}
            exit="exit"
          >
            <VIMoreLogo className="h-24 w-24" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
