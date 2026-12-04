import React, { useEffect, useRef, useState } from 'react';
import { Bomb, Brush, Swords, Undo2, Trash2, Volume2 } from 'lucide-react';
import { Level } from '../../types';
import { GAME_WORD_BANK, BOSS_RAID_QUESTIONS } from '../../data/seedData';
import { soundEngine } from '../../utils/sound';
import { speakText } from '../../utils/speech';
import { useApp } from '../../context/AppContext';
import { subscribeRoom } from './RealtimeHub';

interface EnglishGamesProps {
  roomCode: string;
}

export const EnglishGames: React.FC<EnglishGamesProps> = ({ roomCode }) => {
  const { addXP, profile } = useApp();
  const [activeGame, setActiveGame] = useState<'bomb' | 'draw' | 'boss'>('bomb');
  const [gameLevel, setGameLevel] = useState<Level>(profile.level);

  // ================= 1. 单词拆弹 (Word Bomb) =================
  const [bombMode, setBombMode] = useState<'1v1' | 'coop60'>('1v1');
  const [bombStarted, setBombStarted] = useState(false);
  const [combo, setCombo] = useState('ca');
  const [bombTimer, setBombTimer] = useState(10);
  const [bombInput, setBombInput] = useState('');
  const [bombTurn, setBombTurn] = useState<'me' | 'opponent'>('me');
  const [bombScore, setBombScore] = useState(0);
  const [usedWords, setUsedWords] = useState<string[]>([]);
  const [bombMsg, setBombMsg] = useState<string | null>(null);

  const pickCombo = (lv: Level) => {
    const arr = GAME_WORD_BANK[lv].bombCombos;
    return arr[Math.floor(Math.random() * arr.length)];
  };

  useEffect(() => {
    if (!bombStarted) return;
    const t = setInterval(() => {
      setBombTimer((prev) => {
        if (prev <= 1) {
          soundEngine.playError();
          setBombStarted(false);
          setBombMsg(
            bombMode === 'coop60'
              ? `时间到！双人合作共拆弹 ${bombScore} 词 (+${bombScore * 5} XP)`
              : bombTurn === 'me'
              ? '💥 炸弹在你手中引爆！对手获胜'
              : '🎉 炸弹在对手手中引爆！你获胜 (+25 XP)'
          );
          if (bombTurn === 'opponent' || bombMode === 'coop60') {
            addXP(bombMode === 'coop60' ? bombScore * 5 : 25);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [bombStarted, bombMode, bombTurn, bombScore, addXP]);

  // 模拟对手在 1v1 模式下 2.5 秒后传回炸弹
  useEffect(() => {
    if (!bombStarted || bombMode !== '1v1' || bombTurn !== 'opponent') return;
    const t = setTimeout(() => {
      soundEngine.playClick();
      setCombo(pickCombo(gameLevel));
      setBombTimer(10);
      setBombTurn('me');
      setBombMsg('对手已接招并传回炸弹！快输入包含新字母组合的单词！');
    }, 2200);
    return () => clearTimeout(t);
  }, [bombStarted, bombMode, bombTurn, gameLevel]);

  const startBomb = () => {
    soundEngine.playClick();
    setCombo(pickCombo(gameLevel));
    setBombTimer(bombMode === 'coop60' ? 60 : 10);
    setBombScore(0);
    setUsedWords([]);
    setBombTurn('me');
    setBombMsg(null);
    setBombStarted(true);
  };

  const submitBombWord = (e: React.FormEvent) => {
    e.preventDefault();
    const w = bombInput.trim().toLowerCase();
    if (!w || w.length < 3) {
      soundEngine.playError();
      setBombMsg('请输入至少 3 个字母的英文单词！');
      return;
    }
    if (!w.includes(combo.toLowerCase())) {
      soundEngine.playError();
      setBombMsg(`单词必须包含字母组合 "${combo.toUpperCase()}"！`);
      return;
    }
    if (usedWords.includes(w)) {
      soundEngine.playError();
      setBombMsg('这个词已经用过啦，换一个！');
      return;
    }
    soundEngine.playSuccess();
    setUsedWords((prev) => [...prev, w]);
    setBombInput('');
    setBombScore((s) => s + 1);
    addXP(5);
    if (bombMode === '1v1') {
      const nextCombo = pickCombo(gameLevel);
      setBombTurn('opponent');
      setBombTimer(10);
      setBombMsg(`漂亮！"${w}" 成功拆弹，已传给对手！`);
      roomRef.current?.send({
        type: 'bomb_pass',
        senderId: profile.id,
        payload: { nextCombo, word: w },
      });
    } else {
      setCombo(pickCombo(gameLevel));
      setBombMsg(`合作连击 +1！(${w})`);
    }
  };

  // ================= 2. 英语你画我猜 (Draw & Guess) =================
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [brushColor, setBrushColor] = useState('#1CB0F6');
  const [brushSize, setBrushSize] = useState(4);
  const [history, setHistory] = useState<string[]>([]);
  const [drawRole, setDrawRole] = useState<'painter' | 'guesser'>('painter');
  const [drawTargetIdx, setDrawTargetIdx] = useState(0);
  const [guessInput, setGuessInput] = useState('');
  const [drawStatus, setDrawStatus] = useState<string | null>(null);
  const roomRef = useRef<ReturnType<typeof subscribeRoom> | null>(null);

  const drawWords = GAME_WORD_BANK[gameLevel].drawWords;
  const currentDrawItem = drawWords[drawTargetIdx % drawWords.length];

  useEffect(() => {
    const channel = subscribeRoom(`${roomCode}-draw`, (evt) => {
      if (evt.senderId === profile.id) return;
      if (evt.type === 'stroke' && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        const { x0, y0, x1, y1, color, size } = evt.payload as {
          x0: number; y0: number; x1: number; y1: number; color: string; size: number;
        };
        if (ctx) {
          ctx.strokeStyle = color;
          ctx.lineWidth = size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      } else if (evt.type === 'clear' && canvasRef.current) {
        const ctx = canvasRef.current.getContext('2d');
        ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      } else if (evt.type === 'bomb_pass') {
        const { nextCombo, word } = evt.payload as { nextCombo: string; word: string };
        soundEngine.playClick();
        setCombo(nextCombo);
        setBombTimer(10);
        setBombTurn('me');
        setBombStarted(true);
        setBombMsg(`好友打出 "${word}" 并把炸弹传给了你！`);
      } else if (evt.type === 'boss_attack') {
        const { nextHp, nextRound, feedback } = evt.payload as {
          nextHp: number;
          nextRound: number;
          feedback: string;
        };
        setBossHp(nextHp);
        setRaidRound(nextRound);
        setRaidFeedback(feedback);
      }
    });
    roomRef.current = channel;
    return () => channel.close();
  }, [roomCode, profile.id]);

  const lastPosRef = useRef<{ x: number; y: number } | null>(null);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (drawRole !== 'painter') return;
    const canvas = canvasRef.current;
    if (canvas) {
      setHistory((h) => [...h.slice(-10), canvas.toDataURL()]);
    }
    setDrawing(true);
    lastPosRef.current = getCanvasPoint(e);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing || drawRole !== 'painter' || !canvasRef.current || !lastPosRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    const pt = getCanvasPoint(e);
    if (ctx) {
      ctx.strokeStyle = brushColor;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
      ctx.lineTo(pt.x, pt.y);
      ctx.stroke();
    }
    roomRef.current?.send({
      type: 'stroke',
      senderId: profile.id,
      payload: {
        x0: lastPosRef.current.x,
        y0: lastPosRef.current.y,
        x1: pt.x,
        y1: pt.y,
        color: brushColor,
        size: brushSize,
      },
    });
    lastPosRef.current = pt;
  };

  const handleUndo = () => {
    if (!canvasRef.current || history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    const img = new Image();
    img.onload = () => {
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx && canvasRef.current) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
        ctx.drawImage(img, 0, 0);
      }
    };
    img.src = prev;
  };

  const handleClearCanvas = () => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    roomRef.current?.send({ type: 'clear', senderId: profile.id, payload: {} });
  };

  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (guessInput.trim().toLowerCase() === currentDrawItem.word.toLowerCase()) {
      soundEngine.playWin();
      addXP(20);
      setDrawStatus(`🎉 猜对了！答案就是 "${currentDrawItem.word}" (+20 XP)`);
      setGuessInput('');
      setDrawTargetIdx((i) => i + 1);
      handleClearCanvas();
    } else {
      soundEngine.playError();
      setDrawStatus('❌ 不太对哦，再仔细看看提示或画作！');
    }
  };

  // ================= 3. 双人合作打 Boss (Co-op Boss Raid) =================
  const [bossHp, setBossHp] = useState(100);
  const [raidRound, setRaidRound] = useState(1);
  const [raidRole, setRaidRole] = useState<'A_clue' | 'B_choice'>('B_choice');
  const [raidFeedback, setRaidFeedback] = useState<string | null>(null);

  const levelQuestions = BOSS_RAID_QUESTIONS.filter((q) => q.level === gameLevel);
  const currentBossQ =
    levelQuestions[(raidRound - 1) % levelQuestions.length] || BOSS_RAID_QUESTIONS[0];

  const handleBossAttack = (optIdx: number) => {
    if (bossHp <= 0 || raidRound > 10) return;
    if (optIdx === currentBossQ.answerIndex) {
      soundEngine.playSuccess();
      const nextHp = Math.max(0, bossHp - 25);
      const nextRound = nextHp === 0 ? raidRound : raidRound + 1;
      const msg =
        nextHp === 0
          ? '🏆 合作击杀 Boss 成功！全队获得 +40 XP 额外奖励！'
          : '⚔️ 配合默契！造成 25 点暴击伤害！';
      setBossHp(nextHp);
      setRaidRound(nextRound);
      setRaidFeedback(msg);
      addXP(nextHp === 0 ? 55 : 15);
      if (nextHp === 0) soundEngine.playWin();
      roomRef.current?.send({
        type: 'boss_attack',
        senderId: profile.id,
        payload: { nextHp, nextRound, feedback: msg },
      });
    } else {
      soundEngine.playError();
      const nextRound = raidRound + 1;
      const msg = '🛡️ 选错啦，Boss 躲过了攻击！进入下一回合';
      setRaidFeedback(msg);
      setRaidRound(nextRound);
      roomRef.current?.send({
        type: 'boss_attack',
        senderId: profile.id,
        payload: { nextHp: bossHp, nextRound, feedback: msg },
      });
    }
  };

  return (
    <div className="space-y-4">
      {/* 游戏选择 + L1-L4 难度 */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-1.5">
          {[
            { id: 'bomb' as const, label: '单词拆弹', icon: Bomb },
            { id: 'draw' as const, label: '你画我猜', icon: Brush },
            { id: 'boss' as const, label: '合作打Boss', icon: Swords },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveGame(id)}
              className={`px-3 py-2 rounded-2xl text-xs font-black flex items-center gap-1.5 border-2 transition-all ${
                activeGame === id
                  ? 'border-duo-orange bg-amber-50 dark:bg-amber-950/50 text-duo-orange'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        <select
          value={gameLevel}
          onChange={(e) => setGameLevel(e.target.value as Level)}
          className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-extrabold"
        >
          <option value="L1">出题难度：L1</option>
          <option value="L2">出题难度：L2</option>
          <option value="L3">出题难度：L3</option>
          <option value="L4">出题难度：L4</option>
        </select>
      </div>

      {/* 游戏 1：单词拆弹 */}
      {activeGame === 'bomb' && (
        <div className="duo-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black">💣 单词拆弹 (Word Bomb)</h3>
            <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setBombMode('1v1')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                  bombMode === '1v1' ? 'bg-white dark:bg-slate-700 text-duo-red' : 'text-slate-500'
                }`}
              >
                1v1 生存赛
              </button>
              <button
                onClick={() => setBombMode('coop60')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                  bombMode === 'coop60' ? 'bg-white dark:bg-slate-700 text-duo-green' : 'text-slate-500'
                }`}
              >
                双人 60s 合作
              </button>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-slate-900 text-white text-center space-y-2">
            <div className="text-xs font-bold text-slate-400">
              {bombMode === '1v1'
                ? bombTurn === 'me'
                  ? '炸弹在你手中！快输入包含以下字母的单词'
                  : '等待对手接招...'
                : `双人合作已拆弹 ${bombScore} 词`}
            </div>
            <div className="text-4xl font-black tracking-widest text-duo-orange uppercase">
              {combo}
            </div>
            <div className="text-sm font-black text-duo-red">⏳ 剩余 {bombTimer} 秒</div>
          </div>

          {bombMsg && (
            <div className="text-xs font-bold text-center text-duo-blue">{bombMsg}</div>
          )}

          {!bombStarted ? (
            <button
              onClick={startBomb}
              className="w-full py-3 duo-btn bg-duo-green text-white shadow-duo-green text-sm"
            >
              开始拆弹挑战（房间 {roomCode}）
            </button>
          ) : (
            <form onSubmit={submitBombWord} className="flex gap-2">
              <input
                type="text"
                autoFocus
                disabled={bombMode === '1v1' && bombTurn === 'opponent'}
                placeholder={`输入包含 "${combo}" 的英文单词...`}
                value={bombInput}
                onChange={(e) => setBombInput(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
              />
              <button
                type="submit"
                className="px-5 py-2.5 duo-btn bg-duo-orange text-white shadow-duo-orange text-sm"
              >
                发射
              </button>
            </form>
          )}
        </div>
      )}

      {/* 游戏 2：英语你画我猜 */}
      {activeGame === 'draw' && (
        <div className="duo-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-black">🎨 英语你画我猜 (Canvas 实时同步)</h3>
            <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setDrawRole('painter')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                  drawRole === 'painter' ? 'bg-white dark:bg-slate-700 text-duo-blue' : 'text-slate-500'
                }`}
              >
                我是画手
              </button>
              <button
                onClick={() => setDrawRole('guesser')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                  drawRole === 'guesser' ? 'bg-white dark:bg-slate-700 text-duo-green' : 'text-slate-500'
                }`}
              >
                我是猜词方
              </button>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-sky-50 dark:bg-sky-950/40 text-xs font-bold flex items-center justify-between">
            {drawRole === 'painter' ? (
              <span>
                题目单词：<strong className="text-duo-blue text-sm">{currentDrawItem.word}</strong>（{currentDrawItem.hint}）
              </span>
            ) : (
              <span>提示：{currentDrawItem.hint}（{currentDrawItem.word.length} 个字母）</span>
            )}
            <button
              onClick={() => setDrawTargetIdx((i) => i + 1)}
              className="text-duo-orange underline"
            >
              换一题
            </button>
          </div>

          <canvas
            ref={canvasRef}
            width={480}
            height={260}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDrawing(false)}
            onPointerLeave={() => setDrawing(false)}
            className="w-full h-56 bg-white rounded-2xl border-2 border-slate-200 touch-none cursor-crosshair"
          />

          {drawRole === 'painter' ? (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {['#1CB0F6', '#58CC02', '#FF9600', '#FF4B4B', '#1E293B'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setBrushColor(c)}
                    className={`w-6 h-6 rounded-full border-2 ${
                      brushColor === c ? 'border-slate-900 scale-110' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
                <input
                  type="range"
                  min={2}
                  max={14}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-20 ml-2"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleUndo}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center gap-1"
                >
                  <Undo2 className="w-3.5 h-3.5" /> 撤销
                </button>
                <button
                  onClick={handleClearCanvas}
                  className="px-2.5 py-1.5 rounded-xl bg-red-50 text-duo-red text-xs font-bold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> 清空
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleGuessSubmit} className="flex gap-2">
              <input
                type="text"
                placeholder="输入你猜到的英文单词..."
                value={guessInput}
                onChange={(e) => setGuessInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-bold"
              />
              <button
                type="submit"
                className="px-4 py-2 duo-btn bg-duo-green text-white shadow-duo-green text-xs"
              >
                猜词
              </button>
            </form>
          )}

          {drawStatus && <div className="text-xs font-bold text-duo-green">{drawStatus}</div>}
        </div>
      )}

      {/* 游戏 3：双人合作打 Boss */}
      {activeGame === 'boss' && (
        <div className="duo-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black">🐉 双人合作打 Boss (信息差配合)</h3>
            <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setRaidRole('A_clue')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                  raidRole === 'A_clue' ? 'bg-white dark:bg-slate-700 text-duo-blue' : 'text-slate-500'
                }`}
              >
                玩家 A (看线索)
              </button>
              <button
                onClick={() => setRaidRole('B_choice')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                  raidRole === 'B_choice' ? 'bg-white dark:bg-slate-700 text-duo-orange' : 'text-slate-500'
                }`}
              >
                玩家 B (选答案)
              </button>
            </div>
          </div>

          {/* Boss 血条 */}
          <div className="p-4 rounded-2xl bg-slate-900 text-white space-y-2">
            <div className="flex items-center justify-between text-xs font-black">
              <span>语法魔王 · 第 {Math.min(raidRound, 10)}/10 回合</span>
              <span className="text-duo-red">HP {bossHp}/100</span>
            </div>
            <div className="h-3 rounded-full bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-duo-red transition-all duration-300"
                style={{ width: `${bossHp}%` }}
              />
            </div>
          </div>

          {raidRole === 'A_clue' ? (
            <div className="p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 space-y-2">
              <div className="text-xs font-black text-duo-blue">
                你是玩家 A，请把下面英文线索读给或发给玩家 B：
              </div>
              <p className="text-base font-black text-slate-800 dark:text-slate-100">
                "{currentBossQ.clue}"
              </p>
              <button
                onClick={() => speakText(currentBossQ.clue)}
                className="px-3 py-1.5 rounded-xl bg-duo-blue text-white text-xs font-bold inline-flex items-center gap-1"
              >
                <Volume2 className="w-3.5 h-3.5" /> 朗读线索
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-xs font-bold text-slate-500">
                你是玩家 B，根据玩家 A 告诉你的线索（或点击上方切换预览线索），选择正确攻击卡片：
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {currentBossQ.options.map((opt, idx) => (
                  <button
                    key={opt}
                    disabled={bossHp === 0 || raidRound > 10}
                    onClick={() => handleBossAttack(idx)}
                    className="p-3.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 hover:border-duo-orange font-extrabold text-sm text-left transition-all"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {raidFeedback && <div className="text-xs font-black text-duo-green">{raidFeedback}</div>}

          {(bossHp === 0 || raidRound > 10) && (
            <button
              onClick={() => {
                setBossHp(100);
                setRaidRound(1);
                setRaidFeedback(null);
              }}
              className="w-full py-2.5 duo-btn bg-duo-green text-white text-xs"
            >
              再来一局 Boss 讨伐
            </button>
          )}
        </div>
      )}
    </div>
  );
};
