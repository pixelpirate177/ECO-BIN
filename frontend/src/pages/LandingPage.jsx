import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Leaf, Shield, Award, Trash2, Smartphone, Cpu, Sparkles } from 'lucide-react';
import MainLayout from '../layouts/MainLayout.jsx';

const LandingPage = () => {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
  };

  const steps = [
    {
      icon: Smartphone,
      title: 'Drop E-Waste',
      desc: 'Bring your batteries, old phones, or cables to any campus EcoBin station.'
    },
    {
      icon: Cpu,
      title: 'AI Verification',
      desc: 'Integrated ESP32 microcontroller sensors analyze and validate the drop.'
    },
    {
      icon: Award,
      title: 'Earn Green Credits',
      desc: 'Get instant credit payouts sent directly to your student account dashboard.'
    },
    {
      icon: Sparkles,
      title: 'Redeem Campus Perks',
      desc: 'Claim free cafe coffees, bookstore discounts, or library printing passes!'
    }
  ];

  const stats = [
    { value: '3,200+', label: 'E-Waste Items Recycled' },
    { value: '640 kg', label: 'Heavy Metals Kept Out of Landfills' },
    { value: '45,000+', label: 'Green Credits Distributed' },
    { value: '85%', label: 'Campus Active Student Participation' }
  ];

  return (
    <MainLayout>
      {/* Hero Section */}
      <section className="px-6 py-12 md:py-20 max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-12">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex-1 text-left"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/25 text-emerald-600 dark:text-emerald-300 text-xs font-extrabold tracking-wider uppercase mb-6 shadow-sm">
            <Leaf className="w-3.5 h-3.5" />
            <span>Empowering Campus Circular Economy</span>
          </div>
          
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-800 dark:text-white leading-tight tracking-tight">
            Recycle E-Waste.<br />
            Earn <span className="text-gradient-eco">Green Credits</span>.<br />
            Unlock Campus Rewards.
          </h1>
          
          <p className="mt-6 text-base sm:text-lg text-slate-500 dark:text-slate-400 font-medium leading-relaxed max-w-xl">
            EcoBin integrates high-precision proximity sensors and microcontrollers to transform how schools handle electrical waste. Turn your dead batteries and broken phones into hot canteen coffees!
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <button
              onClick={() => navigate('/signup')}
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-eco-600 text-white font-bold shadow-lg shadow-emerald-500/25 hover:scale-102 hover:shadow-emerald-500/35 transition-all text-sm"
            >
              <span>Get Started Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => navigate('/login')}
              className="flex items-center gap-2 px-6 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 font-bold bg-white/40 dark:bg-slate-900/30 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-sm"
            >
              <span>Student Sign In</span>
            </button>
          </div>
        </motion.div>

        {/* Hero Interactive Smart Bin Illustration */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7 }}
          className="flex-1 w-full flex items-center justify-center relative"
        >
          {/* Decorative glowing backdrops */}
          <div className="absolute w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl -z-10 animate-pulse"></div>

          <div className="w-full max-w-md p-6 rounded-3xl glass-card relative border border-white/40 shadow-2xl flex flex-col items-center">
            {/* Smart IoT Status Panel Simulation */}
            <div className="w-full flex items-center justify-between mb-4 border-b border-slate-200/50 dark:border-slate-800/50 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></div>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">ECOBIN-LOBBY-01</span>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-[10px] font-black text-emerald-600 tracking-widest uppercase">
                Online
              </span>
            </div>

            {/* Smart Dustbin Visual */}
            <motion.div 
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
              className="w-40 h-56 bg-gradient-to-b from-emerald-400/80 to-eco-700/80 dark:from-slate-900/80 dark:to-slate-950/80 border border-emerald-500/30 dark:border-slate-800 rounded-3xl p-4 flex flex-col justify-between shadow-lg relative overflow-hidden"
            >
              {/* Wave Fill representation */}
              <div className="absolute bottom-0 left-0 right-0 h-[40%] bg-emerald-500/20 backdrop-blur-xs flex items-center justify-center">
                <div className="w-full h-2 bg-emerald-500/40 absolute top-0 animate-pulse"></div>
              </div>

              {/* Proximity lid indicator */}
              <div className="w-full h-3 bg-slate-800 dark:bg-slate-700 rounded-full flex items-center justify-center relative z-10">
                <div className="w-8 h-1 bg-emerald-500 rounded-full animate-pulse"></div>
              </div>

              {/* Embedded LED scan simulator */}
              <div className="flex flex-col items-center gap-1 z-10">
                <Cpu className="w-8 h-8 text-emerald-400 animate-pulse" />
                <span className="text-[10px] font-black text-emerald-200 tracking-wider uppercase">Sensors Active</span>
              </div>

              {/* Fill indicator label */}
              <div className="text-center z-10">
                <span className="text-xl font-black text-white">40%</span>
                <p className="text-[8px] font-bold text-emerald-200/80 uppercase tracking-widest">E-Waste Capacity</p>
              </div>
            </motion.div>

            {/* Simulated disposal feed */}
            <div className="w-full mt-6 bg-slate-950/5 dark:bg-slate-950/40 rounded-2xl p-3 border border-slate-200/40 dark:border-slate-800/40 flex items-center gap-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Smartphone className="w-5 h-5" />
              </div>
              <div className="flex-1 text-left">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Latest Action</span>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-tight">Student verified: Phone recycling</p>
              </div>
              <span className="text-xs font-black text-emerald-500">+100 Credits</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* How it Works Section */}
      <section className="bg-slate-100/50 dark:bg-slate-900/30 py-16 px-6 relative border-y border-slate-200/50 dark:border-slate-800/50">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-3xl font-black text-slate-800 dark:text-white">
            The E-Waste Loop: How it Works
          </h2>
          <p className="mt-3 text-slate-500 dark:text-slate-400 max-w-xl mx-auto font-medium text-sm">
            Our intelligent ecosystem simplifies campus green initiatives down to four simple, automated actions.
          </p>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12"
          >
            {steps.map((step, idx) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={idx}
                  variants={itemVariants}
                  whileHover={{ y: -6 }}
                  className="p-6 rounded-2xl glass-card flex flex-col items-center text-center relative border border-white/40 dark:border-slate-800/40 shadow-sm"
                >
                  <div className="absolute top-4 left-4 text-xs font-black text-slate-300 dark:text-slate-700 select-none">
                    0{idx + 1}
                  </div>
                  <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-500 mb-5 shadow-inner">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h4 className="text-base font-bold text-slate-800 dark:text-white mb-2">
                    {step.title}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
                    {step.desc}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="py-16 px-6 max-w-7xl mx-auto text-center">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, idx) => (
            <div key={idx} className="flex flex-col items-center">
              <span className="text-3xl sm:text-4xl font-extrabold text-gradient-eco leading-none">
                {stat.value}
              </span>
              <p className="mt-2 text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 max-w-[160px] leading-tight">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA section */}
      <section className="px-6 pb-20 max-w-5xl mx-auto">
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="rounded-3xl p-8 sm:p-12 bg-gradient-to-br from-emerald-500 to-eco-600 text-white text-center shadow-xl shadow-emerald-500/10 relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-2xl -z-10 translate-x-20 -translate-y-20"></div>

          <h3 className="text-2xl sm:text-3xl font-black leading-tight">
            Ready to Clear E-Waste and Earn Rewards?
          </h3>
          <p className="mt-4 text-emerald-100 font-medium text-xs sm:text-sm max-w-xl mx-auto leading-relaxed">
            Create your university account now to monitor active IoT bin levels, view campus leaderboards, and redeem rewards with your Green Credits!
          </p>

          <div className="mt-8 flex justify-center gap-4">
            <button
              onClick={() => navigate('/signup')}
              className="px-6 py-3 rounded-xl bg-white text-emerald-700 font-bold hover:bg-emerald-50 shadow-md hover:scale-102 transition-all text-xs sm:text-sm"
            >
              Sign Up Now
            </button>
            <button
              onClick={() => navigate('/support')}
              className="px-6 py-3 rounded-xl border border-white/20 text-white font-bold hover:bg-white/10 transition-colors text-xs sm:text-sm"
            >
              Learn More
            </button>
          </div>
        </motion.div>
      </section>
    </MainLayout>
  );
};

export default LandingPage;
