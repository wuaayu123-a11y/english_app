import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Flame, Snowflake, Zap, Sun, Moon, Volume2, VolumeX, GraduationCap } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const TopBar: React.FC = () => {
  const { profile, darkMode, muted, toggleDarkMode, toggleMute } = useApp();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b-2 border-slate-200 dark:border-slate-800 px-3 py-2.5">
      <div className="max-w-3xl mx-auto flex items-center justify-between gap-2">
        {/* 品牌 Logo + 等级 */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-xl bg-duo-green flex items-center justify-center text-white font-black text-lg shadow-sm">
            F
          </div>
          <div className="hidden sm:block">
            <div className="font-black text-sm tracking-tight text-slate-800 dark:text-white leading-none">
              FluencyQuest
            </div>
            <div className="text-[10px] font-bold text-duo-green">零API开箱即用</div>
          </div>
        </div>

        {/* 核心游戏化状态胶囊 */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 overflow-x-auto no-scrollbar">
          {/* 连胜天数 */}
          <div
            title="连续打卡天数"
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-950/50 border border-orange-200 dark:border-orange-800 text-duo-orange font-extrabold text-xs shrink-0"
          >
            <Flame className="w-3.5 h-3.5 fill-current" />
            <span>{profile.streak}</span>
          </div>

          {/* 冻结卡 */}
          <div
            title="连胜冻结卡"
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 dark:bg-sky-950/50 border border-sky-200 dark:border-sky-800 text-duo-blue font-extrabold text-xs shrink-0"
          >
            <Snowflake className="w-3.5 h-3.5" />
            <span>{profile.freezeCards}</span>
          </div>

          {/* 等级 & 估算雅思 */}
          <div
            title="当前等级与估算雅思分数"
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/50 border border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-300 font-extrabold text-xs shrink-0"
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{profile.level}</span>
            <span className="opacity-70">· IELTS {profile.ieltsEstimate.toFixed(1)}</span>
          </div>

          {/* XP */}
          <div
            title="经验值 XP"
            className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-duo-green font-extrabold text-xs shrink-0"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>{profile.xp}</span>
          </div>
        </div>

        {/* 右侧控制：音效静音 + 深浅色切换 */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={toggleMute}
            aria-label={muted ? '取消静音' : '静音'}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4 text-duo-red" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={toggleDarkMode}
            aria-label="切换浅色/深色模式"
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
          >
            {darkMode ? <Sun className="w-4 h-4 text-duo-yellow" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            onClick={() => navigate('/profile')}
            title="个人主页"
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-base hover:scale-105 transition-transform"
          >
            {profile.avatarEmoji}
          </button>
        </div>
      </div>
    </header>
  );
};
