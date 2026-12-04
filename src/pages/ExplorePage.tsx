import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Repeat,
  Mic,
  Eye,
  EyeOff,
  FilePlus2,
  Volume2,
  CheckCircle2,
} from 'lucide-react';
import { SEED_VIDEOS, SEED_ARTICLES } from '../data/seedData';
import { Level, MaterialCategory, VideoMaterial, ArticleMaterial } from '../types';
import { InteractiveText } from '../components/InteractiveText';
import { ShadowingRecorder } from '../components/ShadowingRecorder';
import { speakText, stopSpeaking } from '../utils/speech';
import { useApp } from '../context/AppContext';
import { soundEngine } from '../utils/sound';

const LEVELS: Array<'ALL' | Level> = ['ALL', 'L1', 'L2', 'L3', 'L4'];
const CATEGORIES: Array<{ id: 'ALL' | MaterialCategory; label: string }> = [
  { id: 'ALL', label: '全部题材' },
  { id: 'movie', label: '影视剧' },
  { id: 'variety', label: '综艺脱口秀' },
  { id: 'speech', label: '经典演讲' },
  { id: 'animation', label: '趣味动画' },
  { id: 'article', label: '分级文章' },
];

export const ExplorePage: React.FC = () => {
  const { customArticles, addCustomArticle, completeDailyStep, addListeningMinutes, addXP } =
    useApp();

  const [levelFilter, setLevelFilter] = useState<'ALL' | Level>('ALL');
  const [catFilter, setCatFilter] = useState<'ALL' | MaterialCategory>('ALL');

  const [activeVideo, setActiveVideo] = useState<VideoMaterial | null>(SEED_VIDEOS[0]);
  const [activeArticle, setActiveArticle] = useState<ArticleMaterial | null>(null);

  // 视频精听播放器状态
  const [currentLineIdx, setCurrentLineIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [subMode, setSubMode] = useState<'bilingual' | 'en' | 'blind'>('bilingual');
  const [rate, setRate] = useState<0.75 | 1.0 | 1.25>(1.0);
  const [loopLine, setLoopLine] = useState(false);
  const [shadowingMode, setShadowingMode] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  // 文章阅读器状态
  const [articleVersion, setArticleVersion] = useState<'simple' | 'original'>('simple');
  const [readingParaIdx, setReadingParaIdx] = useState<number | null>(null);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importTitle, setImportTitle] = useState('');
  const [importBody, setImportBody] = useState('');
  const [importLevel, setImportLevel] = useState<Level>('L2');

  const isPlayingRef = useRef(isPlaying);
  isPlayingRef.current = isPlaying;
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const allArticles = [...customArticles, ...SEED_ARTICLES];

  const filteredVideos = SEED_VIDEOS.filter(
    (v) =>
      (levelFilter === 'ALL' || v.level === levelFilter) &&
      (catFilter === 'ALL' || catFilter === v.category)
  );

  const filteredArticles = allArticles.filter(
    (a) =>
      (levelFilter === 'ALL' || a.level === levelFilter) &&
      (catFilter === 'ALL' || catFilter === 'article')
  );

  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // 同步 HTML5 视频画面播放/暂停
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.playbackRate = rate;
    if (isPlaying) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isPlaying, rate, activeVideo?.id]);

  const playVideoLine = (video: VideoMaterial, idx: number) => {
    if (idx >= video.lines.length) {
      setIsPlaying(false);
      completeDailyStep('step2Explore');
      addListeningMinutes(3);
      addXP(15);
      return;
    }
    setCurrentLineIdx(idx);
    const line = video.lines[idx];
    speakText(line.en, {
      rate,
      onEnd: () => {
        if (!isPlayingRef.current) return;
        if (shadowingMode) {
          setIsPlaying(false);
          return;
        }
        if (loopLine) {
          playVideoLine(video, idx);
        } else {
          playVideoLine(video, idx + 1);
        }
      },
    });
  };

  const togglePlayVideo = () => {
    if (!activeVideo) return;
    if (isPlaying) {
      setIsPlaying(false);
      stopSpeaking();
    } else {
      setIsPlaying(true);
      isPlayingRef.current = true;
      playVideoLine(activeVideo, currentLineIdx);
    }
  };

  const readArticleFrom = (article: ArticleMaterial, startIdx: number) => {
    if (startIdx >= article.paragraphs.length) {
      setReadingParaIdx(null);
      completeDailyStep('step2Explore');
      addXP(15);
      return;
    }
    setReadingParaIdx(startIdx);
    const p = article.paragraphs[startIdx];
    const text = articleVersion === 'simple' ? p.simpleEn : p.originalEn;
    speakText(text, {
      rate,
      onEnd: () => {
        readArticleFrom(article, startIdx + 1);
      },
    });
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importBody.trim()) return;
    addCustomArticle(importTitle.trim() || '自定义精读文章', importBody.trim(), importLevel);
    setImportTitle('');
    setImportBody('');
    setShowImportModal(false);
    setCatFilter('article');
  };

  const currentLine = activeVideo?.lines[currentLineIdx];

  return (
    <div className="space-y-4">
      {/* 顶部双维筛选 */}
      <div className="duo-card p-3.5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {LEVELS.map((lv) => (
              <button
                key={lv}
                onClick={() => setLevelFilter(lv)}
                className={`px-3 py-1 rounded-full text-xs font-extrabold shrink-0 transition-colors ${
                  levelFilter === lv
                    ? 'bg-duo-blue text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                {lv === 'ALL' ? '全部难度' : lv}
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowImportModal(true)}
            className="shrink-0 inline-flex items-center gap-1 px-3 py-1 rounded-full bg-duo-green text-white text-xs font-extrabold"
          >
            <FilePlus2 className="w-3.5 h-3.5" /> 导入文章
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => setCatFilter(c.id)}
              className={`px-3 py-1 rounded-xl text-xs font-bold shrink-0 border ${
                catFilter === c.id
                  ? 'border-duo-orange bg-amber-50 dark:bg-amber-950/50 text-duo-orange'
                  : 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* 正在精听的视频播放器（含真实视频画面 + 底部电影字幕叠加） */}
      {activeVideo && catFilter !== 'article' && (
        <section className="duo-card overflow-hidden">
          {/* 16:9 影院级视频播放区（动态剧场舞台 + 真实视频无缝加载） */}
          <div
            onClick={togglePlayVideo}
            className="relative bg-slate-950 aspect-video w-full overflow-hidden cursor-pointer"
          >
            {/* 零网络依赖彩色动态剧场舞台（视频未就绪时自动显示，绝不黑屏） */}
            <div
              className={`absolute inset-0 bg-gradient-to-br ${activeVideo.accentColor} flex flex-col items-center justify-center p-4 transition-opacity duration-500 ${
                videoReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
              }`}
            >
              <div className={`text-5xl sm:text-6xl mb-2 transition-transform duration-300 ${isPlaying ? 'scale-110 animate-bounce' : ''}`}>
                {activeVideo.coverEmoji}
              </div>
              <div className="text-white/95 font-black text-xs sm:text-sm tracking-wide">
                {activeVideo.subtitle}
              </div>
              {/* 动态声波条 */}
              <div className="flex items-end gap-1 h-6 mt-2.5">
                {[0.4, 0.9, 0.6, 1, 0.5, 0.85, 0.45, 0.75, 0.55].map((h, i) => (
                  <span
                    key={i}
                    className={`w-1.5 rounded-full bg-white/85 transition-all duration-300 ${
                      isPlaying ? 'animate-pulse' : 'opacity-50'
                    }`}
                    style={{
                      height: isPlaying ? `${Math.round(((h + ((currentLineIdx + i) % 3) * 0.15) % 1) * 20 + 6)}px` : '6px',
                    }}
                  />
                ))}
              </div>
            </div>

            {activeVideo.videoUrl && (
              <video
                ref={videoRef}
                key={activeVideo.id}
                src={activeVideo.videoUrl}
                muted
                loop
                playsInline
                onCanPlay={() => setVideoReady(true)}
                onError={() => setVideoReady(false)}
                className={`w-full h-full object-cover transition-opacity duration-500 ${
                  videoReady ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}

            {/* 顶部信息角标 */}
            <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
              <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs text-white text-[11px] font-black">
                {activeVideo.level} · {activeVideo.title}
              </span>
              <span className="px-2 py-1 rounded-full bg-black/60 text-white text-[10px] font-bold">
                {rate}x
              </span>
            </div>

            {/* 未播放时的中间大播放按钮 */}
            {!isPlaying && (
              <button
                onClick={togglePlayVideo}
                className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-duo-green/95 text-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform"
                aria-label="播放视频"
              >
                <Play className="w-7 h-7 fill-current ml-0.5" />
              </button>
            )}

            {/* 电影级底部实时字幕叠加 */}
            {currentLine && subMode !== 'blind' && (
              <div className="absolute bottom-2 inset-x-3 bg-black/70 backdrop-blur-xs rounded-xl px-3 py-2 text-center pointer-events-none">
                <div className="text-xs sm:text-sm font-extrabold text-white leading-snug">
                  {currentLine.en}
                </div>
                {subMode === 'bilingual' && (
                  <div className="text-[11px] text-amber-300 font-bold mt-0.5">
                    {currentLine.zh}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 播放控制条 */}
          <div className={`px-4 py-3 bg-gradient-to-r ${activeVideo.accentColor} text-white flex flex-wrap items-center gap-2`}>
            <button
              onClick={togglePlayVideo}
              className="px-4 py-2 rounded-2xl bg-white text-slate-900 font-black text-xs flex items-center gap-1.5 shadow-sm"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
              {isPlaying ? '暂停' : '播放精听'}
            </button>

            <button
              onClick={() => setLoopLine((v) => !v)}
              className={`px-3 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-1 ${
                loopLine ? 'bg-slate-900 text-white' : 'bg-white/20 text-white'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" /> 单句循环
            </button>

            <button
              onClick={() => {
                const next = rate === 1.0 ? 0.75 : rate === 0.75 ? 1.25 : 1.0;
                setRate(next);
              }}
              className="px-3 py-2 rounded-2xl bg-white/20 text-white text-xs font-extrabold"
            >
              {rate}x 语速
            </button>

            <button
              onClick={() =>
                setSubMode((m) => (m === 'bilingual' ? 'en' : m === 'en' ? 'blind' : 'bilingual'))
              }
              className="px-3 py-2 rounded-2xl bg-white/20 text-white text-xs font-extrabold flex items-center gap-1"
            >
              {subMode === 'blind' ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {subMode === 'bilingual' ? '双语字幕' : subMode === 'en' ? '纯英字幕' : '盲听模式'}
            </button>

            <button
              onClick={() => {
                soundEngine.playClick();
                setShadowingMode((v) => !v);
              }}
              className={`px-3 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-1 ${
                shadowingMode ? 'bg-duo-orange text-white shadow-sm' : 'bg-white/20 text-white'
              }`}
            >
              <Mic className="w-3.5 h-3.5" /> {shadowingMode ? '跟读模式：开启' : '一键跟读模式'}
            </button>
          </div>

          {/* 字幕列表（支持划词 + 语法🔍 + 跟读） */}
          <div className="p-4 space-y-3">
            {activeVideo.lines.map((line, idx) => {
              const active = idx === currentLineIdx;
              return (
                <div
                  key={line.id}
                  onClick={() => {
                    setCurrentLineIdx(idx);
                    speakText(line.en, { rate });
                  }}
                  className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer space-y-2 ${
                    active
                      ? 'border-duo-blue bg-sky-50/70 dark:bg-sky-950/30'
                      : 'border-slate-100 dark:border-slate-800 hover:border-slate-200'
                  }`}
                >
                  {subMode === 'blind' ? (
                    <div className="text-xs font-bold text-slate-400 italic">
                      盲听训练中… 点击播放第 {idx + 1} 句，或切换字幕查看文本
                    </div>
                  ) : (
                    <>
                      <InteractiveText
                        sentence={line.en}
                        highlights={line.highlights}
                        grammarPreset={line.grammar}
                        className="text-sm font-bold"
                      />
                      {subMode === 'bilingual' && (
                        <div className="text-xs text-slate-500 dark:text-slate-400">{line.zh}</div>
                      )}
                    </>
                  )}

                  {shadowingMode && active && (
                    <div onClick={(e) => e.stopPropagation()}>
                      <ShadowingRecorder
                        targetSentence={line.en}
                        compact
                        onScored={() => addXP(10)}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 视频素材选择列表 */}
      {filteredVideos.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-black text-slate-600 dark:text-slate-300 px-1">
            精选视频精听切片
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredVideos.map((v) => (
              <button
                key={v.id}
                onClick={() => {
                  stopSpeaking();
                  setIsPlaying(false);
                  setVideoReady(false);
                  setActiveVideo(v);
                  setActiveArticle(null);
                  setCurrentLineIdx(0);
                }}
                className={`duo-card p-3.5 text-left flex items-center gap-3 transition-all ${
                  activeVideo?.id === v.id && !activeArticle
                    ? 'border-duo-blue ring-2 ring-duo-blue/20'
                    : 'hover:border-slate-300'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl shrink-0">
                  {v.coverEmoji}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded-md bg-duo-green/15 text-duo-green text-[10px] font-black">
                      {v.level}
                    </span>
                    <span className="text-[11px] text-slate-400 truncate">{v.subtitle}</span>
                  </div>
                  <div className="font-extrabold text-sm text-slate-800 dark:text-slate-100 truncate mt-0.5">
                    {v.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 分级文章阅读器 */}
      {activeArticle && (
        <section className="duo-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="px-2 py-0.5 rounded-full bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 text-xs font-black">
                {activeArticle.level} · {activeArticle.topic}
              </span>
              <h2 className="text-lg font-black mt-1">{activeArticle.title}</h2>
            </div>

            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                <button
                  onClick={() => setArticleVersion('simple')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                    articleVersion === 'simple'
                      ? 'bg-white dark:bg-slate-700 text-duo-green shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  简化版
                </button>
                <button
                  onClick={() => setArticleVersion('original')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${
                    articleVersion === 'original'
                      ? 'bg-white dark:bg-slate-700 text-duo-blue shadow-xs'
                      : 'text-slate-500'
                  }`}
                >
                  原版
                </button>
              </div>

              <button
                onClick={() => {
                  if (readingParaIdx !== null) {
                    stopSpeaking();
                    setReadingParaIdx(null);
                  } else {
                    readArticleFrom(activeArticle, 0);
                  }
                }}
                className="px-3 py-1.5 rounded-xl bg-duo-blue text-white text-xs font-extrabold flex items-center gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" />
                {readingParaIdx !== null ? '停止朗读' : '整段朗读跟随'}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {activeArticle.paragraphs.map((p, idx) => {
              const text = articleVersion === 'simple' ? p.simpleEn : p.originalEn;
              const highlighting = readingParaIdx === idx;
              return (
                <div
                  key={p.id}
                  className={`p-4 rounded-2xl border transition-all space-y-2 ${
                    highlighting
                      ? 'border-duo-green bg-emerald-50/70 dark:bg-emerald-950/30 ring-2 ring-duo-green/20'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <InteractiveText sentence={text} grammarPreset={p.grammar} className="text-sm font-bold" />
                  <p className="text-xs text-slate-500 dark:text-slate-400">{p.zh}</p>
                </div>
              );
            })}
          </div>

          <button
            onClick={() => {
              completeDailyStep('step2Explore');
              addXP(20);
            }}
            className="w-full py-3 duo-btn bg-duo-green text-white shadow-duo-green text-sm flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" /> 完成本篇精读打卡 (+20 XP)
          </button>
        </section>
      )}

      {/* 分级文章列表 */}
      {filteredArticles.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-black text-slate-600 dark:text-slate-300 px-1">
            L1-L4 分级双版本文章（点击阅读）
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filteredArticles.map((art) => (
              <button
                key={art.id}
                onClick={() => {
                  stopSpeaking();
                  setReadingParaIdx(null);
                  setActiveArticle(art);
                }}
                className={`duo-card p-3.5 text-left flex items-center gap-3 transition-all ${
                  activeArticle?.id === art.id ? 'border-duo-green ring-2 ring-duo-green/20' : ''
                }`}
              >
                <div className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-2xl shrink-0">
                  {art.coverEmoji}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded-md bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300 text-[10px] font-black">
                      {art.level}
                    </span>
                    <span className="text-[11px] text-slate-400">{art.topic} · {art.readMinutes} min</span>
                  </div>
                  <div className="font-extrabold text-sm text-slate-800 dark:text-slate-100 truncate mt-0.5">
                    {art.title}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* 自定义文章导入弹窗 */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleImportSubmit}
            className="duo-card w-full max-w-md p-5 space-y-3 shadow-2xl"
          >
            <h3 className="text-base font-black">导入自定义英文文章</h3>
            <p className="text-xs text-slate-500">
              粘贴任意英文段落，系统将自动拆句并启用划词词形解析与语法🔍分析。
            </p>
            <input
              type="text"
              placeholder="文章标题（例如：My Favorite Ted Talk）"
              value={importTitle}
              onChange={(e) => setImportTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <select
              value={importLevel}
              onChange={(e) => setImportLevel(e.target.value as Level)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            >
              <option value="L1">L1 筑基</option>
              <option value="L2">L2 进阶 (B1)</option>
              <option value="L3">L3 突破 (B2)</option>
              <option value="L4">L4 成熟 (雅思7.0+)</option>
            </select>
            <textarea
              rows={5}
              required
              placeholder="请粘贴英文正文（按换行分段）..."
              value={importBody}
              onChange={(e) => setImportBody(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-4 py-2 duo-btn bg-duo-green text-white text-xs shadow-duo-green"
              >
                导入并阅读
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
