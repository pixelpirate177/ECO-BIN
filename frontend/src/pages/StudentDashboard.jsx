import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import API from '../services/api.js';
import { 
  Award, 
  Trash2, 
  Sparkles, 
  Zap, 
  Plus, 
  Cpu, 
  Clock, 
  Flame, 
  Compass,
  Scan,
  CircleDollarSign
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import QRScanner from '../components/QRScanner.jsx';
import EcoImpactCalculator from '../components/EcoImpactCalculator.jsx';
import EcoMascot from '../components/EcoMascot.jsx';

const StudentDashboard = () => {
  const { user, fetchProfile } = useAuth();
  const { showToast } = useNotification();

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [selectedSimItem, setSelectedSimItem] = useState('battery');
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  
  // Animation States
  const [mascotState, setMascotState] = useState('idle');
  const [mascotMsg, setMascotMsg] = useState('');
  const [showCoinAnimation, setShowCoinAnimation] = useState(false);
  const [earnedCredits, setEarnedCredits] = useState(0);

  // Fetch recent student history
  const fetchDashboardData = async () => {
    try {
      const { data } = await API.get('/users/history');
      setHistory(data.slice(0, 5)); // show last 5
      setLoadingHistory(false);
    } catch (error) {
      console.error('Failed to load dashboard statistics:', error.message);
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // ESP32 Webhook simulator
  const handleSimulateDisposal = async () => {
    if (!user) return;
    setSimulating(true);
    setMascotState('idle');
    setMascotMsg('Analyzing hardware telemetry...');

    setTimeout(async () => {
      try {
        const payload = {
          userId: user._id,
          itemType: selectedSimItem,
          validWaste: true,
          binId: 'BIN-MAIN-LOBBY',
        };

        const config = {
          headers: {
            'x-api-key': 'ecobin_secure_esp32_iot_key_2026', // physical IoT key
          },
        };

        const { data } = await API.post('/bin/dispose', payload, config);

        if (data.success) {
          // Trigger Cool Animations
          setEarnedCredits(data.creditsEarned);
          setShowCoinAnimation(true);
          setMascotState('cheering');
          setMascotMsg(`Amazing! +${data.creditsEarned} Credits secured.`);
          
          setTimeout(() => {
            setShowCoinAnimation(false);
            setMascotState('happy');
            setMascotMsg('Circular economy updated!');
          }, 3000);

          showToast(`ESP32 sensor verified! Disposed: ${selectedSimItem}. +${data.creditsEarned} Credits awarded!`, 'success');
          // Reload user profile for credits balance update
          await fetchProfile();
          // Reload history list
          await fetchDashboardData();
        }
      } catch (error) {
        console.error('Simulation Failed:', error);
        setMascotState('idle');
        setMascotMsg('Disposal rejected. Sensor error.');
        showToast(error.response?.data?.message || 'ESP32 disposal injection aborted.', 'error');
      } finally {
        setSimulating(false);
      }
    }, 1800);
  };

  const handleScanSuccess = (binId) => {
    setIsScannerOpen(false);
    showToast(`Successfully authenticated at ${binId}. Ready for disposal!`, 'success');
  };

  // Eco impact calculations
  const totalWeight = user?.totalWaste || 0;
  const co2Avoided = (totalWeight * 1.45).toFixed(2); // 1.45kg CO2 avoided per kg of recycled e-waste
  const toxicChemicalsDiverted = (totalWeight * 0.08 * 1000).toFixed(0); // 8% heavy metals in e-waste (g)

  // Chart data formatting
  const chartData = [
    { name: 'Mon', weight: 0.1 },
    { name: 'Tue', weight: 0.4 },
    { name: 'Wed', weight: 0.25 },
    { name: 'Thu', weight: 0.8 },
    { name: 'Fri', weight: 0.3 },
    { name: 'Sat', weight: 0.5 },
    { name: 'Sun', weight: 0.2 },
  ];

  // Dynamic values added for visual density if the user has recorded history
  if (history.length > 0) {
    // Add real weight trends over last 5 days
    chartData[6].weight = history[0]?.weight || 0.2;
    if (history[1]) chartData[5].weight = history[1]?.weight || 0.1;
    if (history[2]) chartData[4].weight = history[2]?.weight || 0.3;
  }

  // Waste breakdown data
  const pieData = [
    { name: 'Batteries', value: 30, color: '#10b981' },
    { name: 'Phones', value: 20, color: '#06b6d4' },
    { name: 'Cables', value: 40, color: '#f59e0b' },
    { name: 'Laptops', value: 10, color: '#3b82f6' },
  ];

  const BADGE_LIST = [
    { name: 'Eco Starter', desc: 'Registered in EcoBin circular economy.', unlocked: true },
    { name: 'Waste Warrior', desc: 'Recycled over 2.0 kg of university electronic scrap.', unlocked: totalWeight >= 2.0 },
    { name: 'Eco Master', desc: 'Recycled over 5.0 kg of university electronic scrap.', unlocked: totalWeight >= 5.0 },
    { name: 'Planet Guardian', desc: 'Recycled over 10.0 kg of university electronic scrap.', unlocked: totalWeight >= 10.0 },
  ];

  return (
    <DashboardLayout>
      {/* QR Scanner Component */}
      <QRScanner 
        isOpen={isScannerOpen} 
        onClose={() => setIsScannerOpen(false)} 
        onScanSuccess={handleScanSuccess} 
      />

      {/* IoT Data Transmission Overlay */}
      <AnimatePresence>
        {simulating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 backdrop-blur-sm pointer-events-none"
          >
            <div className="flex flex-col items-center gap-6">
              <div className="relative">
                <motion.div
                  animate={{ scale: [1, 1.2, 1], rotate: [0, 360] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="p-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-500 shadow-[0_0_40px_rgba(16,185,129,0.3)]"
                >
                  <Cpu className="w-12 h-12" />
                </motion.div>
                
                {/* Simulated Data Packets */}
                {[0, 1, 2, 3].map((i) => (
                  <motion.div
                    key={i}
                    initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                    animate={{ 
                      x: [0, (i % 2 === 0 ? 100 : -100) * Math.random()], 
                      y: [0, (i < 2 ? 100 : -100) * Math.random()],
                      scale: [0, 1, 0],
                      opacity: [0, 1, 0]
                    }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4 }}
                    className="absolute top-1/2 left-1/2 w-2 h-2 rounded-full bg-emerald-400"
                  />
                ))}
              </div>
              <div className="text-center">
                <h3 className="text-xl font-black text-white tracking-widest uppercase">IoT Payload Injected</h3>
                <p className="text-emerald-400 text-xs font-bold mt-2 animate-pulse">Encrypting & Transmitting JWT Telemetry...</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Coin Drop / Reward Animation */}
        {showCoinAnimation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] flex items-center justify-center pointer-events-none"
          >
            <div className="relative flex flex-col items-center">
              {/* Floating +Credits text */}
              <motion.div
                initial={{ y: 0, opacity: 0, scale: 0.5 }}
                animate={{ y: -150, opacity: [0, 1, 1, 0], scale: [0.5, 1.5, 1.5, 1] }}
                transition={{ duration: 2, ease: "easeOut" }}
                className="absolute text-4xl font-black text-emerald-500 drop-shadow-[0_0_10px_rgba(16,185,129,0.5)] flex items-center gap-2"
              >
                <Plus className="w-8 h-8" />
                <span>{earnedCredits}</span>
                <Zap className="w-8 h-8 fill-current" />
              </motion.div>

              {/* Falling Coins */}
              {[...Array(8)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: -400, x: (i - 4) * 40, opacity: 0, rotate: 0 }}
                  animate={{ 
                    y: 600, 
                    x: (i - 4) * 60 + (Math.random() * 40 - 20),
                    opacity: [0, 1, 1, 0],
                    rotate: 720
                  }}
                  transition={{ 
                    duration: 1.5 + Math.random(), 
                    delay: i * 0.1,
                    ease: "circIn"
                  }}
                  className="absolute text-amber-400"
                >
                  <CircleDollarSign className="w-10 h-10 fill-amber-400/20" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Banner Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
            Ecosystem <span className="text-gradient-eco">Dashboard</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm font-semibold text-slate-400 dark:text-slate-500">
            Monitor credits, calculate ecological footprint, and simulate e-waste deposits.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Mascot Integration */}
          <div className="hidden lg:block mr-4 transform scale-75 origin-bottom">
            <EcoMascot state={mascotState} message={mascotMsg} />
          </div>

          {/* QR Scanner Trigger */}
          <button
            onClick={() => setIsScannerOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold hover:shadow-md transition-all active:scale-95"
          >
            <Scan className="w-4 h-4 text-emerald-500" />
            <span>Scan Bin QR</span>
          </button>

          {/* Dynamic Credit counter badge */}
          <div className="flex items-center gap-2 p-1.5 px-3 rounded-2xl glass-card border border-emerald-500/10 self-start shadow-sm">
            <Zap className="w-5 h-5 text-emerald-500 animate-pulse" />
            <div className="text-left leading-none">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Balance</span>
              <p className="text-base font-extrabold text-slate-800 dark:text-emerald-300 mt-0.5">
                {user?.greenCredits || 0} Credits
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {/* Total Credits */}
        <div className="p-5 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-500">
            <Award className="w-6 h-6" />
          </div>
          <div className="text-left leading-none">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">Green Credits Earned</span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1.5">
              {user?.greenCredits || 0}
            </h3>
          </div>
        </div>

        {/* Waste Recycled */}
        <div className="p-5 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-cyan-500/10 text-cyan-500">
            <Trash2 className="w-6 h-6" />
          </div>
          <div className="text-left leading-none">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">E-Waste Weight Recycled</span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1.5">
              {totalWeight.toFixed(2)} kg
            </h3>
          </div>
        </div>

        {/* Footprint avoiding */}
        <div className="p-5 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-amber-500/10 text-amber-500">
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="text-left leading-none">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">CO2 Emissions Avoided</span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1.5">
              {co2Avoided} kg
            </h3>
          </div>
        </div>

        {/* Toxins Diverted */}
        <div className="p-5 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm flex items-center gap-4">
          <div className="p-3.5 rounded-2xl bg-blue-500/10 text-blue-500">
            <Flame className="w-6 h-6" />
          </div>
          <div className="text-left leading-none">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500">Toxic Chemicals Diverted</span>
            <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1.5">
              {toxicChemicalsDiverted} g
            </h3>
          </div>
        </div>
      </div>

      {/* Main Row: Charts and simulated IoT panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Weekly recycling line chart */}
        <div className="lg:col-span-2 p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm text-left">
          <h4 className="font-extrabold text-slate-800 dark:text-white text-base">
            Recycling Activity Trend
          </h4>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-0.5">
            Recycled e-waste weight in kg over active periods
          </p>

          <div className="h-64 mt-6">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} unit="kg" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.9)', 
                    border: '1px solid rgba(226, 232, 240, 0.5)',
                    borderRadius: '16px',
                    fontSize: '12px',
                    fontWeight: '600'
                  }} 
                />
                <Area type="monotone" dataKey="weight" name="Recycled Weight" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorWeight)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* ESP32 Proximity hardware seeder panel */}
        <div className="p-6 rounded-3xl glass-card border border-emerald-500/20 dark:border-slate-800/60 shadow-lg text-left flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <Cpu className="w-5 h-5 animate-pulse" />
              <h4 className="font-extrabold text-base text-slate-800 dark:text-white">
                ESP32 IoT Simulator
              </h4>
            </div>
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 leading-relaxed mt-2">
              Inject a mock hardware signal from our smart physical EcoBin! Simulates an ultrasonic sensor validating electronic waste drops.
            </p>

            {/* Selector list */}
            <div className="flex flex-col gap-2 mt-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Select Waste Item Category
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'battery', label: 'Battery (+15)' },
                  { id: 'cable', label: 'Cable (+25)' },
                  { id: 'phone', label: 'Phone (+100)' },
                  { id: 'laptop', label: 'Laptop (+250)' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedSimItem(item.id)}
                    className={`py-2 px-3 text-xs rounded-xl font-bold border transition-all ${
                      selectedSimItem === item.id
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleSimulateDisposal}
            disabled={simulating}
            className="mt-6 flex items-center justify-center gap-2 w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-eco-600 text-white font-extrabold shadow-md shadow-emerald-500/20 active:scale-98 transition-all text-xs disabled:opacity-50"
          >
            {simulating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Ultrasonic Scanning...</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span>Simulate IoT Waste Drop</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Row 2: Recent Disposal logs and Achievement Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Eco Impact Calculator */}
        <div className="lg:col-span-1">
          <EcoImpactCalculator />
        </div>

        {/* Recent logs */}
        <div className="lg:col-span-2 p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm text-left">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-slate-400" />
            <h4 className="font-extrabold text-base text-slate-800 dark:text-white">
              Recent Disposal Activity
            </h4>
          </div>

          {loadingHistory ? (
            <div className="flex justify-center py-10">
              <div className="w-8 h-8 rounded-full border-4 border-eco-500/20 border-t-eco-500 animate-spin"></div>
            </div>
          ) : history.length === 0 ? (
            <div className="py-12 text-center text-xs font-bold text-slate-400">
              No disposal events recorded. Use the IoT simulator above to perform your first drop!
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {history.map((log) => (
                <div 
                  key={log._id} 
                  className="p-3 rounded-2xl bg-white/40 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between shadow-sm hover:scale-101 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold text-xs uppercase select-none">
                      {log.itemType.substring(0, 3)}
                    </div>
                    <div className="text-left leading-none">
                      <h5 className="font-bold text-sm text-slate-800 dark:text-white capitalize">
                        {log.itemType} Drop
                      </h5>
                      <span className="text-[10px] text-slate-400 font-semibold mt-1 inline-block">
                        {new Date(log.timestamp).toLocaleDateString(undefined, { 
                          month: 'short', 
                          day: 'numeric', 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </span>
                    </div>
                  </div>

                  <div className="text-right leading-none">
                    <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                      +{log.creditsEarned}
                    </span>
                    <p className="text-[8px] text-slate-400 font-bold uppercase tracking-widest mt-0.5">
                      Credits Awarded
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 3: Achievement Badges */}
      <div className="mt-6 p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm text-left">
          <div className="flex items-center gap-2 mb-6">
            <Compass className="w-5 h-5 text-amber-500" />
            <h4 className="font-extrabold text-base text-slate-800 dark:text-white">
              Green Milestones & Achievements
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {BADGE_LIST.map((badge, idx) => (
              <div 
                key={idx}
                className={`p-4 rounded-2xl border flex items-center gap-4 transition-all ${
                  badge.unlocked
                    ? 'bg-gradient-to-r from-emerald-500/10 to-eco-500/5 border-emerald-500/20 text-slate-800 dark:text-white shadow-sm'
                    : 'bg-slate-100/30 dark:bg-slate-900/10 border-slate-200/50 dark:border-slate-800/50 text-slate-400 dark:text-slate-600 opacity-60'
                }`}
              >
                <div className={`p-3 rounded-xl ${
                  badge.unlocked 
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/10' 
                    : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                }`}>
                  <Award className="w-6 h-6" />
                </div>
                <div className="text-left leading-tight">
                  <h5 className="font-bold text-xs">
                    {badge.name}
                  </h5>
                  <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 mt-1 leading-tight">
                    {badge.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
    </DashboardLayout>
  );
};

export default StudentDashboard;
