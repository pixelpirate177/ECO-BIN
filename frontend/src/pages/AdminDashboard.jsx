import React, { useEffect, useState } from 'react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import API from '../services/api.js';
import { 
  ShieldAlert, 
  Users, 
  Trash2, 
  Gift, 
  Plus, 
  MapPin, 
  Cpu, 
  Check, 
  AlertTriangle 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdminDashboard = () => {
  const { showToast } = useNotification();

  // Metrics state
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [bins, setBins] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [loading, setLoading] = useState(true);

  // Reward Form state
  const [rewardName, setRewardName] = useState('');
  const [description, setDescription] = useState('');
  const [requiredCredits, setRequiredCredits] = useState('');
  const [category, setCategory] = useState('canteen');
  const [icon, setIcon] = useState('Gift');
  const [stock, setStock] = useState('50');
  const [creatingReward, setCreatingReward] = useState(false);

  const fetchAdminData = async () => {
    try {
      const statsRes = await API.get('/admin/stats');
      setStats(statsRes.data);

      const usersRes = await API.get('/admin/users');
      setUsers(usersRes.data);

      const binsRes = await API.get('/bin');
      setBins(binsRes.data);

      const rewardsRes = await API.get('/users/rewards');
      setRewards(rewardsRes.data);

      setLoading(false);
    } catch (error) {
      console.error('Failed to load administrator desk stats:', error.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  // Promote / Demote user
  const handleToggleUserRole = async (userId, currentRole) => {
    const newRole = currentRole === 'admin' ? 'student' : 'admin';
    try {
      await API.put(`/admin/users/${userId}/role`, { role: newRole });
      showToast(`User role updated to ${newRole} successfully!`, 'success');
      await fetchAdminData();
    } catch (error) {
      showToast('Failed to modify user authorization role.', 'error');
    }
  };

  // Add a new reward
  const handleCreateReward = async (e) => {
    e.preventDefault();
    if (!rewardName || !description || !requiredCredits || !category) {
      showToast('Please fill out all reward fields', 'error');
      return;
    }

    setCreatingReward(true);
    try {
      const payload = {
        rewardName,
        description,
        requiredCredits: parseInt(requiredCredits),
        category,
        icon,
        stock: parseInt(stock) || 100
      };

      await API.post('/admin/rewards', payload);
      showToast('New campus reward catalog item created!', 'success');
      
      // Reset form
      setRewardName('');
      setDescription('');
      setRequiredCredits('');
      setStock('50');
      setIcon('Gift');
      
      // Reload rewards catalog
      await fetchAdminData();
    } catch (error) {
      console.error('Failed to add reward:', error);
      showToast(error.response?.data?.message || 'Create catalog item failed.', 'error');
    } finally {
      setCreatingReward(false);
    }
  };

  // Delete reward catalog item
  const handleDeleteReward = async (rewardId) => {
    try {
      await API.delete(`/admin/rewards/${rewardId}`);
      showToast('Reward item removed from database catalog.', 'info');
      await fetchAdminData();
    } catch (error) {
      showToast('Failed to remove reward item.', 'error');
    }
  };

  // Reset bin
  const handleResetBinFill = async (binId, codeId) => {
    try {
      await API.post(`/admin/bins/${binId}/reset`);
      showToast(`Bin ${codeId} capacity has been cleared.`, 'success');
      await fetchAdminData();
    } catch (error) {
      showToast('Bin reset action failed.', 'error');
    }
  };

  // Export CSV
  const handleExportCSV = async () => {
    try {
      showToast('Generating sustainability report...', 'info');
      const response = await API.get('/admin/export', { responseType: 'blob' });
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ecobin_sustainability_report_${new Date().getTime()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      
      showToast('Report downloaded successfully!', 'success');
    } catch (error) {
      showToast('Failed to export recycling report.', 'error');
    }
  };

  return (
    <DashboardLayout>
      {/* Header Panel */}
      <div className="text-left mb-8">
        <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
          Director <span className="text-gradient-cyan">Desk</span>
        </h2>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="mt-2 text-xs sm:text-sm font-semibold text-slate-400 dark:text-slate-500">
            Monitor cumulative eco aggregates, configure the active rewards catalog, promote students, and clear smart bins.
          </p>
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 dark:bg-slate-700 text-white text-xs font-bold hover:bg-slate-900 transition-all self-start sm:self-auto shadow-md"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>Export CSV Report</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="w-12 h-12 rounded-full border-4 border-eco-500/20 border-t-eco-500 animate-spin"></div>
        </div>
      ) : (
        <div className="flex flex-col gap-8 text-left">
          {/* Analytical summary card row */}
          {stats && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Total Users */}
              <div className="p-5 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-cyan-500/10 text-cyan-500">
                  <Users className="w-6 h-6" />
                </div>
                <div className="text-left leading-none">
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500">Active Students</span>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1.5">
                    {stats.summary.totalUsers}
                  </h3>
                </div>
              </div>

              {/* Total Waste weight */}
              <div className="p-5 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 text-emerald-500">
                  <Trash2 className="w-6 h-6" />
                </div>
                <div className="text-left leading-none">
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500">Aggregated Waste</span>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1.5">
                    {stats.summary.totalWasteCollected.toFixed(1)} kg
                  </h3>
                </div>
              </div>

              {/* Connected Bins */}
              <div className="p-5 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-amber-500/10 text-amber-500">
                  <Cpu className="w-6 h-6 animate-pulse" />
                </div>
                <div className="text-left leading-none">
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500">IoT Smart Stations</span>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1.5">
                    {stats.summary.totalBins}
                  </h3>
                </div>
              </div>

              {/* Vouchers Claimed */}
              <div className="p-5 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm flex items-center gap-4">
                <div className="p-3.5 rounded-2xl bg-indigo-500/10 text-indigo-500">
                  <Gift className="w-6 h-6" />
                </div>
                <div className="text-left leading-none">
                  <span className="text-xs font-bold text-slate-400 dark:text-slate-500">Vouchers Claimed</span>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-white mt-1.5">
                    {stats.summary.totalRedemptions}
                  </h3>
                </div>
              </div>
            </div>
          )}

          {/* Connected Bins Status Panel */}
          <div className="p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm">
            <h4 className="font-extrabold text-base text-slate-800 dark:text-white mb-6 flex items-center gap-2">
              <Cpu className="w-5 h-5 text-emerald-500 animate-pulse" />
              <span>Smart IoT Station Analytics</span>
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {bins.map((bin) => (
                <div 
                  key={bin._id}
                  className="p-4 rounded-2xl bg-white/40 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-850 flex items-center justify-between"
                >
                  <div className="text-left leading-none">
                    <h5 className="font-extrabold text-xs text-slate-800 dark:text-white uppercase">
                      {bin.binId}
                    </h5>
                    <p className="text-[10px] text-slate-400 mt-1 max-w-[140px] truncate">
                      {bin.location}
                    </p>
                    <div className="flex items-center gap-1.5 mt-3">
                      <span className="text-xs font-black text-slate-800 dark:text-white">
                        {bin.fillLevel}% Capacity
                      </span>
                      {bin.fillLevel >= 80 && (
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleResetBinFill(bin._id, bin.binId)}
                    disabled={bin.fillLevel === 0}
                    className={`px-3 py-2 rounded-xl text-[10px] font-bold shadow-sm active:scale-95 transition-all ${
                      bin.fillLevel === 0
                        ? 'bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-650 cursor-not-allowed border border-slate-200/40 dark:border-slate-800'
                        : 'bg-emerald-500 hover:bg-emerald-600 text-white font-black'
                    }`}
                  >
                    Empty
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Form to CREATE rewards Catalog */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* Create form */}
            <div className="lg:col-span-1 p-6 rounded-3xl glass-card border border-emerald-500/20 dark:border-slate-800/60 shadow-lg">
              <h4 className="font-extrabold text-sm text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-500" />
                <span>Create Reward catalog</span>
              </h4>

              <form onSubmit={handleCreateReward} className="flex flex-col gap-4 text-xs font-bold">
                {/* Reward Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                    Reward Voucher Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bookstore $15 Discount Pass"
                    value={rewardName}
                    onChange={(e) => setRewardName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-xs font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                    Description Details
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Explain reward terms, location, and conditions."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-xs font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white resize-none"
                  />
                </div>

                {/* Row: Costs & stock */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                      Required Credits
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 50"
                      value={requiredCredits}
                      onChange={(e) => setRequiredCredits(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-xs font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                      Stock Level
                    </label>
                    <input
                      type="number"
                      placeholder="e.g. 100"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-xs font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
                    />
                  </div>
                </div>

                {/* Row: category & icon */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                      Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold focus:outline-none focus:border-eco-500 transition-colors dark:text-white"
                    >
                      <option value="canteen">Canteen</option>
                      <option value="bookstore">Bookstore</option>
                      <option value="printing">Printing</option>
                      <option value="gym">Gym & Fitness</option>
                      <option value="events">Events</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                      Lucide Icon
                    </label>
                    <select
                      value={icon}
                      onChange={(e) => setIcon(e.target.value)}
                      className="w-full px-3 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold focus:outline-none focus:border-eco-500 transition-colors dark:text-white"
                    >
                      <option value="Gift">Gift (Default)</option>
                      <option value="Coffee">Coffee</option>
                      <option value="BookOpen">BookOpen</option>
                      <option value="Printer">Printer</option>
                      <option value="Dumbbell">Dumbbell</option>
                      <option value="Music">Music</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={creatingReward}
                  className="mt-2 flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-slate-800 dark:bg-slate-700 hover:bg-slate-900 dark:hover:bg-slate-650 text-white font-extrabold shadow active:scale-98 transition-all disabled:opacity-50"
                >
                  {creatingReward ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Add to Database</span>
                    </>
                  )}
                </button>
              </form>
            </div>

            {/* List of existing rewards to Delete */}
            <div className="lg:col-span-2 p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm">
              <h4 className="font-extrabold text-sm text-slate-800 dark:text-white mb-4">
                Active Catalog Catalog Items ({rewards.length})
              </h4>

              <div className="flex flex-col gap-2.5 max-h-[440px] overflow-y-auto pr-1">
                {rewards.map((reward) => (
                  <div 
                    key={reward._id}
                    className="p-3.5 rounded-2xl bg-white/40 dark:bg-slate-900/30 border border-slate-200/50 dark:border-slate-850 flex items-center justify-between"
                  >
                    <div className="text-left leading-tight">
                      <h5 className="font-extrabold text-xs text-slate-800 dark:text-white">
                        {reward.rewardName}
                      </h5>
                      <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1 uppercase font-bold tracking-wider">
                        {reward.category} • Cost: {reward.requiredCredits} • Stock: {reward.stock}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDeleteReward(reward._id)}
                      className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 border border-rose-500/10 transition-colors"
                      title="Delete Catalog Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Student Roster Roles Elevator Panel */}
          <div className="p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm text-left">
            <h4 className="font-extrabold text-base text-slate-800 dark:text-white mb-6">
              User Accounts Administration
            </h4>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-slate-200/50 dark:border-slate-800/50 text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest text-left">
                    <th className="pb-4">Name</th>
                    <th className="pb-4">Email Address</th>
                    <th className="pb-4 text-center">Role Authority</th>
                    <th className="pb-4 text-center">Green Credits</th>
                    <th className="pb-4 text-center">Total Recycled</th>
                    <th className="pb-4 text-right">Administrative Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100/50 dark:divide-slate-800/30">
                  {users.map((student) => (
                    <tr key={student._id} className="hover:bg-slate-500/5 dark:hover:bg-slate-900/10 transition-colors text-xs font-semibold text-slate-600 dark:text-slate-350">
                      <td className="py-3.5 font-bold text-slate-800 dark:text-white">{student.name}</td>
                      <td className="py-3.5 font-bold">{student.email}</td>
                      <td className="py-3.5 text-center">
                        <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider ${
                          student.role === 'admin' 
                            ? 'bg-rose-500/10 text-rose-500' 
                            : 'bg-emerald-500/10 text-emerald-500'
                        }`}>
                          {student.role}
                        </span>
                      </td>
                      <td className="py-3.5 text-center font-extrabold">{student.greenCredits}</td>
                      <td className="py-3.5 text-center font-extrabold">{student.totalWaste.toFixed(2)} kg</td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={() => handleToggleUserRole(student._id, student.role)}
                          className={`px-3 py-1.5 rounded-lg text-[9px] font-extrabold uppercase shadow-sm border transition-all ${
                            student.role === 'admin'
                              ? 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                              : 'bg-rose-500 hover:bg-rose-600 border-rose-500/10 text-white shadow-rose-500/10'
                          }`}
                        >
                          {student.role === 'admin' ? 'Demote to Student' : 'Elevate to Admin'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
