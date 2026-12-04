import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Sparkles, CheckCircle2, X, Layers, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { calculateSM2, shuffleWords, buildClozeQuestion } from '../utils/sm2';
import { speakText } from '../utils/speech';
import { soundEngine } from '../utils/sound';
import { InteractiveText } from '../components/InteractiveText';
import { VocabCard } from '../types';

type QuizType = 'listen_arrange' | 'cloze' | 'zh_to_en' | 'spelling';

interface QuizItem {
  card: VocabCard;
  type: QuizType;
  shuffledWords: string[];
  cloze?: ReturnType<typeof buildClozeQuestion>;
}

export const VaultPage: React.FC = () => {
  const { cards, updateVocabCard, addXP, completeDailyStep } = useApp();
  const [quizActive, setQuizActive] = useState(false);
  const [quizItems, setQuizItems] = useState<QuizItem[]>([]);
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [spellingInput, setSpellingInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [sessionDone, setSessionDone] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const dueCards = useMemo(
    () => cards.filter((c) => c.nextReviewAt <= Date.now()),
    [cards]
  );

  const startQuiz = () => {
    const pool = (dueCards.length > 0 ? dueCards : cards).slice(0, 6);
    const types: QuizType[] = ['spelling', 'listen_arrange', 'cloze', 'zh_to_en'];
    const items: QuizItem[] = pool.map((card, i) => {
      const t = types[i % types.length];
      return {
        card,
        type: t,
        shuffledWords: shuffleWords(card.exampleEn),
        cloze: t === 'cloze' ? buildClozeQuestion(card) : undefined,
      };
    });
    setQuizItems(items);
    setStepIdx(0);
    setSelectedWords([]);
    setSelectedOption(null);
    setSpellingInput('');
    setFeedback(null);
    setSessionDone(false);
    setQuizActive(true);
    if (items[0]?.type === 'listen_arrange') {
      speakText(items[0].card.exampleEn);
    } else if (items[0]?.type === 'spelling') {
      speakText(items[0].card.word);
    }
  };

  const currentItem = quizItems[stepIdx];

  const handleCheck = () => {
    if (!currentItem) return;
    let isCorrect = false;
    if (currentItem.type === 'spelling') {
      isCorrect = spellingInput.trim().toLowerCase() === currentItem.card.word.toLowerCase();
    } else if (currentItem.type === 'cloze' && currentItem.cloze) {
      isCorrect =
        selectedOption?.toLowerCase() === currentItem.cloze.correctAnswer.toLowerCase();
    } else {
      const targetClean = currentItem.card.exampleEn
        .replace(/[.,!?"]/g, '')
        .toLowerCase()
        .trim();
      const userClean = selectedWords.join(' ').toLowerCase().trim();
      isCorrect = targetClean === userClean;
    }

    if (isCorrect) {
      soundEngine.playSuccess();
      setFeedback('correct');
      updateVocabCard(calculateSM2(currentItem.card, 5));
      addXP(15);
    } else {
      soundEngine.playError();
      setFeedback('wrong');
      updateVocabCard(calculateSM2(currentItem.card, 1));
    }
  };

  const handleNext = () => {
    if (stepIdx + 1 >= quizItems.length) {
      soundEngine.playWin();
      setSessionDone(true);
      completeDailyStep('step1Vault');
      return;
    }
    const nextIdx = stepIdx + 1;
    setStepIdx(nextIdx);
    setSelectedWords([]);
    setSelectedOption(null);
    setSpellingInput('');
    setFeedback(null);
    if (quizItems[nextIdx]?.type === 'listen_arrange') {
      speakText(quizItems[nextIdx].card.exampleEn);
    } else if (quizItems[nextIdx]?.type === 'spelling') {
      speakText(quizItems[nextIdx].card.word);
    }
  };

  const filteredCards = cards.filter(
    (c) =>
      c.word.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.meaning.includes(searchQuery) ||
      c.chunk.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // 全屏闯关视图
  if (quizActive) {
    return (
      <div className="fixed inset-0 z-40 bg-white dark:bg-slate-950 flex flex-col p-4 sm:p-6">
        <div className="max-w-xl w-full mx-auto flex-1 flex flex-col justify-between">
          {/* 顶部进度条 */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setQuizActive(false)}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex-1 h-3.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-duo-green transition-all duration-300 rounded-full"
                style={{
                  width: `${sessionDone ? 100 : Math.round(((stepIdx + 1) / quizItems.length) * 100)}%`,
                }}
              />
            </div>
            <span className="text-xs font-black text-slate-400">
              {Math.min(stepIdx + 1, quizItems.length)}/{quizItems.length}
            </span>
          </div>

          {/* 答题区 */}
          {sessionDone ? (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center space-y-4 my-auto"
            >
              <div className="text-6xl">🎉</div>
              <h2 className="text-2xl font-black text-duo-green">本轮 SM-2 闯关完成！</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                已根据你的答题表现自动安排下次复习时间，并获得 +30 XP 每日任务奖励！
              </p>
              <button
                onClick={() => setQuizActive(false)}
                className="px-8 py-3 duo-btn bg-duo-green text-white shadow-duo-green"
              >
                返回语料库
              </button>
            </motion.div>
          ) : (
            currentItem && (
              <div className="my-auto space-y-6">
                <div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-black bg-sky-100 dark:bg-sky-900/50 text-duo-blue">
                    {currentItem.type === 'spelling'
                      ? '⌨️ 听音单词拼写'
                      : currentItem.type === 'listen_arrange'
                      ? '🎧 听音拼句'
                      : currentItem.type === 'cloze'
                      ? '🧩 语境完形（词形考察）'
                      : '🇨🇳 中译英拼句'}
                  </span>
                  <h2 className="text-lg font-black mt-3">
                    {currentItem.type === 'spelling' && `请拼写「${currentItem.card.meaning}」`}
                    {currentItem.type === 'listen_arrange' && '点击播放音频，按顺序拼接听到的句子'}
                    {currentItem.type === 'cloze' && '选择最符合语境与词形变化的选项'}
                    {currentItem.type === 'zh_to_en' && currentItem.card.exampleZh}
                  </h2>
                </div>

                {currentItem.type === 'listen_arrange' && (
                  <button
                    onClick={() => speakText(currentItem.card.exampleEn)}
                    className="px-5 py-3 duo-btn bg-duo-blue text-white shadow-duo-blue inline-flex items-center gap-2 text-sm"
                  >
                    <Volume2 className="w-5 h-5" /> 播放原句音频
                  </button>
                )}

                {currentItem.type === 'spelling' ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speakText(currentItem.card.word)}
                        className="px-4 py-2.5 duo-btn bg-duo-blue text-white shadow-duo-blue inline-flex items-center gap-2 text-xs"
                      >
                        <Volume2 className="w-4 h-4" /> 听单词发音
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSpellingInput((prev) =>
                            prev.length < currentItem.card.word.length
                              ? currentItem.card.word.slice(0, prev.length + 1)
                              : prev
                          )
                        }
                        className="px-3.5 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-duo-orange text-xs font-extrabold"
                      >
                        💡 提示一个字母
                      </button>
                    </div>
                    <input
                      type="text"
                      autoFocus
                      disabled={feedback !== null}
                      placeholder={`共 ${currentItem.card.word.length} 个字母（${currentItem.card.word[0]}...）`}
                      value={spellingInput}
                      onChange={(e) => setSpellingInput(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-lg font-black tracking-wider text-center focus:outline-none focus:border-duo-blue"
                    />
                    <div className="text-xs text-slate-400 text-center">
                      音标：{currentItem.card.phonetic || `/${currentItem.card.word}/`} · 语块参考：{currentItem.card.formsSummary}
                    </div>
                  </div>
                ) : currentItem.type === 'cloze' && currentItem.cloze ? (
                  <div className="space-y-4">
                    <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 text-base font-bold">
                      {currentItem.cloze.maskedSentence}
                      <div className="text-xs text-slate-400 mt-1">{currentItem.card.exampleZh}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {currentItem.cloze.options.map((opt) => (
                        <button
                          key={opt}
                          disabled={feedback !== null}
                          onClick={() => {
                            soundEngine.playClick();
                            setSelectedOption(opt);
                          }}
                          className={`p-3.5 rounded-2xl border-2 font-extrabold text-sm transition-all ${
                            selectedOption === opt
                              ? 'border-duo-blue bg-sky-50 dark:bg-sky-950/50 text-duo-blue'
                              : 'border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* 已选词区 */}
                    <div className="min-h-[68px] p-3.5 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-wrap gap-2">
                      {selectedWords.map((w, i) => (
                        <button
                          key={`${w}-${i}`}
                          disabled={feedback !== null}
                          onClick={() =>
                            setSelectedWords((prev) => prev.filter((_, idx) => idx !== i))
                          }
                          className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 font-bold text-sm shadow-xs"
                        >
                          {w}
                        </button>
                      ))}
                    </div>

                    {/* 候选词块 */}
                    <div className="flex flex-wrap gap-2">
                      {currentItem.shuffledWords.map((w, i) => {
                        const usedCount = selectedWords.filter((sw) => sw === w).length;
                        const totalCount = currentItem.shuffledWords.filter((sw) => sw === w).length;
                        const disabled = usedCount >= totalCount || feedback !== null;
                        return (
                          <button
                            key={`${w}-${i}`}
                            disabled={disabled}
                            onClick={() => {
                              soundEngine.playClick();
                              setSelectedWords((prev) => [...prev, w]);
                            }}
                            className={`px-3 py-1.5 rounded-xl border-2 font-bold text-sm transition-all ${
                              disabled
                                ? 'opacity-25 border-slate-200 dark:border-slate-800'
                                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-duo-blue'
                            }`}
                          >
                            {w}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )
          )}

          {/* 底部校验栏 */}
          {!sessionDone && (
            <div
              className={`p-4 rounded-3xl border-2 transition-colors ${
                feedback === 'correct'
                  ? 'bg-emerald-50 dark:bg-emerald-950/60 border-duo-green'
                  : feedback === 'wrong'
                  ? 'bg-red-50 dark:bg-red-950/60 border-duo-red'
                  : 'border-transparent'
              }`}
            >
              {feedback && currentItem && (
                <div className="mb-3 text-sm font-extrabold">
                  {feedback === 'correct' ? (
                    <span className="text-duo-green">✨ 太棒了！+15 XP</span>
                  ) : (
                    <div className="text-duo-red">
                      正确答案：
                      <span className="underline">
                        {currentItem.type === 'spelling'
                          ? currentItem.card.word
                          : currentItem.card.exampleEn}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {feedback === null ? (
                <button
                  onClick={handleCheck}
                  disabled={
                    currentItem?.type === 'spelling'
                      ? !spellingInput.trim()
                      : currentItem?.type === 'cloze'
                      ? !selectedOption
                      : selectedWords.length === 0
                  }
                  className="w-full py-3.5 duo-btn bg-duo-green text-white shadow-duo-green disabled:opacity-40"
                >
                  检查答案
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className={`w-full py-3.5 duo-btn text-white ${
                    feedback === 'correct'
                      ? 'bg-duo-green shadow-duo-green'
                      : 'bg-duo-orange shadow-duo-orange'
                  }`}
                >
                  继续下一题
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* SM-2 复习入口卡片 */}
      <section className="duo-card p-5 bg-gradient-to-br from-emerald-50 to-sky-50 dark:from-slate-900 dark:to-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-black text-duo-green">
            <Sparkles className="w-4 h-4" /> SM-2 间隔重复算法
          </div>
          <h2 className="text-xl font-black mt-1">
            今日待复习语料：<span className="text-duo-orange">{dueCards.length}</span> 张
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            共收录 {cards.length} 张核心语块卡片 · 支持听音拼句 / 语境完形 / 中译英
          </p>
        </div>
        <button
          onClick={startQuiz}
          className="px-6 py-3 duo-btn bg-duo-green text-white shadow-duo-green text-sm shrink-0 flex items-center justify-center gap-2"
        >
          <RotateCcw className="w-4 h-4" /> 开始多邻国式闯关
        </button>
      </section>

      {/* 搜索语料库 */}
      <div className="flex items-center gap-2">
        <input
          type="text"
          placeholder="搜索单词、语块或中文释义..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-4 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-bold focus:outline-none focus:border-duo-blue"
        />
      </div>

      {/* 语料卡片列表 */}
      <div className="space-y-3">
        {filteredCards.map((card) => (
          <div key={card.id} className="duo-card p-4 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-base font-black text-slate-900 dark:text-white">
                    {card.chunk}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{card.phonetic}</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-sky-100 dark:bg-sky-900/50 text-duo-blue text-[10px] font-black">
                    {card.level}
                  </span>
                </div>
                <div className="text-xs font-bold text-duo-green mt-0.5">{card.meaning}</div>
              </div>
              <button
                onClick={() => speakText(card.exampleEn)}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-duo-blue hover:bg-sky-100"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            <div className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" /> 词形变化：{card.formsSummary}
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-1">
              <InteractiveText sentence={card.exampleEn} className="text-sm font-bold" />
              <div className="text-xs text-slate-500 dark:text-slate-400">{card.exampleZh}</div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
              <span>已重复 {card.repetition} 次 · 间隔 {card.interval} 天</span>
              {card.nextReviewAt > Date.now() && (
                <span className="inline-flex items-center gap-1 text-duo-green font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 记忆稳固
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
