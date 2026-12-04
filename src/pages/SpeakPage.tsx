import React, { useState } from 'react';
import { Clapperboard, GraduationCap, Plus, CheckCircle2 } from 'lucide-react';
import { SEED_SPEAK_SCRIPTS } from '../data/seedData';
import { InteractiveText } from '../components/InteractiveText';
import { ShadowingRecorder } from '../components/ShadowingRecorder';
import { useApp } from '../context/AppContext';

export const SpeakPage: React.FC = () => {
  const { addVocabCard, addXP, completeDailyStep, profile } = useApp();
  const [mode, setMode] = useState<'clip' | 'ielts'>('clip');
  const [selectedId, setSelectedId] = useState<string>(SEED_SPEAK_SCRIPTS[0].id);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const list = SEED_SPEAK_SCRIPTS.filter((s) => s.mode === mode);
  const activeScript = list.find((s) => s.id === selectedId) || list[0];

  const handleSaveIdiom = (idiom: string, sentence: string) => {
    const firstWord = idiom.split(/\s+/)[0] || idiom;
    const ok = addVocabCard({
      word: firstWord,
      chunk: idiom,
      meaning: '口语高分地道表达',
      phonetic: '',
      exampleEn: sentence,
      exampleZh: '源自口语跟读脚本',
      level: profile.level,
      formsSummary: idiom,
    });
    setSavedNotice(ok ? `已收入「${idiom}」到语料库！` : `「${idiom}」已在语料库中`);
    setTimeout(() => setSavedNotice(null), 2000);
  };

  return (
    <div className="space-y-4">
      {/* 模式切换 */}
      <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-800">
        <button
          onClick={() => {
            setMode('clip');
            const first = SEED_SPEAK_SCRIPTS.find((s) => s.mode === 'clip');
            if (first) setSelectedId(first.id);
          }}
          className={`py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
            mode === 'clip'
              ? 'bg-white dark:bg-slate-900 text-duo-orange shadow-xs'
              : 'text-slate-500'
          }`}
        >
          <Clapperboard className="w-4 h-4" /> 模式 A · 影视/综艺/演讲切片
        </button>
        <button
          onClick={() => {
            setMode('ielts');
            const first = SEED_SPEAK_SCRIPTS.find((s) => s.mode === 'ielts');
            if (first) setSelectedId(first.id);
          }}
          className={`py-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition-all ${
            mode === 'ielts'
              ? 'bg-white dark:bg-slate-900 text-duo-blue shadow-xs'
              : 'text-slate-500'
          }`}
        >
          <GraduationCap className="w-4 h-4" /> 模式 B · 免 API 雅思场景
        </button>
      </div>

      {/* 脚本选择横向条 */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {list.map((s) => (
          <button
            key={s.id}
            onClick={() => setSelectedId(s.id)}
            className={`px-3.5 py-2 rounded-2xl border-2 text-left shrink-0 transition-all ${
              activeScript?.id === s.id
                ? 'border-duo-blue bg-sky-50 dark:bg-sky-950/40'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
            }`}
          >
            <div className="text-[10px] font-black text-duo-orange">
              {s.level} · {s.tag}
            </div>
            <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100 mt-0.5">
              {s.title}
            </div>
          </button>
        ))}
      </div>

      {savedNotice && (
        <div className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-duo-green text-xs font-bold">
          {savedNotice}
        </div>
      )}

      {/* 当前脚本跟读卡片 */}
      {activeScript && (
        <section className="duo-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-duo-orange text-[11px] font-black">
                {activeScript.level} · {activeScript.tag}
              </span>
              <h2 className="text-lg font-black mt-1">{activeScript.title}</h2>
            </div>
          </div>

          <div className="space-y-4">
            {activeScript.lines.map((line) => (
              <div
                key={line.id}
                className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="text-xs font-black text-duo-blue">{line.speaker}</div>
                <InteractiveText
                  sentence={line.en}
                  highlights={line.idioms}
                  grammarPreset={line.grammar}
                  className="text-sm font-bold"
                />
                <div className="text-xs text-slate-500 dark:text-slate-400">{line.zh}</div>

                {/* 高分地道表达一键收藏 */}
                {line.idioms.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-bold text-slate-400">高分表达：</span>
                    {line.idioms.map((idiom) => (
                      <button
                        key={idiom}
                        onClick={() => handleSaveIdiom(idiom, line.en)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-duo-orange text-[11px] font-extrabold hover:bg-amber-100"
                      >
                        <Plus className="w-3 h-3" /> {idiom}
                      </button>
                    ))}
                  </div>
                )}

                <ShadowingRecorder
                  targetSentence={line.en}
                  onScored={() => addXP(15)}
                />
              </div>
            ))}
          </div>

          <button
            onClick={() => {
              completeDailyStep('step3Speak');
              addXP(25);
            }}
            className="w-full py-3 duo-btn bg-duo-orange text-white shadow-duo-orange text-sm flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" /> 完成今日口语跟读打卡 (+25 XP)
          </button>
        </section>
      )}
    </div>
  );
};
