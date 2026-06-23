import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import API from '../services/api.js';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Gift, 
  Coffee, 
  BookOpen, 
  Printer, 
  Dumbbell, 
  Music, 
  Tag, 
  Clock, 
  Copy, 
  Check, 
  Lock 
} from 'lucide-react';

const RewardsPage = () => {
  const { user, fetchProfile } = useAuth();
  const { showToast } = useNotification();

  const [rewards, setRewards] = useState([]);
  const [redeemed, setRedeemed] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('catalog'); // 'catalog' or 'history'
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [copiedId, setCopiedId] = useState('');

  const fetchRewardsData = async () => {
    try {
      const rewardsRes = await API.get('/users/rewards');
      setRewards(rewardsRes.data);

      const redeemedRes = await API.get('/users/redeemed-rewards');
      setRedeemed(redeemedRes.data);

      setLoading(false);
    } catch (error) {
      console.error('Failed to retrieve reward catalog:', error.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRewardsData();
  }, []);

  const handleRedeem = async (rewardId) => {
    try {
      const { data } = await API.post('/users/redeem', { rewardId });
      showToast(data.message, 'success');
      
      // Reload profile credits & refresh reward balances
      await fetchProfile();
      await fetchRewardsData();

      // Automatically shift to History tab to see their coupon code!
      setActiveTab('history');
    } catch (error) {
      console.error('Failed to claim reward:', error);
      showToast(error.response?.data?.message || 'Redemption request failed.', 'error');
    }
  };

  const handleCopyCode = (code, id) => {
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    showToast(`Voucher code ${code} copied to clipboard!`, 'info');
    setTimeout(() => setCopiedId(''), 2000);
  };

  // Maps Lucide React icons dynamically
  const getIcon = (iconName) => {
    switch (iconName) {
      case 'Coffee':
        return <Coffee className="w-6 h-6" />;
      case 'BookOpen':
        return <BookOpen className="w-6 h-6" />;
      case 'Printer':
        return <Printer className="w-6 h-6" />;
      case 'Dumbbell':
        return <Dumbbell className="w-6 h-6" />;
      case 'Music':
        return <Music className="w-6 h-6" />;
      case 'Gift':
      default:
        return <Gift className="w-6 h-6" />;
    }
  };

  const categories = [
    { id: 'all', label: 'All Benefits' },
    { id: 'canteen', label: 'Canteen' },
    { id: 'bookstore', label: 'Bookstore' },
    { id: 'printing', label: 'Printing' },
    { id: 'gym', label: 'Gym & Fitness' },
    { id: 'events', label: 'Student Events' },
  ];

  const filteredRewards = selectedCategory === 'all' 
    ? rewards 
    : rewards.filter(r => r.category === selectedCategory);

  return (
    <DashboardLayout>
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
            Campus <span className="text-gradient-eco">Rewards Store</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm font-semibold text-slate-400 dark:text-slate-500">
            Redeem accumulated Green Credits for cafeteria vouchers, bookstore codes, printing and gym passes.
          </p>
        </div>

        {/* Tab switchers */}
        <div className="flex bg-slate-200/50 dark:bg-slate-900/50 p-1.5 rounded-2xl border border-slate-200/20 shadow-sm self-start">
          <button
            onClick={() => setActiveTab('catalog')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'catalog'
                ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Vouchers Catalog
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'history'
                ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            My Claims Log ({redeemed.length})
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="w-12 h-12 rounded-full border-4 border-eco-500/20 border-t-eco-500 animate-spin"></div>
        </div>
      ) : activeTab === 'catalog' ? (
        /* CATALOG VIEW */
        <div className="text-left">
          {/* Category Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 border transition-all ${
                  selectedCategory === cat.id
                    ? 'border-emerald-500 bg-emerald-500 text-white shadow-md shadow-emerald-500/10'
                    : 'border-slate-200 dark:border-slate-800/80 bg-white/40 dark:bg-slate-900/20 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {filteredRewards.length === 0 ? (
            <div className="py-20 text-center text-xs font-bold text-slate-400">
              No rewards available in this category. Check back later!
            </div>
          ) : (
            /* Rewards Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
              <AnimatePresence>
                {filteredRewards.map((reward) => {
                  const locked = user ? user.greenCredits < reward.requiredCredits : true;
                  return (
                    <motion.div
                      layout
                      initial={{ scale: 0.95, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: 0.95, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      key={reward._id}
                      className={`p-6 rounded-3xl border glass-card flex flex-col justify-between shadow-sm relative overflow-hidden transition-all ${
                        locked 
                          ? 'opacity-85'
                          : 'hover:shadow-md hover:scale-101 border-white/60 dark:border-slate-800/80'
                      }`}
                    >
                      {/* Ambient light overlay for locked status */}
                      {locked && (
                        <div className="absolute inset-0 bg-slate-950/5 dark:bg-slate-950/20 pointer-events-none z-0"></div>
                      )}

                      <div className="relative z-10 text-left">
                        {/* Upper row: icon & required credits cost */}
                        <div className="flex items-center justify-between mb-4">
                          <div className={`p-3 rounded-2xl shadow-sm ${
                            locked 
                              ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600' 
                              : 'bg-emerald-500/10 text-emerald-500'
                          }`}>
                            {getIcon(reward.icon)}
                          </div>
                          
                          <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/50">
                            <Tag className="w-3.5 h-3.5 text-slate-400" />
                            <span className={`text-xs font-black ${locked ? 'text-slate-400 dark:text-slate-600' : 'text-slate-800 dark:text-emerald-300'}`}>
                              {reward.requiredCredits} Credits
                            </span>
                          </div>
                        </div>

                        {/* Title & Desc */}
                        <h4 className="text-base font-extrabold text-slate-800 dark:text-white truncate">
                          {reward.rewardName}
                        </h4>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold min-h-[48px]">
                          {reward.description}
                        </p>
                      </div>

                      {/* Lower row: Stock level & Redeem trigger button */}
                      <div className="flex items-center justify-between mt-6 border-t border-slate-200/50 dark:border-slate-800/50 pt-4 relative z-10 text-left">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none">
                          Stock: <span className="font-extrabold text-slate-700 dark:text-slate-300">{reward.stock} Left</span>
                        </span>

                        <button
                          onClick={() => handleRedeem(reward._id)}
                          disabled={locked || reward.stock <= 0}
                          className={`flex items-center gap-1.5 px-4.5 py-2.5 rounded-xl text-xs font-extrabold shadow-sm active:scale-98 transition-all ${
                            locked
                              ? 'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-600 border border-slate-200/40 dark:border-slate-800 cursor-not-allowed'
                              : 'bg-gradient-to-r from-emerald-500 to-eco-600 text-white hover:shadow-md shadow-emerald-500/10'
                          }`}
                        >
                          {locked ? (
                            <>
                              <Lock className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600" />
                              <span>Locked</span>
                            </>
                          ) : (
                            <>
                              <Gift className="w-3.5 h-3.5" />
                              <span>Redeem</span>
                            </>
                          )}
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      ) : (
        /* REDEEMED LOGS VIEW */
        <div className="text-left">
          {redeemed.length === 0 ? (
            <div className="py-20 text-center glass-card rounded-3xl border border-white/40 dark:border-slate-800/40 shadow-sm">
              <Clock className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
              <h5 className="font-bold text-sm text-slate-500">No vouchers claimed yet</h5>
              <p className="mt-1 text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
                Unlock campus perks by recycling items and exchanging your credits in the Vouchers Catalog!
              </p>
            </div>
          ) : (
            /* Redeemed history table/cards */
            <div className="flex flex-col gap-4">
              {redeemed.map((claim) => (
                <div
                  key={claim._id}
                  className="p-5 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 text-left">
                    <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-500 shrink-0">
                      {getIcon(claim.rewardId?.icon)}
                    </div>
                    <div className="leading-tight">
                      <h4 className="font-extrabold text-slate-800 dark:text-white text-sm">
                        {claim.rewardId?.rewardName || 'Campus Benefit'}
                      </h4>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1">
                        Spent {claim.creditsSpent} Credits • Claimed on{' '}
                        {new Date(claim.redeemedAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>

                  {/* Voucher code visual card */}
                  <div className="flex items-center gap-3 self-start md:self-auto bg-slate-950/5 dark:bg-slate-950/40 px-4 py-2.5 rounded-2xl border border-slate-200/50 dark:border-slate-800/50">
                    <div className="text-left leading-none">
                      <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                        Voucher Verification Code
                      </span>
                      <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 tracking-wider uppercase mt-1">
                        {claim.code}
                      </p>
                    </div>
                    
                    <button
                      onClick={() => handleCopyCode(claim.code, claim._id)}
                      className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 text-slate-500 dark:text-slate-400 transition-colors"
                      title="Copy Voucher Code"
                    >
                      {copiedId === claim._id ? (
                        <Check className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default RewardsPage;
