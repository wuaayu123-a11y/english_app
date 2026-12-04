import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  BookOpen,
  Snowflake,
  Award,
  Pencil,
  Copy,
  ShoppingBag,
  BarChart3,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { soundEngine } from '../utils/sound';

const FRAME_STYLES: Record<string, string> = {
  default: 'ring-4 ring-white dark:ring-slate-800',
  gold: 'ring-4 ring-amber-400 shadow-lg shadow-amber-400/30',
  neon: 'ring-4 ring-duo-blue shadow-lg shadow-sky-400/30',
  emerald: 'ring-4 ring-duo-green shadow-lg shadow-emerald-400/30',
};

const AVATAR_CHOICES = ['🦊', '🐼', '🦁', '🐨', '🐱', '🐶', '🦉', '🦄'];

export const ProfilePage: React.FC = () => {
  const { profile, buyShopItem, equipFrame, updateProfileInfo } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'stats' | 'shop'>('stats');
  const [editingProfile, setEditingProfile] = useState(false);
  const [nickInput, setNickInput] = useState(profile.nickname);
  const [emojiInput, setEmojiInput] = useState(profile.avatarEmoji);
  const [toast, setToast] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const levelProgress =
    profile.level === 'L1'
      ? Math.min(100, Math.round((profile.xp / 300) * 100))
      : profile.level === 'L2'
      ? Math.min(100, Math.round(((profile.xp - 300) / 500) * 100))
      : profile.level === 'L3'
      ? Math.min(100, Math.round(((profile.xp - 800) / 700) * 100))
      : 100;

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
    showNotice(ok ? `🎉 成功兑换「${label}」！` : 'XP 不足，快去闯关赚取经验吧！');
  };

  return (
    <div className="space-y-4">
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
      >
        <ArrowLeft className="w-4 h-4" /> 返回
      </button>

      {/* 个人名片 */}
      <section className="rounded-3xl p-5 bg-gradient-to-br from-duo-blue to-indigo-600 text-white shadow-lg shadow-sky-500/20">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <button
              onClick={() => {
                setNickInput(profile.nickname);
                setEmojiInput(profile.avatarEmoji);
                setEditingProfile(true);
              }}
              className={`w-16 h-16 rounded-2xl bg-white/95 text-3xl flex items-center justify-center shrink-0 ${
                FRAME_STYLES[profile.avatarFrame] || FRAME_STYLES.default
              }`}
            >
              {profile.avatarEmoji}
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black">{profile.nickname}</h1>
                <button
                  onClick={() => {
                    setNickInput(profile.nickname);
                    setEmojiInput(profile.avatarEmoji);
                    setEditingProfile(true);
                  }}
                  className="p-1 rounded-lg bg-white/20 hover:bg-white/30"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex items-center gap-2 mt-1 text-xs font-bold text-white/90">
                <span className="px-2 py-0.5 rounded-full bg-white/20">
                  {profile.level} · 雅思 {profile.ieltsEstimate.toFixed(1)}
                </span>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(profile.friendCode);
                    showNotice(`好友码 ${profile.friendCode} 已复制！`);
                  }}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/20 font-mono"
                >
                  {profile.friendCode} <Copy className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[11px] text-white/80 font-bold">经验值</div>
            <div className="text-2xl font-black">{profile.xp}</div>
          </div>
        </div>

        <div className="mt-4 bg-black/15 rounded-2xl p-3">
          <div className="flex justify-between text-xs font-extrabold mb-1.5">
            <span>L1 → L4 晋级进度</span>
            <span>{levelProgress}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-white/25 overflow-hidden">
            <div
              className="h-full bg-duo-yellow rounded-full transition-all duration-500"
              style={{ width: `${levelProgress}%` }}
            />
          </div>
        </div>
      </section>

      {toast && (
        <div className="px-4 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/60 text-duo-orange text-xs font-extrabold text-center">
          {toast}
        </div>
      )}

      {/* 数据看板 vs XP 商店 */}
      <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-800">
        <button
          onClick={() => {
            soundEngine.playClick();
            setTab('stats');
          }}
          className={`py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 ${
            tab === 'stats' ? 'bg-white dark:bg-slate-900 text-duo-blue shadow-xs' : 'text-slate-500'
          }`}
        >
          <BarChart3 className="w-4 h-4" /> 成长看板
        </button>
        <button
          onClick={() => {
            soundEngine.playClick();
            setTab('shop');
          }}
          className={`py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 ${
            tab === 'shop' ? 'bg-white dark:bg-slate-900 text-duo-orange shadow-xs' : 'text-slate-500'
          }`}
        >
          <ShoppingBag className="w-4 h-4" /> XP 商店
        </button>
      </div>

      {tab === 'stats' && (
        <section className="duo-card p-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60">
              <div className="flex items-center gap-1.5 text-xs font-bold text-duo-blue">
                <Clock className="w-4 h-4" /> 累计听力时长
              </div>
              <div className="text-2xl font-black mt-1">
                {profile.listeningMinutes} <span className="text-xs font-bold text-slate-400">分钟</span>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60">
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-600 dark:text-purple-300">
                <BookOpen className="w-4 h-4" /> 已掌握句型数
              </div>
              <div className="text-2xl font-black mt-1">
                {profile.masteredPatterns} <span className="text-xs font-bold text-slate-400">个</span>
              </div>
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-slate-500 mb-2">近 21 天打卡热力图</div>
            <div className="grid grid-cols-7 gap-2">
              {heatmapDays.map((d) => (
                <div
                  key={d.key}
                  className={`h-7 rounded-xl ${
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
      )}

      {tab === 'shop' && (
        <section className="duo-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black">兑换道具与光环</h2>
            <span className="text-xs font-black text-duo-green">可用 {profile.xp} XP</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl border-2 border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-2xl bg-sky-100 dark:bg-sky-900/50 flex items-center justify-center text-duo-blue">
                  <Snowflake className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-sm font-black">连胜冻结卡</div>
                  <div className="text-[11px] text-slate-400">拥有 {profile.freezeCards} 张</div>
                </div>
              </div>
              <button
                onClick={() => handleBuy('freeze', 100, '连胜冻结卡')}
                className="px-3.5 py-2 duo-btn bg-duo-blue text-white text-xs shadow-duo-blue"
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
                  className="p-3.5 rounded-2xl border-2 border-slate-100 dark:border-slate-800 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-11 h-11 rounded-2xl bg-amber-100 dark:bg-amber-900/40 flex items-center justify-center text-xl">
                      {fr.badge}
                    </div>
                    <div>
                      <div className="text-sm font-black flex items-center gap-1">
                        {fr.name} <Award className="w-3.5 h-3.5 text-duo-orange" />
                      </div>
                      <div className="text-[11px] text-slate-400">专属头像光环</div>
                    </div>
                  </div>
                  {owned ? (
                    <button
                      onClick={() => equipFrame(fr.id)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-black ${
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
                      className="px-3.5 py-2 duo-btn bg-duo-orange text-white text-xs shadow-duo-orange"
                    >
                      {fr.cost} XP
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {editingProfile && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="duo-card w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <h3 className="text-base font-black">自定义个人资料</h3>
            <div className="grid grid-cols-4 gap-2">
              {AVATAR_CHOICES.map((em) => (
                <button
                  key={em}
                  onClick={() => setEmojiInput(em)}
                  className={`py-2 rounded-2xl text-2xl border-2 ${
                    emojiInput === em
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
              value={nickInput}
              onChange={(e) => setNickInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingProfile(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800"
              >
                取消
              </button>
              <button
                onClick={() => {
                  updateProfileInfo(nickInput, emojiInput);
                  setEditingProfile(false);
                }}
                className="px-4 py-2 duo-btn bg-duo-green text-white text-xs shadow-duo-green"
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
