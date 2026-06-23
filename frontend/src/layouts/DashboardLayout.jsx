import React from 'react';
import Navbar from '../components/Navbar.jsx';
import Sidebar from '../components/Sidebar.jsx';
import BottomNav from '../components/BottomNav.jsx';
import { motion } from 'framer-motion';

const DashboardLayout = ({ children }) => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-300 relative overflow-x-hidden">
      {/* Premium Ambient Background Glows */}
      <div className="eco-glow top-20 left-10 animate-pulse-glow" style={{ animationDuration: '6s' }}></div>
      <div className="eco-glow-secondary bottom-10 right-10 animate-pulse-glow" style={{ animationDuration: '9s' }}></div>

      {/* Top Navbar */}
      <Navbar />

      {/* Main Container */}
      <div className="flex flex-1 relative z-10">
        {/* Left Sidebar (Desktop Only) */}
        <Sidebar />

        {/* Content area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 overflow-y-auto max-w-[1600px] mx-auto w-full">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Mobile Sticky Navigation (Mobile Only) */}
      <BottomNav />
    </div>
  );
};

export default DashboardLayout;
