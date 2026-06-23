import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Gift, 
  Trophy, 
  Trash2, 
  User 
} from 'lucide-react';

const BottomNav = () => {
  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Bins', path: '/bins', icon: Trash2 },
    { name: 'Ranks', path: '/leaderboard', icon: Trophy },
    { name: 'Rewards', path: '/rewards', icon: Gift },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/75 dark:bg-slate-950/75 backdrop-blur-md border-t border-slate-200 dark:border-slate-800/80 px-4 py-2 flex items-center justify-around pb-safe">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) =>
              `flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
                isActive
                  ? 'text-eco-500 font-bold scale-105'
                  : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] uppercase tracking-wider font-extrabold">{item.name}</span>
          </NavLink>
        );
      })}
    </nav>
  );
};

export default BottomNav;
