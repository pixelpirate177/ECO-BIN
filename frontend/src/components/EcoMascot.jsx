import React from 'react';
import { motion } from 'framer-motion';
import { Bot, Sparkles, Heart } from 'lucide-react';

const EcoMascot = ({ state = 'idle', message = "" }) => {
  // states: 'idle', 'cheering', 'happy', 'pointing'

  const variants = {
    idle: {
      y: [0, -5, 0],
      rotate: [0, 2, -2, 0],
      transition: {
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut"
      }
    },
    cheering: {
      y: [0, -20, 0, -20, 0],
      scale: [1, 1.1, 1, 1.1, 1],
      rotate: [0, 10, -10, 10, -10, 0],
      transition: {
        duration: 1.5,
        ease: "backOut"
      }
    },
    happy: {
      scale: [1, 1.2, 1],
      transition: {
        duration: 0.5,
        repeat: 2
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 relative">
      {/* Floating Sparkles for 'cheering' state */}
      {state === 'cheering' && (
        <div className="absolute -top-8 w-full flex justify-center">
           <motion.div 
             initial={{ opacity: 0, scale: 0 }}
             animate={{ opacity: 1, scale: 1.5 }}
             exit={{ opacity: 0, scale: 0 }}
             className="text-amber-400"
           >
             <Sparkles className="w-8 h-8 animate-pulse" />
           </motion.div>
        </div>
      )}

      {/* Speech Bubble */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.8 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="absolute -top-16 bg-white dark:bg-slate-800 p-3 rounded-2xl rounded-bl-none border border-slate-200 dark:border-slate-700 shadow-xl z-20 min-w-[120px]"
        >
          <p className="text-[10px] font-black text-slate-800 dark:text-white uppercase tracking-tight leading-tight">
            {message}
          </p>
          <div className="absolute -bottom-2 left-0 w-4 h-4 bg-white dark:bg-slate-800 border-b border-l border-slate-200 dark:border-slate-700 rotate-45"></div>
        </motion.div>
      )}

      {/* Mascot Body */}
      <motion.div
        variants={variants}
        animate={state}
        className={`p-4 rounded-[2.5rem] bg-gradient-to-tr from-emerald-500 to-eco-400 text-white shadow-lg relative ${state === 'cheering' ? 'shadow-emerald-500/40' : 'shadow-emerald-500/10'}`}
      >
        <Bot className="w-12 h-12" />
        
        {/* Antennas/Glow */}
        <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1 h-2 bg-white/40 rounded-full"></div>
        
        {/* Hearts for happy state */}
        {state === 'happy' && (
          <motion.div 
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: [0, 1, 0], y: -30, x: [0, 10, -10, 0] }}
            className="absolute top-0 right-0 text-rose-400"
          >
            <Heart className="w-4 h-4 fill-current" />
          </motion.div>
        )}
      </motion.div>

      {/* Shadow */}
      <div className="w-12 h-1.5 bg-slate-200 dark:bg-slate-900/60 rounded-full blur-[2px]"></div>
    </div>
  );
};

export default EcoMascot;
