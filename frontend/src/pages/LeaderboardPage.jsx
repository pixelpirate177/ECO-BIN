import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import API from '../services/api.js';
import { Trophy, Medal, Search, Flame, Crown, Leaf } from 'lucide-react';
import { motion } from 'framer-motion';

const LeaderboardPage = () => {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data } = await API.get('/users/leaderboard');
        setLeaders(data);
        setLoading(false);
      } catch (error) {
        console.error('Failed to load leaderboard:', error.message);
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, []);

  const filteredLeaders = leaders.filter(student =>
    student.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Divide into podium and listings
  const topThree = filteredLeaders.slice(0, 3);
  const remainingList = filteredLeaders.slice(3);

  // Top-3 podium rank ordering: Silver (2nd), Gold (1st), Bronze (3rd) for proper visual alignment
  const visualPodium = [];
  if (topThree[1]) visualPodium.push({ ...topThree[1], rank: 2, height: 'h-40', color: 'border-slate-300 dark:border-slate-600', medal: 'text-slate-400', glow: 'shadow-slate-400/5' });
  if (topThree[0]) visualPodium.push({ ...topThree[0], rank: 1, height: 'h-52', color: 'border-amber-400 dark:border-amber-600', medal: 'text-amber-500', glow: 'shadow-amber-500/10' });
  if (topThree[2]) visualPodium.push({ ...topThree[2], rank: 3, height: 'h-32', color: 'border-amber-600 dark:border-amber-800', medal: 'text-amber-700', glow: 'shadow-amber-700/5' });

  return (
    <DashboardLayout>
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="text-left">
          <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
            Campus <span className="text-gradient-eco">Leaderboard</span>
          </h2>
          <p className="mt-2 text-xs sm:text-sm font-semibold text-slate-400 dark:text-slate-500">
            Compete with other campus residences and peers to claim the crown of the ultimate Eco Recycler!
          </p>
        </div>

        {/* Search Panel */}
        <div className="relative w-full md:max-w-xs self-start">
          <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            placeholder="Search recyclers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/20 text-xs font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
          />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="w-12 h-12 rounded-full border-4 border-eco-500/20 border-t-eco-500 animate-spin"></div>
        </div>
      ) : leaders.length === 0 ? (
        <div className="py-20 text-center glass-card rounded-3xl border border-white/40 dark:border-slate-800/40 shadow-sm">
          <Trophy className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-4" />
          <h5 className="font-bold text-sm text-slate-500">Leaderboard is empty</h5>
          <p className="mt-1 text-xs text-slate-400 max-w-xs mx-auto leading-relaxed">
            Be the first student to register an e-waste drop and claim the #1 spot on campus!
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-8">
          {/* Top-3 Podium Visual Section */}
          {visualPodium.length > 0 && searchTerm === '' && (
            <div className="flex justify-center items-end gap-3 sm:gap-6 mt-4 pb-2">
              {visualPodium.map((student) => (
                <motion.div
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 80, delay: student.rank * 0.1 }}
                  key={student._id}
                  className="flex flex-col items-center w-28 sm:w-36"
                >
                  {/* Avatar Icon Bubble */}
                  <div className="relative mb-3 flex flex-col items-center">
                    {student.rank === 1 && (
                      <Crown className="w-6 h-6 text-amber-500 absolute -top-5 drop-shadow animate-bounce" />
                    )}
                    <div className={`w-12 sm:w-16 h-12 sm:h-16 rounded-full bg-gradient-to-tr from-emerald-500 to-eco-400 text-white font-black flex items-center justify-center text-base sm:text-2xl shadow-lg border-2 ${student.color}`}>
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="absolute -bottom-1 px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 text-[10px] font-extrabold shadow border border-slate-200/50 dark:border-slate-700">
                      Rank {student.rank}
                    </span>
                  </div>

                  {/* Podium Stand block */}
                  <div className={`w-full ${student.height} rounded-t-3xl glass-card border border-white/60 dark:border-slate-800/80 p-4 text-center flex flex-col justify-end shadow-xl ${student.glow}`}>
                    <h4 className="font-extrabold text-xs sm:text-sm text-slate-800 dark:text-white truncate w-full px-1">
                      {student.name}
                    </h4>
                    <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 mt-1 uppercase tracking-wider block">
                      Credits
                    </span>
                    <h5 className="text-sm sm:text-base font-black text-emerald-600 dark:text-emerald-400">
                      {student.greenCredits}
                    </h5>
                    <p className="text-[9px] font-bold text-slate-400/80 uppercase tracking-widest mt-1 block">
                      {student.totalWaste.toFixed(1)} kg
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          {/* Standard Listings Ranks (Ranks 4-20) */}
          <div className="p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm text-left">
            <h4 className="font-extrabold text-base text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <Crown className="w-5 h-5 text-emerald-500" />
              <span>Campus Recyclers Listings</span>
            </h4>

            <div className="flex flex-col gap-2">
              {/* Header row */}
              <div className="hidden sm:flex items-center gap-4 p-3 px-4 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider border-b border-slate-200/50 dark:border-slate-800/50">
                <span className="w-8 shrink-0 text-center">Rank</span>
                <span className="flex-1 text-left">Student Recycler</span>
                <span className="w-48 shrink-0 text-left">Active Milestones</span>
                <span className="w-24 shrink-0 text-center">Total Waste</span>
                <span className="w-24 shrink-0 text-right">Green Credits</span>
              </div>

              {/* Listings */}
              {(searchTerm !== '' ? filteredLeaders : remainingList).map((student, idx) => {
                const actualRank = searchTerm !== '' ? idx + 1 : idx + 4;
                return (
                  <div
                    key={student._id}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-4 rounded-2xl bg-white/40 dark:bg-slate-900/20 border border-slate-200/45 dark:border-slate-800/40 hover:scale-1005 transition-all shadow-sm"
                  >
                    {/* Rank Indicator */}
                    <div className="flex items-center justify-between sm:justify-start gap-4">
                      <span className="w-8 shrink-0 text-center text-xs font-black text-slate-400 dark:text-slate-500 bg-slate-100 dark:bg-slate-800/50 p-1.5 rounded-lg">
                        #{actualRank}
                      </span>
                      <div className="sm:hidden text-right">
                        <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                          {student.greenCredits} Credits
                        </span>
                      </div>
                    </div>

                    {/* Recycler name */}
                    <div className="flex-1 text-left flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-600 font-bold flex items-center justify-center text-xs">
                        {student.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="leading-tight">
                        <h5 className="font-bold text-xs sm:text-sm text-slate-800 dark:text-white">
                          {student.name}
                        </h5>
                        <p className="sm:hidden text-[9px] text-slate-400 mt-1 uppercase font-bold tracking-wider">
                          Waste drops: {student.totalWaste.toFixed(1)} kg
                        </p>
                      </div>
                    </div>

                    {/* Active Milestones / Badges */}
                    <div className="w-full sm:w-48 shrink-0 text-left flex flex-wrap gap-1 mt-1 sm:mt-0">
                      {student.badges.slice(0, 2).map((badge, bidx) => (
                        <span 
                          key={bidx}
                          className="px-2 py-0.5 rounded-lg bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/15 text-[8px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest"
                        >
                          {badge}
                        </span>
                      ))}
                      {student.badges.length === 0 && (
                        <span className="text-[10px] text-slate-400 italic font-semibold">No badges</span>
                      )}
                    </div>

                    {/* Total Waste (Desktop) */}
                    <div className="hidden sm:block w-24 shrink-0 text-center text-xs font-extrabold text-slate-500 dark:text-slate-400">
                      {student.totalWaste.toFixed(2)} kg
                    </div>

                    {/* Green Credits (Desktop) */}
                    <div className="hidden sm:block w-24 shrink-0 text-right text-sm font-black text-slate-800 dark:text-emerald-300">
                      {student.greenCredits}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default LeaderboardPage;
