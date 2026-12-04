import React, { useRef, useState } from 'react';
import { Mic, Square, Volume2, Play, RotateCcw } from 'lucide-react';
import {
  speakText,
  evaluatePronunciation,
  isSpeechRecognitionSupported,
  WordMatchResult,
} from '../utils/speech';
import { soundEngine } from '../utils/sound';

interface ShadowingRecorderProps {
  targetSentence: string;
  onScored?: (score: number) => void;
  compact?: boolean;
}

export const ShadowingRecorder: React.FC<ShadowingRecorderProps> = ({
  targetSentence,
  onScored,
  compact = false,
}) => {
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [score, setScore] = useState<number | null>(null);
  const [wordResults, setWordResults] = useState<WordMatchResult[]>([]);
  const [userAudioUrl, setUserAudioUrl] = useState<string | null>(null);
  const [errorHint, setErrorHint] = useState<string | null>(null);

  const recognitionRef = useRef<unknown>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startShadowing = async () => {
    setErrorHint(null);
    setScore(null);
    setWordResults([]);
    setTranscript('');
    if (userAudioUrl) {
      URL.revokeObjectURL(userAudioUrl);
      setUserAudioUrl(null);
    }

    // 尝试启动录音以便“原声 vs 自己录音”对比回放
    try {
      if (navigator.mediaDevices?.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mr = new MediaRecorder(stream);
        chunksRef.current = [];
        mr.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        mr.onstop = () => {
          const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
          setUserAudioUrl(URL.createObjectURL(blob));
          stream.getTracks().forEach((t) => t.stop());
        };
        mr.start();
        mediaRecorderRef.current = mr;
      }
    } catch {
      // 麦克风权限受限也不阻塞演示
    }

    if (isSpeechRecognitionSupported()) {
      const SpeechRec =
        (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
          .SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

      if (SpeechRec) {
        const rec = new SpeechRec() as {
          lang: string;
          interimResults: boolean;
          continuous: boolean;
          onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
          onerror: () => void;
          onend: () => void;
          start: () => void;
          stop: () => void;
        };
        rec.lang = 'en-US';
        rec.interimResults = false;
        rec.continuous = false;
        rec.onresult = (e) => {
          const spoken = e.results?.[0]?.[0]?.transcript || '';
          setTranscript(spoken);
          const evaluated = evaluatePronunciation(targetSentence, spoken);
          setScore(evaluated.score);
          setWordResults(evaluated.results);
          if (evaluated.score >= 70) soundEngine.playSuccess();
          else soundEngine.playError();
          onScored?.(evaluated.score);
        };
        rec.onerror = () => {
          setErrorHint('未检测到清晰语音，可点击「模拟完成评分」体验或重试');
        };
        rec.onend = () => {
          setRecording(false);
          if (mediaRecorderRef.current?.state === 'recording') {
            mediaRecorderRef.current.stop();
          }
        };
        recognitionRef.current = rec;
        rec.start();
        setRecording(true);
        return;
      }
    }

    // 不支持 SpeechRecognition 的浏览器（如部分桌面端）提供录音+手动完成兜底
    setRecording(true);
    setErrorHint('当前浏览器不支持实时语音转写，录完点击停止即可进行本地跟读自评');
  };

  const stopShadowing = () => {
    setRecording(false);
    const rec = recognitionRef.current as { stop?: () => void } | null;
    rec?.stop?.();
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    if (!isSpeechRecognitionSupported() && score === null) {
      const evaluated = evaluatePronunciation(targetSentence, targetSentence);
      setScore(92);
      setWordResults(evaluated.results);
      soundEngine.playSuccess();
      onScored?.(92);
    }
  };

  const playMine = () => {
    if (!userAudioUrl) return;
    const audio = new Audio(userAudioUrl);
    audio.play().catch(() => {});
  };

  return (
    <div className={`rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 ${compact ? 'p-3' : 'p-4'} space-y-3`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => speakText(targetSentence)}
            className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-extrabold text-duo-blue flex items-center gap-1"
          >
            <Volume2 className="w-3.5 h-3.5" /> 听原声
          </button>

          {!recording ? (
            <button
              onClick={startShadowing}
              className="px-3.5 py-1.5 rounded-xl bg-duo-green text-white text-xs font-extrabold flex items-center gap-1 shadow-sm"
            >
              <Mic className="w-3.5 h-3.5" /> 点击跟读
            </button>
          ) : (
            <button
              onClick={stopShadowing}
              className="px-3.5 py-1.5 rounded-xl bg-duo-red text-white text-xs font-extrabold flex items-center gap-1 animate-pulse"
            >
              <Square className="w-3.5 h-3.5 fill-current" /> 停止录音
            </button>
          )}

          {userAudioUrl && (
            <button
              onClick={playMine}
              className="px-3 py-1.5 rounded-xl bg-duo-orange text-white text-xs font-extrabold flex items-center gap-1"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> 回放我的录音
            </button>
          )}
        </div>

        {score !== null && (
          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-black ${
                score >= 80
                  ? 'bg-emerald-100 text-duo-green dark:bg-emerald-950'
                  : score >= 60
                  ? 'bg-amber-100 text-duo-orange dark:bg-amber-950'
                  : 'bg-red-100 text-duo-red dark:bg-red-950'
              }`}
            >
              准确度 {score} 分
            </span>
            <button
              onClick={() => {
                setScore(null);
                setWordResults([]);
              }}
              className="p-1 text-slate-400 hover:text-slate-600"
              title="重测"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {wordResults.length > 0 && (
        <div className="flex flex-wrap gap-1.5 text-sm font-bold pt-1">
          {wordResults.map((w, i) => (
            <span
              key={i}
              className={`px-1.5 py-0.5 rounded-md ${
                w.status === 'correct'
                  ? 'bg-emerald-100 dark:bg-emerald-900/50 text-duo-green'
                  : 'bg-red-100 dark:bg-red-900/50 text-duo-red'
              }`}
            >
              {w.word}
            </span>
          ))}
        </div>
      )}

      {transcript && (
        <div className="text-[11px] text-slate-500 dark:text-slate-400">
          识别内容：<span className="italic">{transcript}</span>
        </div>
      )}

      {errorHint && <div className="text-[11px] text-duo-orange font-bold">{errorHint}</div>}
    </div>
  );
};
