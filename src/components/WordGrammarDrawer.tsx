import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Volume2, Plus, Check, Sparkles, BookOpen, Gauge } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { lookupWordMorphology } from '../utils/morphology';
import { analyzeSentenceGrammar } from '../utils/grammarAnalyzer';
import { speakText, AccentType } from '../utils/speech';

export const WordGrammarDrawer: React.FC = () => {
  const { drawer, closeDrawer, addVocabCard, incrementMasteredPatterns, profile } = useApp();
  const [accent, setAccent] = useState<AccentType>('en-US');
  const [slowMode, setSlowMode] = useState(false);
  const [addedToast, setAddedToast] = useState(false);
  const [liveDict, setLiveDict] = useState<{
    phonetic?: string;
    definition?: string;
    example?: string;
  } | null>(null);

  useEffect(() => {
    setLiveDict(null);
    if (!drawer.open || drawer.mode !== 'word' || !drawer.word) return;
    const clean = drawer.word.toLowerCase().replace(/[^a-z'-]/g, '');
    if (!clean) return;
    let cancelled = false;
    fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (cancelled || !Array.isArray(data) || !data[0]) return;
        const entry = data[0];
        const firstMeaning = entry.meanings?.[0];
        const firstDef = firstMeaning?.definitions?.[0];
        setLiveDict({
          phonetic: entry.phonetic || entry.phonetics?.find((p: { text?: string }) => p.text)?.text,
          definition: firstDef?.definition,
          example: firstDef?.example,
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [drawer.open, drawer.mode, drawer.word]);

  if (!drawer.open) return null;

  const isWord = drawer.mode === 'word';
  const morph = isWord && drawer.word ? lookupWordMorphology(drawer.word) : null;
  const grammar = !isWord && drawer.contextSentence
    ? analyzeSentenceGrammar(drawer.contextSentence, drawer.grammar)
    : null;

  const handleSpeak = (text: string, customAccent?: AccentType) => {
    speakText(text, {
      accent: customAccent || accent,
      rate: slowMode ? 0.75 : 1.0,
    });
  };

  const handleSaveCard = () => {
    if (!morph) return;
    const ok = addVocabCard({
      word: morph.word,
      chunk: morph.collocations[0]?.split(' ')[0] ? morph.collocations[0] : morph.word,
      meaning: morph.meaning,
      phonetic: morph.phonetic,
      exampleEn: drawer.contextSentence || `Let's practice using "${morph.word}" today.`,
      exampleZh: morph.meaning,
      level: profile.level,
      formsSummary: morph.forms.map((f) => f.value).slice(0, 3).join(' / '),
    });
    if (ok) {
      setAddedToast(true);
      setTimeout(() => setAddedToast(false), 1800);
    }
  };

  // 高亮语法信号词
  const renderHighlightedSentence = (sentence: string, signals: string[]) => {
    if (!signals.length) return sentence;
    const escaped = signals
      .filter((s) => s.length > 1)
      .map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    if (!escaped.length) return sentence;
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = sentence.split(regex);
    return parts.map((part, i) => {
      const matched = signals.some((s) => s.toLowerCase() === part.toLowerCase());
      return matched ? (
        <mark
          key={i}
          className="px-1.5 py-0.5 mx-0.5 rounded-lg bg-duo-orange/20 text-duo-orangeDark dark:text-amber-300 font-extrabold"
        >
          {part}
        </mark>
      ) : (
        <span key={i}>{part}</span>
      );
    });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
        {/* 遮罩 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={closeDrawer}
          className="absolute inset-0 bg-slate-900/50 backdrop-blur-xs"
        />

        {/* 抽屉内容 */}
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          exit={{ y: '100%' }}
          transition={{ type: 'spring', damping: 26, stiffness: 280 }}
          className="relative w-full max-w-xl max-h-[85vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border-t-2 sm:border-2 border-slate-200 dark:border-slate-700 p-5 shadow-2xl"
        >
          {/* 顶部拖拽条 + 关闭 */}
          <div className="flex items-center justify-between mb-4">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              <Sparkles className="w-3.5 h-3.5 text-duo-orange" />
              <span>{isWord ? '深度划词 & 词形延伸' : '句子语法精析引擎'}</span>
            </div>
            <button
              onClick={closeDrawer}
              className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isWord && morph && (
            <div className="space-y-4">
              {/* 单词头部 + 发音控制 */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-baseline gap-2.5">
                    <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                      {morph.word}
                    </h3>
                    <span className="text-sm font-mono text-slate-500 dark:text-slate-400">
                      {liveDict?.phonetic || morph.phonetic}
                    </span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-sky-100 dark:bg-sky-900/50 text-duo-blue">
                      {morph.pos}
                    </span>
                  </div>
                  <p className="mt-1.5 text-base font-bold text-slate-700 dark:text-slate-200">
                    {morph.meaning}
                  </p>
                  {liveDict?.definition && (
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      📖 英解：{liveDict.definition}
                      {liveDict.example && (
                        <span className="block italic mt-0.5 text-duo-blue">
                          e.g. "{liveDict.example}"
                        </span>
                      )}
                    </p>
                  )}
                </div>

                {/* 英美音 + 0.75x 慢速 */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setAccent('en-US');
                      handleSpeak(morph.word, 'en-US');
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1 ${
                      accent === 'en-US'
                        ? 'bg-duo-blue text-white border-duo-blueDark'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" /> 美
                  </button>
                  <button
                    onClick={() => {
                      setAccent('en-GB');
                      handleSpeak(morph.word, 'en-GB');
                    }}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1 ${
                      accent === 'en-GB'
                        ? 'bg-duo-blue text-white border-duo-blueDark'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Volume2 className="w-3.5 h-3.5" /> 英
                  </button>
                  <button
                    onClick={() => setSlowMode((v) => !v)}
                    className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold border flex items-center gap-1 ${
                      slowMode
                        ? 'bg-duo-orange text-white border-duo-orangeDark'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Gauge className="w-3.5 h-3.5" /> 0.75x
                  </button>
                </div>
              </div>

              {/* 词形与词义延伸 */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400 mb-2">
                  词形变化与同根词延伸
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {morph.forms.map((f, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700 text-xs"
                    >
                      <span className="text-slate-400 font-bold">{f.label}</span>
                      <span className="font-extrabold text-slate-800 dark:text-slate-100 text-right">
                        {f.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* 高频搭配 */}
              <div>
                <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400 mb-1.5">
                  高频地道搭配
                </div>
                <div className="flex flex-wrap gap-2">
                  {morph.collocations.map((col, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/50 text-duo-green border border-emerald-200 dark:border-emerald-800"
                    >
                      {col}
                    </span>
                  ))}
                </div>
              </div>

              {/* 原句关联 + 一键收入语料库 */}
              {drawer.contextSentence && (
                <div className="p-3 rounded-2xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800 text-xs text-slate-700 dark:text-slate-300">
                  <div className="font-bold text-duo-blue mb-1">关联原句：</div>
                  <div>{drawer.contextSentence}</div>
                </div>
              )}

              <button
                onClick={handleSaveCard}
                className="w-full py-3 duo-btn bg-duo-green text-white shadow-duo-green flex items-center justify-center gap-2 text-sm"
              >
                {addedToast ? (
                  <>
                    <Check className="w-4 h-4" /> 已收入语料库！
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" /> + 收入语料库（关联当前原句）
                  </>
                )}
              </button>
            </div>
          )}

          {!isWord && grammar && (
            <div className="space-y-4">
              {/* 识别出的语法结构 */}
              <div className="flex items-center justify-between gap-2">
                <div className="px-3 py-1.5 rounded-2xl bg-purple-100 dark:bg-purple-900/50 text-purple-700 dark:text-purple-200 font-black text-sm">
                  {grammar.tenseOrPattern}
                </div>
                <button
                  onClick={() => handleSpeak(grammar.sentence)}
                  className="px-3 py-1.5 rounded-xl bg-duo-blue text-white text-xs font-bold flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" /> 朗读原句
                </button>
              </div>

              {/* 信号词高亮原句 */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-base font-bold leading-relaxed">
                {renderHighlightedSentence(grammar.sentence, grammar.signalWords)}
              </div>

              {/* 信号词作用 */}
              <div className="p-3.5 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
                <div className="text-xs font-extrabold text-duo-orange mb-1">
                  标志性信号词：{grammar.signalWords.join(' · ')}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {grammar.signalExplanation}
                </p>
              </div>

              {/* 日常口语用法 */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60">
                <div className="text-xs font-extrabold text-duo-green mb-1 flex items-center gap-1">
                  <BookOpen className="w-3.5 h-3.5" /> 老外日常什么时候用？
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {grammar.dailyUsage}
                </p>
              </div>

              {/* 2个生活例句 */}
              <div className="space-y-2">
                <div className="text-xs font-extrabold text-slate-500 dark:text-slate-400">
                  地道生活例句
                </div>
                {grammar.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex items-start justify-between gap-2"
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {ex.en}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {ex.zh}
                      </div>
                    </div>
                    <button
                      onClick={() => handleSpeak(ex.en)}
                      className="p-1.5 rounded-lg bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 shrink-0"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-duo-blue" />
                    </button>
                  </div>
                ))}
              </div>

              <button
                onClick={() => {
                  incrementMasteredPatterns();
                  closeDrawer();
                }}
                className="w-full py-3 duo-btn bg-duo-blue text-white shadow-duo-blue text-sm"
              >
                学会了！标记为已掌握 (+1 句型)
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
