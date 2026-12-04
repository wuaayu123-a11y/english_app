import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  CheckCircle2,
  Circle,
  Clock,
  BookOpen,
  ShoppingBag,
  Snowflake,
  Award,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { soundEngine } from '../utils/sound';

const FRAME_STYLES: Record<string, string> = {
  default: 'ring-2 ring-slate-200 dark:ring-slate-700',
  gold: 'ring-4 ring-amber-400 shadow-lg shadow-amber-400/20',
  neon: 'ring-4 ring-duo-blue shadow-lg shadow-sky-400/30',
  emerald: 'ring-4 ring-duo-green shadow-lg shadow-emerald-400/30',
};

export const HomePage: React.FC = () => {
  const { profile, cards, buyShopItem, equipFrame } = useApp();
  const navigate = useNavigate();
  const [shopMsg, setShopMsg] = useState<string | null>(null);

  const dueCount = cards.filter((c) => c.nextReviewAt <= Date.now()).length;
  const completedCount = Object.values(profile.dailySteps).filter(Boolean).length;

  // L1->L4 晋级进度计算
  const levelProgress =
    profile.level === 'L1'
      ? Math.min(100, Math.round((profile.xp / 300) * 100))
      : profile.level === 'L2'
      ? Math.min(100, Math.round(((profile.xp - 300) / 500) * 100))
      : profile.level === 'L3'
      ? Math.min(100, Math.round(((profile.xp - 800) / 700) * 100))
      : 100;

  const nextLevelLabel =
    profile.level === 'L1'
      ? '距离 L2 (B1) 还需 ' + Math.max(0, 300 - profile.xp) + ' XP'
      : profile.level === 'L2'
      ? '距离 L3 (B2) 还需 ' + Math.max(0, 800 - profile.xp) + ' XP'
      : profile.level === 'L3'
      ? '距离 L4 (IELTS 7.0+) 还需 ' + Math.max(0, 1500 - profile.xp) + ' XP'
      : '已达成最高等级 L4 大师！';

  // 最近 21 天热力图
  const heatmapDays = Array.from({ length: 21 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() - (20 - idx));
    const key = d.toISOString().slice(0, 10);
    return { key, intensity: profile.heatmap[key] || 0 };
  });

  const handleBuy = (
    item: 'freeze' | 'frame_gold' | 'frame_neon' | 'frame_emerald',
    cost: number,
    label: string
  ) => {
    const ok = buyShopItem(item, cost);
    setShopMsg(ok ? `成功兑换「${label}」！` : 'XP 不足，快去闯关赚取经验吧！');
    setTimeout(() => setShopMsg(null), 2200);
  };

  const steps = [
    {
      key: 'step1Vault' as const,
      title: 'Step 1 · 语料热身复习 (8 分钟)',
      desc: `待复习 ${dueCount} 张卡片 · SM-2 听音与完形闯关`,
      done: profile.dailySteps.step1Vault,
      to: '/vault',
      color: 'bg-duo-green',
    },
    {
      key: 'step2Explore' as const,
      title: 'Step 2 · 分级视频/文章输入 (10 分钟)',
      desc: '精听影视脱口秀切片或阅读 L1-L4 分级文章',
      done: profile.dailySteps.step2Explore,
      to: '/explore',
      color: 'bg-duo-blue',
    },
    {
      key: 'step3Speak' as const,
      title: 'Step 3 · 影视/雅思跟读打卡 (7 分钟)',
      desc: '影子跟读评分 + 地道表达一键收藏',
      done: profile.dailySteps.step3Speak,
      to: '/speak',
      color: 'bg-duo-orange',
    },
  ];

  return (
    <div className="space-y-5">
      {/* 个人欢迎与 L1-L4 晋级条 */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="duo-card p-5 bg-gradient-to-br from-emerald-50/90 to-sky-50/70 dark:from-slate-900 dark:to-slate-800"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 flex items-center justify-center text-3xl ${
                FRAME_STYLES[profile.avatarFrame] || FRAME_STYLES.default
              }`}
            >
              {profile.avatarEmoji}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-slate-900 dark:text-white">
                  {profile.nickname}
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-black bg-duo-green text-white">
                  {profile.level}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                好友码：<span className="font-mono font-bold text-duo-blue">{profile.friendCode}</span> · 今日完成 {completedCount}/3 步
              </p>
            </div>
          </div>

          <div className="text-right hidden sm:block">
            <div className="text-xs font-bold text-slate-500 dark:text-slate-400">估算雅思</div>
            <div className="text-2xl font-black text-duo-blue">{profile.ieltsEstimate.toFixed(1)}</div>
          </div>
        </div>

        {/* L1 -> L4 晋级进度条 */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs font-extrabold mb-1.5">
            <span className="text-slate-600 dark:text-slate-300">L1 → L4 成长晋级</span>
            <span className="text-duo-green">{nextLevelLabel}</span>
          </div>
          <div className="h-3 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-duo-green to-duo-blue rounded-full transition-all duration-500"
              style={{ width: `${levelProgress}%` }}
            />
          </div>
        </div>
      </motion.section>

      {/* 每日 25 分钟三步主线地图 */}
      <section className="duo-card p-5 space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-duo-orange" />
            每日 25 分钟主线地图
          </h2>
          <span className="text-xs font-bold text-duo-green bg-emerald-50 dark:bg-emerald-950/60 px-2.5 py-1 rounded-full">
            每步完成 +30 XP
          </span>
        </div>

        <div className="space-y-3">
          {steps.map((s) => (
            <button
              key={s.key}
              onClick={() => {
                soundEngine.playClick();
                navigate(s.to);
              }}
              className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${
                s.done
                  ? 'border-duo-green/40 bg-emerald-50/50 dark:bg-emerald-950/20'
                  : 'border-slate-200 dark:border-slate-800 hover:border-duo-blue bg-white dark:bg-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center text-white shrink-0 ${
                    s.done ? 'bg-duo-green' : s.color
                  }`}
                >
                  {s.done ? <CheckCircle2 className="w-5 h-5" /> : <Circle className="w-5 h-5" />}
                </div>
                <div>
                  <div className="font-extrabold text-sm text-slate-800 dark:text-slate-100">
                    {s.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{s.desc}</div>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
            </button>
          ))}
        </div>
      </section>

      {/* 成长看板 + 打卡热力图 */}
      <section className="duo-card p-5 space-y-4">
        <h2 className="text-base font-black">成长看板</h2>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60">
            <div className="flex items-center gap-1.5 text-xs font-bold text-duo-blue">
              <Clock className="w-4 h-4" /> 累计听力时长
            </div>
            <div className="text-2xl font-black mt-1 text-slate-900 dark:text-white">
              {profile.listeningMinutes} <span className="text-xs font-bold text-slate-400">分钟</span>
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60">
            <div className="flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-300">
              <BookOpen className="w-4 h-4" /> 已掌握句型数
            </div>
            <div className="text-2xl font-black mt-1 text-slate-900 dark:text-white">
              {profile.masteredPatterns} <span className="text-xs font-bold text-slate-400">个</span>
            </div>
          </div>
        </div>

        {/* 21 天打卡热力图 */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">
            <span>近 21 天学习热力图</span>
            <span>越绿越勤奋</span>
          </div>
          <div className="grid grid-cols-7 gap-1.5">
            {heatmapDays.map((d) => (
              <div
                key={d.key}
                title={`${d.key}: 强度 ${d.intensity}`}
                className={`h-6 rounded-lg transition-colors ${
                  d.intensity === 0
                    ? 'bg-slate-100 dark:bg-slate-800'
                    : d.intensity === 1
                    ? 'bg-emerald-200 dark:bg-emerald-900'
                    : d.intensity === 2
                    ? 'bg-emerald-400 dark:bg-emerald-700'
                    : 'bg-duo-green'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* XP 小商店 */}
      <section className="duo-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-black flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-duo-blue" />
            XP 小商店
          </h2>
          <span className="text-xs font-extrabold text-duo-green">可用 {profile.xp} XP</span>
        </div>

        {shopMsg && (
          <div className="px-3 py-2 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-duo-orange text-xs font-bold">
            {shopMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-100 dark:bg-sky-900/50 flex items-center justify-center text-duo-blue">
                <Snowflake className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold">连胜冻结卡</div>
                <div className="text-[11px] text-slate-400">断卡自动保护连胜</div>
              </div>
            </div>
            <button
              onClick={() => handleBuy('freeze', 100, '连胜冻结卡')}
              className="px-3 py-1.5 duo-btn bg-duo-blue text-white text-xs shadow-duo-blue"
            >
              100 XP
            </button>
          </div>

          {[
            { id: 'gold', key: 'frame_gold' as const, name: '黄金荣光框', cost: 150, badge: '🏆' },
            { id: 'neon', key: 'frame_neon' as const, name: '霓虹极客框', cost: 200, badge: '⚡' },
            { id: 'emerald', key: 'frame_emerald' as const, name: '翡翠大师框', cost: 250, badge: '💎' },
          ].map((fr) => {
            const owned = profile.unlockedFrames.includes(fr.id);
            const equipped = profile.avatarFrame === fr.id;
            return (
              <div
                key={fr.id}
                className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-lg">
                    {fr.badge}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold flex items-center gap-1">
                      {fr.name} <Award className="w-3.5 h-3.5 text-duo-orange" />
                    </div>
                    <div className="text-[11px] text-slate-400">专属头像光环</div>
                  </div>
                </div>
                {owned ? (
                  <button
                    onClick={() => equipFrame(fr.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold ${
                      equipped
                        ? 'bg-emerald-100 text-duo-green dark:bg-emerald-950'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {equipped ? '已佩戴' : '佩戴'}
                  </button>
                ) : (
                  <button
                    onClick={() => handleBuy(fr.key, fr.cost, fr.name)}
                    className="px-3 py-1.5 duo-btn bg-duo-orange text-white text-xs shadow-duo-orange"
                  >
                    {fr.cost} XP
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
