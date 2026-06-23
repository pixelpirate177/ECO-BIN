import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Leaf, Droplets, Zap, ShieldAlert, TrendingUp, Trees } from 'lucide-react';

const EcoImpactCalculator = () => {
  const [weight, setWeight] = useState(5);

  // Constants for impact calculation
  const CO2_SAVED_PER_KG = 1.44; // kg
  const HEAVY_METALS_DIVERTED_G_PER_KG = 80; // g
  const WATER_PROTECTED_L_PER_KG = 1200; // liters
  const ENERGY_SAVED_KWH_PER_KG = 1.8; // kWh

  const stats = [
    {
      label: 'CO2 Offset',
      value: (weight * CO2_SAVED_PER_KG).toFixed(2),
      unit: 'kg',
      icon: Leaf,
      color: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
    },
    {
      label: 'Toxic Metals Diverted',
      value: (weight * HEAVY_METALS_DIVERTED_G_PER_KG).toFixed(0),
      unit: 'g',
      icon: ShieldAlert,
      color: 'text-rose-500',
      bgColor: 'bg-rose-500/10',
    },
    {
      label: 'Water Resources Protected',
      value: (weight * WATER_PROTECTED_L_PER_KG).toLocaleString(),
      unit: 'Liters',
      icon: Droplets,
      color: 'text-sky-500',
      bgColor: 'bg-sky-500/10',
    },
    {
      label: 'Energy Conserved',
      value: (weight * ENERGY_SAVED_KWH_PER_KG).toFixed(1),
      unit: 'kWh',
      icon: Zap,
      color: 'text-amber-500',
      bgColor: 'bg-amber-500/10',
    },
  ];

  // Tree growth stages
  const treeStages = weight / 10; // 0 to 5 stages

  return (
    <div className="p-6 rounded-[2rem] glass-card border border-white/40 dark:border-slate-800/40 shadow-sm text-left h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h4 className="font-extrabold text-slate-800 dark:text-white text-base flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            <span>Interactive Eco-Impact Calculator</span>
          </h4>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
            See the real-world effect of your recycling
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Left Side: Tree Growth Visualization */}
        <div className="flex flex-col items-center justify-center p-6 rounded-3xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/60 relative overflow-hidden group">
          <div className="absolute top-4 left-4 flex items-center gap-1.5 opacity-60">
             <Trees className="w-4 h-4 text-emerald-500" />
             <span className="text-[9px] font-black uppercase tracking-tighter text-slate-500 dark:text-slate-400">Environmental Growth</span>
          </div>

          <div className="relative w-32 h-32 flex items-end justify-center">
            {/* The Tree Body */}
            <motion.div
              initial={false}
              animate={{ 
                scale: 0.5 + (weight / 30),
                y: - (weight / 2)
              }}
              className="text-emerald-500 relative z-10"
            >
              <Trees className="w-24 h-24 filter drop-shadow-[0_0_15px_rgba(16,185,129,0.4)]" />
              
              {/* Leaves sprouting animation */}
              <AnimatePresence>
                 {weight > 15 && (
                   <motion.div
                     initial={{ scale: 0, opacity: 0 }}
                     animate={{ scale: 1, opacity: 1 }}
                     className="absolute -top-4 -right-2 text-eco-400"
                   >
                     <Leaf className="w-6 h-6 fill-current" />
                   </motion.div>
                 )}
              </AnimatePresence>
            </motion.div>

            {/* Ground/Dirt */}
            <div className="absolute bottom-0 w-24 h-4 bg-slate-300 dark:bg-slate-800 rounded-full blur-[2px]"></div>
          </div>

          <div className="mt-4 text-center">
            <h6 className="text-xl font-black text-slate-800 dark:text-white leading-none">
              {(weight * 0.4).toFixed(1)} <span className="text-[10px] font-bold text-slate-400">Trees</span>
            </h6>
            <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest mt-1">Impact Offset Equivalent</p>
          </div>
        </div>

        {/* Right Side: Slider Control */}
        <div className="flex flex-col justify-center">
          <div className="flex items-center justify-between mb-4">
            <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest">
              Simulated Weight: <span className="text-emerald-500 text-sm ml-1">{weight} kg</span>
            </label>
          </div>
          
          <input
            type="range"
            min="1"
            max="50"
            value={weight}
            onChange={(e) => setWeight(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
          
          <div className="flex justify-between mt-2">
            <span className="text-[9px] font-black text-slate-400 uppercase">Seedling</span>
            <span className="text-[9px] font-black text-slate-400 uppercase">Forest</span>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3">
             {stats.slice(0, 2).map((stat, idx) => (
                <div key={idx} className="p-3 rounded-2xl bg-white/40 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/60">
                   <p className="text-[9px] font-black text-slate-400 uppercase mb-1">{stat.label}</p>
                   <p className={`text-sm font-black ${stat.color}`}>{stat.value} {stat.unit}</p>
                </div>
             ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-auto">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            className="p-3.5 rounded-2xl bg-white/40 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800/60 flex items-center gap-3"
          >
            <div className={`p-2 rounded-xl ${stat.bgColor} ${stat.color} shrink-0`}>
              <stat.icon className="w-3.5 h-3.5" />
            </div>
            <div className="text-left overflow-hidden">
              <p className="text-[8px] font-bold text-slate-400 uppercase leading-none mb-1 truncate">{stat.label}</p>
              <h5 className="text-sm font-black text-slate-800 dark:text-white leading-none truncate">
                {stat.value} <span className="text-[8px] opacity-60">{stat.unit}</span>
              </h5>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default EcoImpactCalculator;

