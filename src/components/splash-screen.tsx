

'use client';

import { VIMoreLogo } from './icons/logo';
import { motion } from 'framer-motion';

export function SplashScreen() {
  const containerVariants = {
    initial: { opacity: 1 },
    exit: { opacity: 0, transition: { duration: 0.5, delay: 0.2 } },
  };

  const contentVariants = {
    initial: { opacity: 0, scale: 0.95 },
    animate: { 
      opacity: 1,
      scale: 1,
      transition: {
        staggerChildren: 0.2,
        delayChildren: 0.1,
        duration: 0.4
      }
    },
  };
  
  const childVariants = {
    initial: { y: 20, opacity: 0 },
    animate: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };
  
  const footerVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0, transition: { duration: 0.5, delay: 0.5 } },
  };

  return (
    <motion.div
      key="splash"
      variants={containerVariants}
      initial="initial"
      animate="animate" 
      exit="exit"
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background"
    >
      <motion.div
        variants={contentVariants}
        className="flex flex-col items-center justify-center gap-4"
      >
        <motion.div variants={childVariants}>
          <VIMoreLogo className="h-24 w-24" />
        </motion.div>

        <motion.div variants={childVariants}>
          <h1 className="font-headline text-5xl font-bold tracking-tighter text-primary">
            VIMore
          </h1>
        </motion.div>
      </motion.div>
      
      <motion.div 
        className="absolute bottom-10 text-sm text-muted-foreground"
        variants={footerVariants}
      >
        <p>From Media Tech Liberia</p>
      </motion.div>
    </motion.div>
  );
}
