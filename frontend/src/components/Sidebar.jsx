import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { 
  LayoutDashboard, 
  Gift, 
  Trophy, 
  Trash2, 
  History, 
  User, 
  MessageSquareCode, 
  ShieldAlert 
} from 'lucide-react';

const Sidebar = () => {
  const { user } = useAuth();

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Smart Bins', path: '/bins', icon: Trash2 },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
    { name: 'Rewards', path: '/rewards', icon: Gift },
    { name: 'Disposal Log', path: '/history', icon: History },
    { name: 'Profile Settings', path: '/profile', icon: User },
    { name: 'Support & AI Bot', path: '/support', icon: MessageSquareCode },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 min-h-[calc(100vh-73px)] border-r border-slate-200 dark:border-slate-800/80 p-4 shrink-0 bg-white/50 dark:bg-slate-900/40 backdrop-blur-sm">
      {/* Welcome Widget */}
      {user && (
        <div className="mb-6 p-4 rounded-2xl bg-gradient-to-br from-eco-500/10 to-emerald-500/5 border border-emerald-500/10 flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-500 to-eco-400 text-white font-black flex items-center justify-center text-lg shadow-inner">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h4 className="mt-3 font-bold text-slate-800 dark:text-white truncate w-full px-1">
            {user.name}
          </h4>
          <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase mt-0.5">
            {user.role === 'admin' ? 'Administrator' : 'Green Recycler'}
          </span>
        </div>
      )}

      {/* Navigation list */}
      <nav className="flex-1 flex flex-col gap-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500 to-eco-500 text-white shadow-md shadow-emerald-500/10 font-bold'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}

        {/* Special Admin Dashboard shortcut at bottom */}
        {user?.role === 'admin' && (
          <NavLink
            to="/admin"
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold mt-auto transition-all border border-rose-500/15 ${
                isActive
                  ? 'bg-rose-500 text-white shadow-md'
                  : 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20'
              }`
            }
          >
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Admin Dashboard</span>
          </NavLink>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
