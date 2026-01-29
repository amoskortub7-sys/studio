
'use client';

import { VIMoreLogo } from './icons/logo';
import { motion } from 'framer-motion';

export function SplashScreen() {
  return (
    <div className="flex h-screen w-full items-center justify-center bg-background">
      <motion.div
        initial={{ opacity: 0.5, scale: 0.9 }}
        animate={{ opacity: [0.5, 1, 0.5], scale: [0.9, 1, 0.9] }}
        transition={{
          duration: 2,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      >
        <VIMoreLogo className="h-24 w-24" />
      </motion.div>
    </div>
  );
}
