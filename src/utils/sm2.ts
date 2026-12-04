import { VocabCard } from '../types';

/**
 * SM-2 间隔重复算法
 * quality: 1 (忘记) | 3 (模糊) | 4 (掌握) | 5 (秒懂)
 */
export function calculateSM2(card: VocabCard, quality: 1 | 3 | 4 | 5): VocabCard {
  let { repetition, interval, easeFactor } = card;

  if (quality < 3) {
    repetition = 0;
    interval = 1;
  } else {
    if (repetition === 0) {
      interval = 1;
    } else if (repetition === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * easeFactor);
    }
    repetition += 1;
  }

  easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (easeFactor < 1.3) easeFactor = 1.3;

  const nextReviewAt = Date.now() + interval * 24 * 60 * 60 * 1000;

  return {
    ...card,
    repetition,
    interval,
    easeFactor: Number(easeFactor.toFixed(2)),
    nextReviewAt,
  };
}

/**
 * 为多邻国式闯关生成打乱词块
 */
export function shuffleWords(sentence: string): string[] {
  const words = sentence
    .replace(/[.,!?"]/g, '')
    .split(/\s+/)
    .filter(Boolean);
  const copy = [...words];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  // 确保尽量与原顺序不同
  if (copy.join(' ') === words.join(' ') && copy.length > 1) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }
  return copy;
}

/**
 * 为语境完形填空生成挖空句子与4个干扰选项（含词形变化考察）
 */
export function buildClozeQuestion(card: VocabCard): {
  maskedSentence: string;
  correctAnswer: string;
  options: string[];
} {
  const target = card.word.toLowerCase();
  const words = card.exampleEn.split(/\s+/);
  let matchedWord = card.word;

  const maskedWords = words.map((w) => {
    const clean = w.replace(/[^a-zA-Z]/g, '').toLowerCase();
    if (clean === target || (clean.length >= 4 && clean.startsWith(target.slice(0, 4)))) {
      matchedWord = w.replace(/[^a-zA-Z'-]/g, '');
      return w.replace(/[a-zA-Z'-]+/, '______');
    }
    return w;
  });

  // 如果原句没匹配到，则兜底挖空第一个长词
  const maskedSentence = maskedWords.join(' ').includes('______')
    ? maskedWords.join(' ')
    : `${card.exampleEn} ( ______ )`;

  const base = matchedWord.toLowerCase();
  const distractors = new Set<string>([matchedWord]);
  const candidates = [
    base.endsWith('s') ? base.slice(0, -1) : `${base}s`,
    base.endsWith('ed') ? base.slice(0, -2) : `${base}ed`,
    base.endsWith('ing') ? base.slice(0, -3) : `${base}ing`,
    `${base}ly`,
  ];
  for (const c of candidates) {
    if (distractors.size < 4 && c !== matchedWord.toLowerCase()) {
      distractors.add(c);
    }
  }

  const options = Array.from(distractors).sort(() => Math.random() - 0.5);
  return {
    maskedSentence,
    correctAnswer: matchedWord,
    options,
  };
}
