import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Clapperboard, Layers, Mic, Gamepad2 } from 'lucide-react';
import { soundEngine } from '../utils/sound';

const NAV_ITEMS = [
  { to: '/', label: '今日闯关', icon: Home },
  { to: '/explore', label: '影音阅读', icon: Clapperboard },
  { to: '/vault', label: '语料复习', icon: Layers },
  { to: '/speak', label: '口语跟读', icon: Mic },
  { to: '/social', label: '好友游乐场', icon: Gamepad2 },
];

export const BottomNav: React.FC = () => {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t-2 border-slate-200 dark:border-slate-800 pb-safe">
      <div className="max-w-3xl mx-auto grid grid-cols-5 h-16">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => soundEngine.playClick()}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
                isActive
                  ? 'text-duo-green'
                  : 'text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300'
              }`
            }
          >
            {({ isActive }) => (
              <>
                <div
                  className={`p-1.5 rounded-2xl transition-all ${
                    isActive ? 'bg-duo-green/15 scale-105' : ''
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span>{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};
