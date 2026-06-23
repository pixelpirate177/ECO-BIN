import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNotification } from '../context/NotificationContext.jsx';
import API from '../services/api.js';
import { motion } from 'framer-motion';
import { Lock, CheckCircle2, ArrowRight } from 'lucide-react';
import MainLayout from '../layouts/MainLayout.jsx';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { resettoken } = useParams();
  const navigate = useNavigate();
  const { showToast } = useNotification();

  const handleReset = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      showToast('Passwords do not match', 'error');
      return;
    }

    if (password.length < 6) {
      showToast('Password must be at least 6 characters long', 'error');
      return;
    }

    setLoading(true);
    try {
      await API.put(`/auth/resetpassword/${resettoken}`, { password });
      setSuccess(true);
      showToast('Password reset successfully!', 'success');
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (error) {
      showToast(error.response?.data?.message || 'Password reset failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md p-8 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-2xl text-center"
        >
          {success ? (
            <div className="flex flex-col items-center py-6">
              <div className="p-4 rounded-full bg-emerald-500 text-white mb-6 shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-16 h-16" />
              </div>
              <h2 className="text-3xl font-black text-slate-800 dark:text-white">
                All Set!
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-400 dark:text-slate-500">
                Your password has been securely updated. Redirecting you to login...
              </p>
              <button
                onClick={() => navigate('/login')}
                className="mt-8 flex items-center justify-center gap-2 w-full py-4 rounded-xl bg-slate-800 dark:bg-slate-700 text-white font-bold text-sm shadow-md hover:bg-slate-900 transition-all"
              >
                Go to Login
              </button>
            </div>
          ) : (
            <>
              <h2 className="text-3xl font-black text-slate-800 dark:text-white">
                New Password
              </h2>
              <p className="mt-2 text-sm font-semibold text-slate-400 dark:text-slate-500">
                Create a strong password for your university account
              </p>

              <form onSubmit={handleReset} className="mt-8 flex flex-col gap-4 text-left">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
                    New Secure Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 dark:text-slate-500" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-sm font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
                    Confirm New Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 dark:text-slate-500" />
                    <input
                      type="password"
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-sm font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-6 flex items-center justify-center gap-2 w-full py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-eco-600 text-white font-bold shadow-lg shadow-emerald-500/20 hover:scale-101 hover:shadow-emerald-500/30 active:scale-99 transition-all text-sm disabled:opacity-50"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Update Password</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            </>
          )}
        </motion.div>
      </div>
    </MainLayout>
  );
};

export default ResetPassword;
