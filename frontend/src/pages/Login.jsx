import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useNotification } from '../context/NotificationContext.jsx';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Lock, LogIn, ArrowRight, ShieldAlert, X, QrCode } from 'lucide-react';
import MainLayout from '../layouts/MainLayout.jsx';
import LoginQRScanner from '../components/LoginQRScanner.jsx';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);
  const [showQRScanner, setShowQRScanner] = useState(false);

  const { login } = useAuth();
  const { showToast } = useNotification();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      showToast('Please enter both email and password', 'error');
      return;
    }
    if (password.length < 6) {
      showToast('Password must be at least 6 characters long', 'error');
      return;
    }

    setLoading(true);
    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      showToast(`Welcome back, ${result.user.name}!`, 'success');
      if (result.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } else {
      showToast(result.message, 'error');
    }
  };

  const handleQRScanSuccess = async (scannedEmail, scannedPassword, scannedToken = null) => {
    setShowQRScanner(false);
    setLoading(true);
    const result = await login(scannedEmail, scannedPassword, scannedToken);
    setLoading(false);

    if (result.success) {
      showToast(`Welcome back, ${result.user.name}!`, 'success');
      if (result.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } else {
      showToast(result.message, 'error');
    }
  };

  const handleForgotSubmit = (e) => {
    e.preventDefault();
    if (!forgotEmail) {
      showToast('Please enter your email address', 'error');
      return;
    }
    setForgotLoading(true);
    setTimeout(() => {
      setForgotLoading(false);
      setShowForgot(false);
      showToast(`Password recovery link has been dispatched to ${forgotEmail}`, 'info');
      setForgotEmail('');
    }, 1500);
  };

  return (
    <MainLayout>
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md p-8 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-2xl text-center relative"
        >
          <h2 className="text-3xl font-black text-slate-800 dark:text-white">
            Welcome Back
          </h2>
          <p className="mt-2 text-sm font-semibold text-slate-400 dark:text-slate-500">
            Sign in to access your Green Credits dashboard
          </p>

          {/* Quick login info for developers */}
          <div className="mt-4 p-3 rounded-2xl bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/10 text-[11px] font-semibold text-slate-500 dark:text-emerald-400 text-left flex items-start gap-2 leading-relaxed">
            <ShieldAlert className="w-4 h-4 shrink-0 text-emerald-500" />
            <div>
              <p><span className="font-bold text-slate-700 dark:text-white">Demo Student:</span> student@ecobin.com / studentpassword123</p>
              <p><span className="font-bold text-slate-700 dark:text-white">Demo Admin:</span> admin@ecobin.com / adminpassword123</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="mt-6 flex flex-col gap-4 text-left">
            {/* Email Field */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">
                University Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-3.5 w-5 h-5 text-slate-400 dark:text-slate-500" />
                <input
                  type="email"
                  placeholder="name@university.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-sm font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between pl-1">
                <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowForgot(true)}
                  className="text-xs font-bold text-eco-500 hover:text-eco-600 transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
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

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="mt-4 flex items-center justify-center gap-2 w-full py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-eco-600 text-white font-bold shadow-lg shadow-emerald-500/20 hover:scale-101 hover:shadow-emerald-500/30 active:scale-99 transition-all text-sm disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <LogIn className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center gap-3 my-1">
              <div className="h-px bg-slate-200/60 dark:bg-slate-800/60 flex-1" />
              <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">Or Sign In With</span>
              <div className="h-px bg-slate-200/60 dark:bg-slate-800/60 flex-1" />
            </div>

            <button
              type="button"
              onClick={() => setShowQRScanner(true)}
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 font-bold shadow-xs hover:bg-slate-100 dark:hover:bg-slate-850 hover:scale-101 active:scale-99 transition-all text-sm cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-emerald-500" />
              <span>Login QR Pass</span>
            </button>
          </form>

          <p className="mt-6 text-xs font-bold text-slate-400 dark:text-slate-500">
            New to the ecosystem?{' '}
            <Link to="/signup" className="text-eco-500 hover:underline">
              Register Student Account
            </Link>
          </p>
        </motion.div>
      </div>

      {/* Forgot Password Simulated Modal Drawer */}
      <AnimatePresence>
        {showForgot && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-6">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm p-6 rounded-3xl glass-card border border-white/40 dark:border-slate-800/40 shadow-2xl relative text-left"
            >
              <button
                onClick={() => setShowForgot(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <h3 className="text-xl font-extrabold text-slate-800 dark:text-white">
                Recover Password
              </h3>
              <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500 leading-relaxed font-semibold">
                Submit your registered email address and our systems will dispatch an offline simulation recovery link.
              </p>

              <form onSubmit={handleForgotSubmit} className="mt-5 flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest pl-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="name@university.edu"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/30 text-sm font-semibold focus:outline-none focus:border-eco-500 dark:focus:border-eco-500 transition-colors dark:text-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-slate-800 dark:bg-slate-700 text-white font-bold text-xs shadow-md hover:bg-slate-900 dark:hover:bg-slate-600 active:scale-99 transition-all disabled:opacity-50"
                >
                  {forgotLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <>
                      <span>Send Recovery Link</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <LoginQRScanner 
        isOpen={showQRScanner}
        onClose={() => setShowQRScanner(false)}
        onScanSuccess={handleQRScanSuccess}
      />
    </MainLayout>
  );
};

export default Login;
