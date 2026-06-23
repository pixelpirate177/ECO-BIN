import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import { User, Mail, Lock, Shield, Award, Trash2, QrCode, Download } from 'lucide-react';
import { motion } from 'framer-motion';

const ProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const { showToast } = useNotification();

  const [name, setName] = useState(user?.name || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDownloadQR = async () => {
    try {
      const qrData = JSON.stringify({ 
        email: user?.email, 
        loginToken: user?.loginToken 
      });
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrData)}`;
      
      showToast('Downloading login pass...', 'info');
      const response = await fetch(qrUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `${user?.name.replace(/\s+/g, '_')}_ecobin_qr_pass.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      showToast('Login pass downloaded!', 'success');
    } catch (err) {
      console.error(err);
      showToast('Failed to download QR code', 'error');
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();

    if (!name) {
      showToast('Name is a required field', 'error');
      return;
    }

    if (password) {
      if (password.length < 6) {
        showToast('New password must be at least 6 characters long', 'error');
        return;
      }
      if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
      }
    }

    setLoading(true);
    const result = await updateProfile(name, password);
    setLoading(false);

    if (result.success) {
      showToast('Profile credentials modified successfully!', 'success');
      setPassword('');
      setConfirmPassword('');
    } else {
      showToast(result.message, 'error');
    }
  };

  const BADGES = [
    { name: 'Eco Starter', criteria: 'Registered student recycler.', icon: '🌱' },
    { name: 'Waste Warrior', criteria: 'Recycled > 2.0 kg of e-waste.', icon: '🛡️' },
    { name: 'Eco Master', criteria: 'Recycled > 5.0 kg of e-waste.', icon: '👑' },
    { name: 'Planet Guardian', criteria: 'Recycled > 10.0 kg of e-waste.', icon: '🌍' },
  ];

  return (
    <DashboardLayout>
      {/* Header Panel */}
      <div className="text-left mb-8">
        <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight leading-none">
          Student <span className="text-gradient-eco">Profile Settings</span>
        </h2>
        <p className="mt-2 text-xs sm:text-sm font-semibold text-slate-400 dark:text-slate-500">
          Modify your security settings and view accumulated circular milestones.
        </p>
      </div>

      {/* Main Grid: Info Cards vs Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
        {/* Left Column: Stats & Badges */}
        <div className="lg:col-span-1 flex flex-col gap-6">
          {/* Avatar and brief metrics card */}
          <div className="p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm text-center flex flex-col items-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500 to-eco-400 text-white font-black flex items-center justify-center text-3xl shadow-md border-2 border-white/40 mb-4 select-none">
              {user?.name.charAt(0).toUpperCase()}
            </div>
            
            <h3 className="font-extrabold text-lg text-slate-800 dark:text-white">
              {user?.name}
            </h3>
            <span className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase mt-0.5">
              {user?.role === 'admin' ? 'Administrator' : 'Student Recycler'}
            </span>

            {/* Quick mini-metrics strip */}
            <div className="w-full grid grid-cols-2 gap-4 mt-6 border-t border-slate-200/50 dark:border-slate-800/50 pt-5">
              <div className="text-center">
                <span className="text-sm font-black text-emerald-600 dark:text-emerald-400">
                  {user?.greenCredits || 0}
                </span>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">Credits Balance</p>
              </div>

              <div className="text-center">
                <span className="text-sm font-black text-slate-700 dark:text-slate-300">
                  {user?.totalWaste.toFixed(2)} kg
                </span>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-1">E-Waste Weight</p>
              </div>
            </div>
          </div>

          {/* Badges Gallery */}
          <div className="p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm text-left">
            <h4 className="font-extrabold text-sm text-slate-800 dark:text-white mb-4">
              My Achievement Badges
            </h4>

            <div className="grid grid-cols-2 gap-3">
              {BADGES.map((badge, idx) => {
                const unlocked = user?.badges.includes(badge.name);
                return (
                  <div
                    key={idx}
                    className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center transition-all ${
                      unlocked
                        ? 'bg-gradient-to-br from-emerald-500/10 to-eco-500/5 border-emerald-500/25 opacity-100'
                        : 'bg-slate-100/30 dark:bg-slate-900/10 border-slate-200/40 dark:border-slate-800/40 opacity-45'
                    }`}
                  >
                    <span className="text-2xl mb-1.5 select-none filter drop-shadow-sm">
                      {badge.icon}
                    </span>
                    <span className={`text-[10px] font-black tracking-tight leading-none ${unlocked ? 'text-slate-800 dark:text-white' : 'text-slate-400'}`}>
                      {badge.name}
                    </span>
                    <span className="text-[8px] text-slate-400 dark:text-slate-500 font-semibold mt-1 leading-tight">
                      {badge.criteria}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Login QR Code Card */}
          <div className="p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm text-left flex flex-col items-center">
            <div className="flex items-center gap-2 w-full mb-4">
              <QrCode className="w-5 h-5 text-emerald-500" />
              <h4 className="font-extrabold text-sm text-slate-800 dark:text-white">
                EcoBin Login QR Pass
              </h4>
            </div>

            <div className="p-4 bg-white dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-inner flex justify-center items-center w-48 h-48 mb-4">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(JSON.stringify({
                  email: user?.email,
                  loginToken: user?.loginToken
                }))}`}
                alt="Login QR Pass"
                className="w-40 h-40 select-none object-contain"
              />
            </div>

            <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 text-center leading-relaxed mb-4">
              Download this pass to log in instantly from any device. Present it to your device camera on the login screen.
            </p>

            <button
              onClick={handleDownloadQR}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-xs border border-emerald-500/20 hover:scale-101 active:scale-99 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Login Pass</span>
            </button>
          </div>
        </div>

        {/* Right Column: Update Credentials Form */}
        <div className="lg:col-span-2 p-6 sm:p-8 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-sm flex flex-col justify-between">
          <form onSubmit={handleUpdateProfile} className="flex flex-col gap-5">
            <h4 className="font-extrabold text-base text-slate-800 dark:text-white mb-1">
              Account Information
            </h4>

            {/* Email (Disabled) */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                University Email Address (Immutable)
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 dark:text-slate-600" />
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-900/60 text-slate-400 dark:text-slate-600 text-sm font-semibold cursor-not-allowed focus:outline-none"
                />
              </div>
            </div>

            {/* Display Name */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                Display Name
              </label>
              <div className="relative">
                <User className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 dark:text-slate-500" />
                <input
                  type="text"
                  placeholder="Aryan Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-sm font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
                />
              </div>
            </div>

            {/* Password Block */}
            <div className="border-t border-slate-200/50 dark:border-slate-800/50 pt-5 mt-2">
              <h4 className="font-extrabold text-sm text-slate-800 dark:text-white mb-4">
                Modify Password (Optional)
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* New Password */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                    New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3 w-4 h-4 text-slate-400 dark:text-slate-500" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-xs font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
                    />
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3 w-4 h-4 text-slate-400 dark:text-slate-500" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-xs font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-slate-800 dark:bg-slate-700 text-white font-bold text-xs shadow-md hover:bg-slate-900 dark:hover:bg-slate-600 active:scale-99 transition-all self-end disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <span>Apply Account Changes</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ProfilePage;
