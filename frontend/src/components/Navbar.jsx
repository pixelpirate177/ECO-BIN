import React from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { Leaf, Sun, Moon, LogOut, ShieldAlert, Award } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-40 w-full glass-nav shadow-sm px-6 py-4 flex items-center justify-between">
      {/* Brand Logo */}
      <div 
        onClick={() => navigate('/')} 
        className="flex items-center gap-2 cursor-pointer select-none group"
      >
        <motion.div
          whileHover={{ rotate: 15, scale: 1.1 }}
          transition={{ type: 'spring', stiffness: 300 }}
          className="p-2 rounded-xl bg-gradient-to-tr from-emerald-500 to-eco-400 text-white shadow-md shadow-emerald-500/20"
        >
          <Leaf className="w-5 h-5 fill-emerald-100/20" />
        </motion.div>
        <div className="flex flex-col">
          <span className="text-xl font-bold tracking-tight text-slate-800 dark:text-white leading-none">
            Eco<span className="text-eco-500">Bin</span>
          </span>
          <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 tracking-wider uppercase mt-0.5">
            Smart Recovery
          </span>
        </div>
      </div>

      {/* Action Tray */}
      <div className="flex items-center gap-4">
        {user && (
          <>
            {/* Green Credits Badge */}
            <motion.div 
              onClick={() => navigate('/rewards')}
              whileHover={{ y: -2 }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-500/20 cursor-pointer shadow-sm transition-all"
            >
              <Award className="w-4 h-4 text-emerald-500 animate-bounce" />
              <div className="flex flex-col items-start leading-none">
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Credits
                </span>
                <span className="text-sm font-extrabold text-slate-800 dark:text-emerald-300">
                  {user.greenCredits}
                </span>
              </div>
            </motion.div>

            {/* Admin Badge */}
            {user.role === 'admin' && (
              <div 
                onClick={() => navigate('/admin')}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-rose-50 dark:bg-rose-950/30 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold cursor-pointer hover:bg-rose-100 dark:hover:bg-rose-950/50 transition-colors"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin Desk</span>
              </div>
            )}
          </>
        )}

        {/* Light/Dark Toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
          aria-label="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Logout */}
        {user && (
          <button
            onClick={handleLogout}
            className="p-2 rounded-xl border border-rose-500/10 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all"
            title="Sign Out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
