import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Check } from 'lucide-react';
import { Level } from '../types';
import { soundEngine } from '../utils/sound';

interface OnboardingModalProps {
  onComplete: (data: { nickname: string; avatarEmoji: string; level: Level }) => void;
}

const AVATARS = ['🦊', '🐼', '🦁', '🐨', '🐱', '🐶', '🦉', '🦄'];

const LEVEL_CHOICES: Array<{ level: Level; title: string; desc: string; badge: string }> = [
  { level: 'L1', title: 'L1 筑基起步', desc: '词汇量 500-1500 · 从简单日常对话与趣味动画开始', badge: '🌱 新手' },
  { level: 'L2', title: 'L2 日常交流 (B1)', desc: '词汇量 2000-3500 · 看懂综艺脱口秀与生活短文', badge: '🚀 进阶' },
  { level: 'L3', title: 'L3 流利突破 (B2)', desc: '词汇量 4000-6000 · 精听经典电影与雅思 Part 2', badge: '🔥 突破' },
  { level: 'L4', title: 'L4 雅思高分 (7.0+)', desc: '词汇量 7000+ · TED 演讲思维与高阶长难句', badge: '👑 大师' },
];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ onComplete }) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [nickname, setNickname] = useState('');
  const [avatar, setAvatar] = useState('🦊');
  const [level, setLevel] = useState<Level>('L1');

  const handleFinish = () => {
    soundEngine.playWin();
    onComplete({
      nickname: nickname.trim() || `英语探索者${Math.floor(100 + Math.random() * 900)}`,
      avatarEmoji: avatar,
      level,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="duo-card w-full max-w-md p-6 space-y-5 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-duo-green text-xs font-black">
            <Sparkles className="w-3.5 h-3.5" /> 欢迎来到 FluencyQuest
          </span>
          <span className="text-xs font-bold text-slate-400">第 {step}/2 步</span>
        </div>

        {step === 1 ? (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                先认识一下你吧！
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                选一个喜欢的头像和昵称，开启你的专属英语成长档案。
              </p>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {AVATARS.map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setAvatar(em);
                  }}
                  className={`py-2.5 rounded-2xl text-2xl border-2 transition-all ${
                    avatar === em
                      ? 'border-duo-green bg-emerald-50 dark:bg-emerald-950/50 scale-105'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>

            <input
              type="text"
              placeholder="输入你的昵称（比如：小宇）..."
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold focus:outline-none focus:border-duo-green"
            />

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setStep(2);
              }}
              className="w-full py-3.5 duo-btn bg-duo-green text-white shadow-duo-green text-sm flex items-center justify-center gap-1.5"
            >
              下一步：选择当前水平 <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-white">
                你现在的英语水平是？
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                系统将按你的等级推荐视频、文章和单词（以后随时可调整）。
              </p>
            </div>

            <div className="space-y-2.5">
              {LEVEL_CHOICES.map((c) => (
                <button
                  key={c.level}
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setLevel(c.level);
                  }}
                  className={`w-full p-3.5 rounded-2xl border-2 text-left transition-all flex items-center justify-between gap-2 ${
                    level === c.level
                      ? 'border-duo-blue bg-sky-50/70 dark:bg-sky-950/40'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-black">{c.title}</span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">
                        {c.badge}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {c.desc}
                    </div>
                  </div>
                  {level === c.level && <Check className="w-5 h-5 text-duo-blue shrink-0" />}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold"
              >
                上一步
              </button>
              <button
                type="button"
                onClick={handleFinish}
                className="flex-1 py-3 duo-btn bg-duo-green text-white shadow-duo-green text-sm"
              >
                正式开始学习之旅 (+50 新手 XP)
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
