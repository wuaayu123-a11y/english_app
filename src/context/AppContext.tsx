import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  UserProfile,
  VocabCard,
  GrammarAnnotation,
  Level,
  ArticleMaterial,
} from '../types';
import { SEED_CARDS, SEED_ARTICLES } from '../data/seedData';
import { soundEngine } from '../utils/sound';
import { supabase, isSupabaseConfigured } from '../services/supabaseClient';

interface DrawerState {
  open: boolean;
  mode: 'word' | 'grammar';
  word?: string;
  contextSentence?: string;
  grammar?: GrammarAnnotation;
}

interface AppContextValue {
  profile: UserProfile;
  cards: VocabCard[];
  customArticles: ArticleMaterial[];
  darkMode: boolean;
  muted: boolean;
  drawer: DrawerState;
  toggleDarkMode: () => void;
  toggleMute: () => void;
  openWordDrawer: (word: string, contextSentence?: string) => void;
  openGrammarDrawer: (sentence: string, preset?: GrammarAnnotation) => void;
  closeDrawer: () => void;
  addXP: (amount: number) => void;
  completeDailyStep: (step: keyof UserProfile['dailySteps']) => void;
  addListeningMinutes: (mins: number) => void;
  incrementMasteredPatterns: () => void;
  addVocabCard: (card: Omit<VocabCard, 'id' | 'repetition' | 'interval' | 'easeFactor' | 'nextReviewAt'>) => boolean;
  updateVocabCard: (card: VocabCard) => void;
  buyShopItem: (item: 'freeze' | 'frame_gold' | 'frame_neon' | 'frame_emerald', cost: number) => boolean;
  equipFrame: (frame: string) => void;
  addCustomArticle: (title: string, content: string, level: Level) => void;
  setProfileLevel: (level: Level) => void;
  updateProfileInfo: (nickname: string, avatarEmoji: string) => void;
  needsOnboarding: boolean;
  completeOnboarding: (data: { nickname: string; avatarEmoji: string; level: Level }) => void;
}

const STORAGE_KEY_PROFILE = 'fq_user_profile_v2';
const STORAGE_KEY_ONBOARDED = 'fq_onboarded_v2';
const STORAGE_KEY_CARDS = 'fq_vocab_cards_v2';
const STORAGE_KEY_ARTICLES = 'fq_custom_articles_v1';
const STORAGE_KEY_THEME = 'fq_dark_mode_v1';

function buildInitialHeatmap(): Record<string, number> {
  const today = new Date().toISOString().slice(0, 10);
  return { [today]: 1 };
}

function generateFriendCode(seed?: string): string {
  if (seed) {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 9000;
    }
    return `FQ-${1000 + Math.abs(hash)}`;
  }
  return `FQ-${Math.floor(1000 + Math.random() * 9000)}`;
}

function createInitialProfile(): UserProfile {
  return {
    id: `user-${Math.random().toString(36).slice(2, 10)}`,
    nickname: `英语探索者${Math.floor(100 + Math.random() * 900)}`,
    friendCode: generateFriendCode(),
    avatarEmoji: '🦊',
    avatarFrame: 'default',
    level: 'L1',
    xp: 0,
    streak: 1,
    freezeCards: 1,
    ieltsEstimate: 5.0,
    listeningMinutes: 0,
    masteredPatterns: 0,
    heatmap: buildInitialHeatmap(),
    dailySteps: {
      step1Vault: false,
      step2Explore: false,
      step3Speak: false,
    },
    unlockedFrames: ['default'],
  };
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [needsOnboarding, setNeedsOnboarding] = useState<boolean>(
    () => localStorage.getItem(STORAGE_KEY_ONBOARDED) !== 'true'
  );
  const [profile, setProfile] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROFILE);
      return saved ? { ...createInitialProfile(), ...JSON.parse(saved) } : createInitialProfile();
    } catch {
      return createInitialProfile();
    }
  });

  const [cards, setCards] = useState<VocabCard[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CARDS);
      return saved ? JSON.parse(saved) : SEED_CARDS;
    } catch {
      return SEED_CARDS;
    }
  });

  const [customArticles, setCustomArticles] = useState<ArticleMaterial[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_ARTICLES);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEY_THEME) === 'true';
  });

  const [muted, setMuted] = useState<boolean>(false);

  const [drawer, setDrawer] = useState<DrawerState>({
    open: false,
    mode: 'word',
  });

  // 同步深浅色类名
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem(STORAGE_KEY_THEME, String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_PROFILE, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(cards));
  }, [cards]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ARTICLES, JSON.stringify(customArticles));
  }, [customArticles]);

  // 若配置了 Supabase，监听登录会话变化
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setProfile((prev) => ({
          ...prev,
          id: data.user!.id,
          friendCode: generateFriendCode(data.user!.id),
          nickname: data.user!.user_metadata?.nickname || data.user!.email?.split('@')[0] || prev.nickname,
        }));
      }
    });
  }, []);

  const toggleDarkMode = () => {
    soundEngine.playClick();
    setDarkMode((v) => !v);
  };

  const toggleMute = () => {
    setMuted((v) => {
      const next = !v;
      soundEngine.muted = next;
      return next;
    });
  };

  const openWordDrawer = useCallback((word: string, contextSentence?: string) => {
    soundEngine.playClick();
    setDrawer({
      open: true,
      mode: 'word',
      word: word.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, ''),
      contextSentence,
    });
  }, []);

  const openGrammarDrawer = useCallback((sentence: string, preset?: GrammarAnnotation) => {
    soundEngine.playClick();
    setDrawer({
      open: true,
      mode: 'grammar',
      contextSentence: sentence,
      grammar: preset,
    });
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawer((prev) => ({ ...prev, open: false }));
  }, []);

  const addXP = useCallback((amount: number) => {
    setProfile((prev) => {
      const nextXp = prev.xp + amount;
      let nextLevel: Level = prev.level;
      let nextIelts = prev.ieltsEstimate;
      if (nextXp >= 1500) {
        nextLevel = 'L4';
        nextIelts = 7.5;
      } else if (nextXp >= 800) {
        nextLevel = 'L3';
        nextIelts = 6.5;
      } else if (nextXp >= 300) {
        nextLevel = 'L2';
        nextIelts = 6.0;
      } else {
        nextLevel = 'L1';
        nextIelts = 5.0;
      }
      const todayKey = new Date().toISOString().slice(0, 10);
      return {
        ...prev,
        xp: nextXp,
        level: nextLevel,
        ieltsEstimate: nextIelts,
        heatmap: {
          ...prev.heatmap,
          [todayKey]: Math.min(4, (prev.heatmap[todayKey] || 1) + 1),
        },
      };
    });
  }, []);

  const completeDailyStep = useCallback((step: keyof UserProfile['dailySteps']) => {
    setProfile((prev) => {
      if (prev.dailySteps[step]) return prev;
      soundEngine.playWin();
      return {
        ...prev,
        xp: prev.xp + 30,
        dailySteps: { ...prev.dailySteps, [step]: true },
      };
    });
  }, []);

  const addListeningMinutes = useCallback((mins: number) => {
    setProfile((prev) => ({
      ...prev,
      listeningMinutes: prev.listeningMinutes + mins,
    }));
  }, []);

  const incrementMasteredPatterns = useCallback(() => {
    setProfile((prev) => ({
      ...prev,
      masteredPatterns: prev.masteredPatterns + 1,
    }));
  }, []);

  const addVocabCard = useCallback(
    (card: Omit<VocabCard, 'id' | 'repetition' | 'interval' | 'easeFactor' | 'nextReviewAt'>) => {
      const exists = cards.some((c) => c.word.toLowerCase() === card.word.toLowerCase());
      if (exists) return false;
      const newCard: VocabCard = {
        ...card,
        id: `c-${Date.now()}`,
        repetition: 0,
        interval: 0,
        easeFactor: 2.5,
        nextReviewAt: Date.now(),
      };
      setCards((prev) => [newCard, ...prev]);
      soundEngine.playSuccess();
      return true;
    },
    [cards]
  );

  const updateVocabCard = useCallback((updated: VocabCard) => {
    setCards((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  }, []);

  const buyShopItem = useCallback(
    (item: 'freeze' | 'frame_gold' | 'frame_neon' | 'frame_emerald', cost: number) => {
      if (profile.xp < cost) {
        soundEngine.playError();
        return false;
      }
      soundEngine.playWin();
      setProfile((prev) => {
        if (item === 'freeze') {
          return { ...prev, xp: prev.xp - cost, freezeCards: prev.freezeCards + 1 };
        }
        const frameName = item.replace('frame_', '');
        const frames = prev.unlockedFrames.includes(frameName)
          ? prev.unlockedFrames
          : [...prev.unlockedFrames, frameName];
        return {
          ...prev,
          xp: prev.xp - cost,
          unlockedFrames: frames,
          avatarFrame: frameName,
        };
      });
      return true;
    },
    [profile.xp]
  );

  const equipFrame = useCallback((frame: string) => {
    soundEngine.playClick();
    setProfile((prev) => ({ ...prev, avatarFrame: frame }));
  }, []);

  const addCustomArticle = useCallback((title: string, content: string, level: Level) => {
    const sentences = content
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
    const newArticle: ArticleMaterial = {
      id: `custom-${Date.now()}`,
      title: title || '我的自定义导入文章',
      level,
      topic: '自定义导入',
      readMinutes: Math.max(1, Math.ceil(content.split(/\s+/).length / 120)),
      coverEmoji: '📝',
      paragraphs: sentences.map((s, idx) => ({
        id: `cp-${idx}`,
        simpleEn: s,
        originalEn: s,
        zh: '（自定义导入段落：点击任意单词查词，或点击右侧「语法🔍」实时解析）',
      })),
    };
    setCustomArticles((prev) => [newArticle, ...prev]);
    soundEngine.playSuccess();
  }, []);

  const setProfileLevel = useCallback((level: Level) => {
    setProfile((prev) => ({ ...prev, level }));
  }, []);

  const updateProfileInfo = useCallback((nickname: string, avatarEmoji: string) => {
    setProfile((prev) => ({
      ...prev,
      nickname: nickname.trim() || prev.nickname,
      avatarEmoji,
    }));
    soundEngine.playSuccess();
  }, []);

  const completeOnboarding = useCallback(
    (data: { nickname: string; avatarEmoji: string; level: Level }) => {
      const ieltsMap: Record<Level, number> = { L1: 5.0, L2: 5.5, L3: 6.5, L4: 7.0 };
      setProfile((prev) => ({
        ...prev,
        nickname: data.nickname,
        avatarEmoji: data.avatarEmoji,
        level: data.level,
        ieltsEstimate: ieltsMap[data.level],
        xp: prev.xp + 50,
      }));
      localStorage.setItem(STORAGE_KEY_ONBOARDED, 'true');
      setNeedsOnboarding(false);
    },
    []
  );

  // 合并 SEED_ARTICLES 以确保类型引用完整
  void SEED_ARTICLES;

  return (
    <AppContext.Provider
      value={{
        profile,
        cards,
        customArticles,
        darkMode,
        muted,
        drawer,
        toggleDarkMode,
        toggleMute,
        openWordDrawer,
        openGrammarDrawer,
        closeDrawer,
        addXP,
        completeDailyStep,
        addListeningMinutes,
        incrementMasteredPatterns,
        addVocabCard,
        updateVocabCard,
        buyShopItem,
        equipFrame,
        addCustomArticle,
        setProfileLevel,
        updateProfileInfo,
        needsOnboarding,
        completeOnboarding,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
