// 免费词典真人发音 + Web Speech API 兜底 + 语音跟读比对引擎

export type AccentType = 'en-US' | 'en-GB';

const audioCache = new Map<string, string>();

/**
 * 播放英文单词或句子发音
 * 单词优先尝试调用免费 dictionaryapi.dev 真人音频，失败或句子则回退至 Web Speech API
 */
export async function speakText(
  text: string,
  options: { accent?: AccentType; rate?: number; pitch?: number; onEnd?: () => void } = {}
): Promise<void> {
  const { accent = 'en-US', rate = 1.0, pitch = 1.0, onEnd } = options;
  const clean = text.trim();
  if (!clean) {
    onEnd?.();
    return;
  }

  const isSingleWord = /^[a-zA-Z'-]+$/.test(clean);

  // 单词且语速为正常时尝试真人音频（Web Speech 支持更精细的 0.75x 变速和英美音调）
  if (isSingleWord && rate === 1.0) {
    const cacheKey = `${clean.toLowerCase()}_${accent}`;
    let audioUrl = audioCache.get(cacheKey);
    if (!audioUrl) {
      try {
        const res = await fetch(
          `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean.toLowerCase())}`
        );
        if (res.ok) {
          const data = await res.json();
          const phonetics: Array<{ audio?: string }> = data?.[0]?.phonetics || [];
          const targetHint = accent === 'en-GB' ? '-uk' : '-us';
          const matched =
            phonetics.find((p) => p.audio && p.audio.includes(targetHint)) ||
            phonetics.find((p) => p.audio && p.audio.length > 0);
          if (matched?.audio) {
            audioUrl = matched.audio.startsWith('//') ? `https:${matched.audio}` : matched.audio;
            audioCache.set(cacheKey, audioUrl);
          }
        }
      } catch {
        // 网络不可用时静默回退至 Web Speech API
      }
    }

    if (audioUrl) {
      try {
        const audio = new Audio(audioUrl);
        audio.playbackRate = rate;
        audio.onended = () => onEnd?.();
        await audio.play();
        return;
      } catch {
        // 回退
      }
    }
  }

  // Web Speech API 兜底
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = accent;
    utter.rate = rate;
    utter.pitch = pitch;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find((v) => v.lang.toLowerCase().startsWith(accent.toLowerCase()));
    if (preferred) utter.voice = preferred;
    utter.onend = () => onEnd?.();
    utter.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utter);
  } else {
    onEnd?.();
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export interface WordMatchResult {
  word: string;
  status: 'correct' | 'wrong' | 'missing';
}

/**
 * 逐词比对跟读文本与目标原句，返回标绿/标红结果与总分
 */
export function evaluatePronunciation(
  targetSentence: string,
  spokenText: string
): { score: number; results: WordMatchResult[] } {
  const normalize = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9'\s]/g, '')
      .split(/\s+/)
      .filter(Boolean);

  const targetRaw = targetSentence.trim().split(/\s+/);
  const targetNorm = normalize(targetSentence);
  const spokenNorm = normalize(spokenText);

  if (targetNorm.length === 0) {
    return { score: 0, results: [] };
  }

  let matchedCount = 0;
  const spokenSet = new Set(spokenNorm);

  const results: WordMatchResult[] = targetRaw.map((raw) => {
    const clean = raw.toLowerCase().replace(/[^a-z0-9']/g, '');
    if (!clean) return { word: raw, status: 'correct' };
    if (spokenSet.has(clean)) {
      matchedCount++;
      return { word: raw, status: 'correct' };
    }
    // 模糊前缀匹配（处理轻微词尾识别差异）
    const fuzzy = spokenNorm.some(
      (sw) => sw.length >= 3 && clean.length >= 3 && (sw.startsWith(clean.slice(0, 3)) || clean.startsWith(sw.slice(0, 3)))
    );
    if (fuzzy) {
      matchedCount += 0.6;
      return { word: raw, status: 'wrong' };
    }
    return { word: raw, status: 'missing' };
  });

  const score = Math.min(100, Math.max(0, Math.round((matchedCount / targetNorm.length) * 100)));
  return { score, results };
}

/**
 * 检测浏览器是否支持 Web Speech Recognition
 */
export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(
    (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
      .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition
  );
}
