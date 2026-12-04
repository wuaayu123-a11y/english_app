import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, Play, Sparkles, UserCircle2, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { soundEngine } from '../utils/sound';

export const HomePage: React.FC = () => {
  const { profile, cards } = useApp();
  const navigate = useNavigate();

  const dueCount = cards.filter((c) => c.nextReviewAt <= Date.now()).length;
  const completedCount = Object.values(profile.dailySteps).filter(Boolean).length;

  const steps = [
    {
      key: 'step1Vault' as const,
      title: 'Step 1 · 语料热身 & 拼写',
      sub: `待复习 ${dueCount} 张卡片 · 听音拼写与完形`,
      done: profile.dailySteps.step1Vault,
      to: '/vault',
      bg: 'bg-duo-green',
      emoji: '🧩',
    },
    {
      key: 'step2Explore' as const,
      title: 'Step 2 · 影音视频精听',
      sub: '完整视频切片与双版本长文',
      done: profile.dailySteps.step2Explore,
      to: '/explore',
      bg: 'bg-duo-blue',
      emoji: '🎬',
    },
    {
      key: 'step3Speak' as const,
      title: 'Step 3 · 口语跟读打卡',
      sub: '影子跟读打分 + 地道表达收藏',
      done: profile.dailySteps.step3Speak,
      to: '/speak',
      bg: 'bg-duo-orange',
      emoji: '🎙️',
    },
  ];

  // 自动定位下一步该去哪
  const nextStep = steps.find((s) => !s.done) || steps[0];

  return (
    <div className="space-y-4">
      {/* 极简一键开练主卡 */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-5 bg-gradient-to-br from-duo-green to-emerald-600 text-white shadow-lg shadow-emerald-500/20 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-extrabold text-white/85 flex items-center gap-1">
              <Sparkles className="w-4 h-4" /> 今日 25 分钟主线 · 已完成 {completedCount}/3
            </div>
            <h1 className="text-2xl font-black mt-1">Hi, {profile.nickname}</h1>
          </div>
          <button
            onClick={() => navigate('/profile')}
            className="px-3 py-2 rounded-2xl bg-white/20 hover:bg-white/30 text-xs font-black flex items-center gap-1.5"
          >
            <UserCircle2 className="w-4 h-4" /> 个人主页
          </button>
        </div>

        <button
          onClick={() => {
            soundEngine.playClick();
            navigate(nextStep.to);
          }}
          className="w-full py-3.5 rounded-2xl bg-white text-duo-green font-black text-sm flex items-center justify-center gap-2 shadow-md active:translate-y-0.5 transition-transform"
        >
          <Play className="w-4 h-4 fill-current" />
          {completedCount === 3 ? '今日已通关！再去巩固一下' : `一键开始：${nextStep.title}`}
        </button>
      </motion.section>

      {/* 极简三步卡片 */}
      <section className="space-y-3">
        {steps.map((s) => (
          <button
            key={s.key}
            onClick={() => {
              soundEngine.playClick();
              navigate(s.to);
            }}
            className={`w-full p-4 duo-card flex items-center justify-between gap-3 text-left transition-all ${
              s.done
                ? 'border-duo-green/40 bg-emerald-50/50 dark:bg-emerald-950/20'
                : 'hover:border-duo-blue'
            }`}
          >
            <div className="flex items-center gap-3.5">
              <div
                className={`w-12 h-12 rounded-2xl text-white flex items-center justify-center text-xl shrink-0 ${
                  s.done ? 'bg-duo-green' : s.bg
                }`}
              >
                {s.done ? <CheckCircle2 className="w-6 h-6" /> : s.emoji}
              </div>
              <div>
                <div className="font-black text-sm text-slate-800 dark:text-slate-100">
                  {s.title}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{s.sub}</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        ))}
      </section>
    </div>
  );
};
