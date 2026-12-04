export type Level = 'L1' | 'L2' | 'L3' | 'L4';

export type MaterialCategory =
  | 'movie'     // 影视剧
  | 'variety'   // 综艺脱口秀
  | 'speech'    // 经典演讲
  | 'animation' // 趣味动画
  | 'article';  // 分级文章

export interface GrammarAnnotation {
  sentence: string;
  tenseOrPattern: string;        // 时态或从句/特殊句型名称
  signalWords: string[];         // 信号词列表
  signalExplanation: string;     // 信号词作用解释
  dailyUsage: string;            // 老外日常口语使用场景说明
  examples: Array<{
    en: string;
    zh: string;
  }>;
}

export interface SubtitleLine {
  id: string;
  startSec: number;
  endSec: number;
  en: string;
  zh: string;
  highlights?: string[];         // 重点词汇/地道表达
  grammar?: GrammarAnnotation;   // 预置逐句语法精析
}

export interface VideoMaterial {
  id: string;
  title: string;
  subtitle: string;
  level: Level;
  category: Exclude<MaterialCategory, 'article'>;
  durationSec: number;
  coverEmoji: string;
  accentColor: string;
  sourceNote: string;
  videoUrl?: string;
  lines: SubtitleLine[];
}

export interface ArticleParagraph {
  id: string;
  simpleEn: string;
  originalEn: string;
  zh: string;
  grammar?: GrammarAnnotation;
}

export interface ArticleMaterial {
  id: string;
  title: string;
  level: Level;
  topic: string;
  readMinutes: number;
  coverEmoji: string;
  paragraphs: ArticleParagraph[];
}

export interface WordMorphology {
  word: string;
  phonetic: string;
  pos: string;
  meaning: string;
  collocations: string[];
  forms: Array<{
    label: string;
    value: string;
  }>;
}

export interface VocabCard {
  id: string;
  word: string;
  chunk: string;           // 核心语块
  meaning: string;
  phonetic: string;
  exampleEn: string;
  exampleZh: string;
  level: Level;
  formsSummary: string;    // 词形变化摘要
  // SM-2 间隔重复字段
  repetition: number;
  interval: number;        // 天数
  easeFactor: number;
  nextReviewAt: number;    // 时间戳
}

export interface SpeakScript {
  id: string;
  title: string;
  mode: 'clip' | 'ielts';  // 影视/综艺/演讲切片 vs 雅思场景
  tag: string;
  level: Level;
  lines: Array<{
    id: string;
    speaker: string;
    en: string;
    zh: string;
    idioms: string[];      // 高分地道表达
    grammar?: GrammarAnnotation;
  }>;
}

export interface UserProfile {
  id: string;
  nickname: string;
  friendCode: string;
  avatarEmoji: string;
  avatarFrame: string;     // 'default' | 'gold' | 'neon' | 'emerald'
  level: Level;
  xp: number;
  streak: number;
  freezeCards: number;
  ieltsEstimate: number;
  listeningMinutes: number;
  masteredPatterns: number;
  heatmap: Record<string, number>; // YYYY-MM-DD -> 打卡强度 1..4
  dailySteps: {
    step1Vault: boolean;
    step2Explore: boolean;
    step3Speak: boolean;
  };
  unlockedFrames: string[];
}

export interface FriendItem {
  id: string;
  nickname: string;
  friendCode: string;
  avatarEmoji: string;
  level: Level;
  sharedStreak: number;
  lastPokedAt?: number;
  online: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: number;
}
