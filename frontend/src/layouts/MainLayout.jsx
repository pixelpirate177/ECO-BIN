import React from 'react';
import Navbar from '../components/Navbar.jsx';
import { motion } from 'framer-motion';

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-300 relative overflow-x-hidden">
      {/* Dynamic Eco-glow accents */}
      <div className="eco-glow top-1/4 right-5 animate-pulse-glow" style={{ animationDuration: '7s' }}></div>
      <div className="eco-glow-secondary bottom-1/4 left-5 animate-pulse-glow" style={{ animationDuration: '10s' }}></div>

      <Navbar />

      <main className="flex-1 flex flex-col relative z-10">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="flex-1"
        >
          {children}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-slate-200 dark:border-slate-800/80 bg-white/50 dark:bg-slate-900/20 py-8 px-6 text-center">
        <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          © {new Date().getFullYear()} EcoBin Ecosystem. All rights reserved. Empowering Campus E-Waste Circular Economy.
        </p>
      </footer>
    </div>
  );
};

export default MainLayout;
