import React, { useEffect, useState } from 'react';
import { Undo2, Lightbulb, RotateCcw, Sparkles, MessageCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { soundEngine } from '../../utils/sound';
import { subscribeRoom } from './RealtimeHub';
import {
  createInitialXiangqiBoard,
  cloneBoard,
  getLegalMoves,
  isInCheck,
  hasAnyLegalMove,
  pickXiangqiAIMove,
  XBoard,
  Side,
} from '../../utils/xiangqiEngine';

interface BoardGamesProps {
  roomCode: string;
}

const BUBBLE_PHRASES = ['Nice move!', 'Watch out!', 'Good game!', 'Rematch?'];

export const BoardGames: React.FC<BoardGamesProps> = ({ roomCode }) => {
  const { cards, profile, addXP } = useApp();
  const [boardType, setBoardType] = useState<'gomoku' | 'xiangqi'>('gomoku');
  const [playMode, setPlayMode] = useState<'ai' | 'online'>('ai');
  const [englishFusion, setEnglishFusion] = useState(true); // 默认开启模式 B：英语趣味融合模式
  const [bubbleToast, setBubbleToast] = useState<string | null>(null);

  // ================= 5 秒英语快问快答弹窗（悔棋 / 提示特权） =================
  const [quizModal, setQuizModal] = useState<{
    action: 'undo' | 'hint';
    question: string;
    options: string[];
    correct: string;
    timeLeft: number;
  } | null>(null);

  useEffect(() => {
    if (!quizModal) return;
    const t = setInterval(() => {
      setQuizModal((prev) => {
        if (!prev) return null;
        if (prev.timeLeft <= 1) {
          soundEngine.playError();
          setBubbleToast('⏰ 超时啦！本次特权取消');
          return null;
        }
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }, 1000);
    return () => clearInterval(t);
  }, [quizModal]);

  // ================= 五子棋 (15x15) =================
  const SIZE = 15;
  const [gBoard, setGBoard] = useState<(0 | 1 | 2)[][]>(() =>
    Array.from({ length: SIZE }, () => Array(SIZE).fill(0))
  );
  const [gTurn, setGTurn] = useState<1 | 2>(1);
  const [gWinner, setGWinner] = useState<0 | 1 | 2>(0);
  const [gHistory, setGHistory] = useState<Array<{ r: number; c: number; player: 1 | 2 }>>([]);
  const [gHintPos, setGHintPos] = useState<[number, number] | null>(null);

  const checkGomokuWin = (b: (0 | 1 | 2)[][], r: number, c: number, p: 1 | 2): boolean => {
    const dirs = [
      [1, 0],
      [0, 1],
      [1, 1],
      [1, -1],
    ];
    for (const [dr, dc] of dirs) {
      let count = 1;
      for (const sign of [1, -1]) {
        let nr = r + dr * sign;
        let nc = c + dc * sign;
        while (nr >= 0 && nr < SIZE && nc >= 0 && nc < SIZE && b[nr][nc] === p) {
          count++;
          nr += dr * sign;
          nc += dc * sign;
        }
      }
      if (count >= 5) return true;
    }
    return false;
  };

  const resetGomoku = () => {
    setGBoard(Array.from({ length: SIZE }, () => Array(SIZE).fill(0)));
    setGTurn(1);
    setGWinner(0);
    setGHistory([]);
    setGHintPos(null);
  };

  const placeGomokuStone = (r: number, c: number, player: 1 | 2, fromRemote = false) => {
    if (gWinner !== 0 || gBoard[r][c] !== 0) return;
    soundEngine.playStone();
    const next = gBoard.map((row) => [...row]);
    next[r][c] = player;
    setGBoard(next);
    setGHistory((h) => [...h, { r, c, player }]);
    setGHintPos(null);

    if (checkGomokuWin(next, r, c, player)) {
      setGWinner(player);
      soundEngine.playWin();
      if (player === 1) addXP(25);
      return;
    }

    const nextTurn = player === 1 ? 2 : 1;
    setGTurn(nextTurn);

    if (!fromRemote && playMode === 'online') {
      roomChannelRef?.send({
        type: 'gomoku_move',
        senderId: profile.id,
        payload: { r, c, player },
      });
    }
  };

  // 五子棋简易 AI
  useEffect(() => {
    if (boardType !== 'gomoku' || playMode !== 'ai' || gTurn !== 2 || gWinner !== 0) return;
    const t = setTimeout(() => {
      const empties: Array<[number, number]> = [];
      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (gBoard[r][c] === 0) empties.push([r, c]);
        }
      }
      if (empties.length === 0) return;
      // 优先靠近已有棋子中心落子
      const last = gHistory[gHistory.length - 1];
      empties.sort((a, b) => {
        if (!last) return 0;
        const da = Math.abs(a[0] - last.r) + Math.abs(a[1] - last.c);
        const db = Math.abs(b[0] - last.r) + Math.abs(b[1] - last.c);
        return da - db;
      });
      const pick = empties[Math.floor(Math.random() * Math.min(4, empties.length))];
      placeGomokuStone(pick[0], pick[1], 2, true);
    }, 450);
    return () => clearTimeout(t);
  }, [gTurn, gWinner, boardType, playMode]);

  // ================= 中国象棋 (9x10) =================
  const [xBoard, setXBoard] = useState<XBoard>(() => createInitialXiangqiBoard());
  const [xTurn, setXTurn] = useState<Side>('r');
  const [xSelected, setXSelected] = useState<[number, number] | null>(null);
  const [xLegalTargets, setXLegalTargets] = useState<Array<[number, number]>>([]);
  const [xWinner, setXWinner] = useState<Side | null>(null);
  const [xCheckWarning, setXCheckWarning] = useState<string | null>(null);
  const [xHistory, setXHistory] = useState<XBoard[]>([]);

  const resetXiangqi = () => {
    setXBoard(createInitialXiangqiBoard());
    setXTurn('r');
    setXSelected(null);
    setXLegalTargets([]);
    setXWinner(null);
    setXCheckWarning(null);
    setXHistory([]);
  };

  const executeXiangqiMove = (
    from: [number, number],
    to: [number, number],
    fromRemote = false
  ) => {
    soundEngine.playStone();
    setXHistory((h) => [...h, cloneBoard(xBoard)]);
    const next = cloneBoard(xBoard);
    next[to[0]][to[1]] = next[from[0]][from[1]];
    next[from[0]][from[1]] = null;
    setXBoard(next);
    setXSelected(null);
    setXLegalTargets([]);

    const enemy: Side = xTurn === 'r' ? 'b' : 'r';
    if (!hasAnyLegalMove(next, enemy)) {
      setXWinner(xTurn);
      soundEngine.playWin();
      if (xTurn === 'r') addXP(35);
      setXCheckWarning(null);
    } else if (isInCheck(next, enemy)) {
      setXCheckWarning(enemy === 'b' ? '⚡ 将军！黑方被将军' : '⚠️ 将军！红方被将军');
    } else {
      setXCheckWarning(null);
    }

    setXTurn(enemy);

    if (!fromRemote && playMode === 'online') {
      roomChannelRef?.send({
        type: 'xiangqi_move',
        senderId: profile.id,
        payload: { from, to },
      });
    }
  };

  // 中国象棋 AI
  useEffect(() => {
    if (boardType !== 'xiangqi' || playMode !== 'ai' || xTurn !== 'b' || xWinner) return;
    const t = setTimeout(() => {
      const mv = pickXiangqiAIMove(xBoard, 'b');
      if (mv) {
        executeXiangqiMove(mv.from, mv.to, true);
      } else {
        setXWinner('r');
        soundEngine.playWin();
      }
    }, 550);
    return () => clearTimeout(t);
  }, [xTurn, xWinner, boardType, playMode]);

  // ================= 房间实时同步 =================
  const [roomChannelRef, setRoomChannelRef] = useState<ReturnType<typeof subscribeRoom> | null>(null);

  useEffect(() => {
    const ch = subscribeRoom(`${roomCode}-board`, (evt) => {
      if (evt.senderId === profile.id) return;
      if (evt.type === 'bubble') {
        setBubbleToast(`好友说：${evt.payload.text}`);
        setTimeout(() => setBubbleToast(null), 2600);
      } else if (evt.type === 'gomoku_move') {
        const { r, c, player } = evt.payload as { r: number; c: number; player: 1 | 2 };
        placeGomokuStone(r, c, player, true);
      } else if (evt.type === 'xiangqi_move') {
        const { from, to } = evt.payload as { from: [number, number]; to: [number, number] };
        executeXiangqiMove(from, to, true);
      }
    });
    setRoomChannelRef(ch);
    return () => ch.close();
  }, [roomCode, profile.id]);

  // ================= 特权执行（悔棋 / 提示） =================
  const applyPrivilege = (action: 'undo' | 'hint') => {
    if (boardType === 'gomoku') {
      if (action === 'undo' && gHistory.length >= 1) {
        const stepsToUndo = playMode === 'ai' && gHistory.length >= 2 ? 2 : 1;
        const removed = gHistory.slice(-stepsToUndo);
        const next = gBoard.map((row) => [...row]);
        removed.forEach((m) => {
          next[m.r][m.c] = 0;
        });
        setGBoard(next);
        setGHistory((h) => h.slice(0, -stepsToUndo));
        setGWinner(0);
        setGTurn(1);
      } else if (action === 'hint') {
        for (let r = 6; r < SIZE; r++) {
          for (let c = 6; c < SIZE; c++) {
            if (gBoard[r][c] === 0) {
              setGHintPos([r, c]);
              return;
            }
          }
        }
      }
    } else {
      if (action === 'undo' && xHistory.length >= 1) {
        const backSteps = playMode === 'ai' && xHistory.length >= 2 ? 2 : 1;
        const prev = xHistory[xHistory.length - backSteps];
        if (prev) {
          setXBoard(prev);
          setXHistory((h) => h.slice(0, -backSteps));
          setXTurn('r');
          setXWinner(null);
        }
      } else if (action === 'hint') {
        const mv = pickXiangqiAIMove(xBoard, xTurn);
        if (mv) {
          setXSelected(mv.from);
          setXLegalTargets([mv.to]);
        }
      }
    }
  };

  const triggerPrivilege = (action: 'undo' | 'hint') => {
    if (!englishFusion) {
      applyPrivilege(action);
      return;
    }
    // 从用户语料库抽词出 5 秒限时快问快答
    const pool = cards.length >= 4 ? cards : [];
    const target = pool[Math.floor(Math.random() * pool.length)];
    if (!target) {
      applyPrivilege(action);
      return;
    }
    const distractors = pool
      .filter((c) => c.id !== target.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((c) => c.meaning);
    const options = [target.meaning, ...distractors].sort(() => Math.random() - 0.5);
    setQuizModal({
      action,
      question: `请选择 "${target.word}" 的正确中文释义：`,
      options,
      correct: target.meaning,
      timeLeft: 5,
    });
  };

  const sendBubble = (text: string) => {
    soundEngine.playClick();
    setBubbleToast(`我：${text}`);
    setTimeout(() => setBubbleToast(null), 2200);
    roomChannelRef?.send({
      type: 'bubble',
      senderId: profile.id,
      payload: { text },
    });
  };

  const lastGMove = gHistory[gHistory.length - 1];

  return (
    <div className="space-y-4">
      {/* 棋盘控制头 */}
      <div className="duo-card p-3.5 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <button
              onClick={() => setBoardType('gomoku')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black ${
                boardType === 'gomoku' ? 'bg-duo-green text-white' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              ⚫ 五子棋 (15×15)
            </button>
            <button
              onClick={() => setBoardType('xiangqi')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black ${
                boardType === 'xiangqi' ? 'bg-duo-orange text-white' : 'bg-slate-100 dark:bg-slate-800'
              }`}
            >
              🏮 中国象棋 (9×10)
            </button>
          </div>

          <div className="flex gap-1.5">
            <button
              onClick={() => setPlayMode((m) => (m === 'ai' ? 'online' : 'ai'))}
              className="px-2.5 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/50 text-duo-blue text-xs font-extrabold border border-sky-200 dark:border-sky-800"
            >
              {playMode === 'ai' ? '🤖 单人 AI 对战' : `🌐 好友联机 (${roomCode})`}
            </button>
            <button
              onClick={() => setEnglishFusion((v) => !v)}
              className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 ${
                englishFusion
                  ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {englishFusion ? '模式 B：英语融合' : '纯休闲模式'}
            </button>
          </div>
        </div>
      </div>

      {/* 棋盘主体 */}
      <div className="duo-card p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-extrabold">
          <div>
            {boardType === 'gomoku' ? (
              gWinner ? (
                <span className="text-duo-green text-sm">
                  🎉 {gWinner === 1 ? '黑棋（你）获胜！' : '白棋获胜！'}
                </span>
              ) : (
                <span>当前回合：{gTurn === 1 ? '⚫ 黑棋（你）' : '⚪ 白棋（对手）'}</span>
              )
            ) : xWinner ? (
              <span className="text-duo-green text-sm">
                🎉 {xWinner === 'r' ? '红方（你）获胜！' : '黑方获胜！'}
              </span>
            ) : (
              <span>
                当前回合：{xTurn === 'r' ? '🔴 红方（你）' : '⚫ 黑方（对手）'}
                {xCheckWarning && <span className="ml-2 text-duo-red">{xCheckWarning}</span>}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => triggerPrivilege('undo')}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center gap-1"
            >
              <Undo2 className="w-3.5 h-3.5" /> 悔棋
            </button>
            <button
              onClick={() => triggerPrivilege('hint')}
              className="px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-duo-orange text-xs font-bold flex items-center gap-1"
            >
              <Lightbulb className="w-3.5 h-3.5" /> 提示
            </button>
            <button
              onClick={boardType === 'gomoku' ? resetGomoku : resetXiangqi}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> 重开
            </button>
          </div>
        </div>

        {/* 五子棋棋盘 */}
        {boardType === 'gomoku' && (
          <div className="overflow-x-auto flex justify-center">
            <div
              className="grid bg-amber-200 dark:bg-amber-900/60 p-2 rounded-2xl border-2 border-amber-400"
              style={{ gridTemplateColumns: `repeat(${SIZE}, minmax(20px, 26px))` }}
            >
              {gBoard.map((row, r) =>
                row.map((cell, c) => {
                  const isLast = lastGMove?.r === r && lastGMove?.c === c;
                  const isHint = gHintPos?.[0] === r && gHintPos?.[1] === c;
                  return (
                    <button
                      key={`${r}-${c}`}
                      onClick={() => placeGomokuStone(r, c, gTurn)}
                      className="w-5 h-5 sm:w-6 sm:h-6 border border-amber-700/25 flex items-center justify-center relative"
                    >
                      {cell !== 0 && (
                        <span
                          className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full shadow-sm ${
                            cell === 1 ? 'bg-slate-900' : 'bg-white border border-slate-300'
                          } ${isLast ? 'ring-2 ring-duo-red' : ''}`}
                        />
                      )}
                      {isHint && cell === 0 && (
                        <span className="w-3 h-3 rounded-full bg-duo-green animate-ping" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* 中国象棋棋盘 */}
        {boardType === 'xiangqi' && (
          <div className="overflow-x-auto flex justify-center">
            <div className="bg-amber-100 dark:bg-amber-950/50 p-2 rounded-2xl border-2 border-amber-400 inline-block">
              {xBoard.map((row, r) => (
                <React.Fragment key={r}>
                  {r === 5 && (
                    <div className="text-center text-xs font-black tracking-[0.8em] py-1 text-amber-800 dark:text-amber-300 border-y border-amber-400/50 my-0.5">
                      楚河 汉界
                    </div>
                  )}
                  <div className="grid grid-cols-9 gap-0.5">
                    {row.map((cell, c) => {
                      const isSel = xSelected?.[0] === r && xSelected?.[1] === c;
                      const isLegal = xLegalTargets.some(([lr, lc]) => lr === r && lc === c);
                      return (
                        <button
                          key={`${r}-${c}`}
                          onClick={() => {
                            if (xWinner) return;
                            if (playMode === 'ai' && xTurn === 'b') return;
                            if (xSelected && isLegal) {
                              executeXiangqiMove(xSelected, [r, c]);
                              return;
                            }
                            if (cell && cell.side === xTurn) {
                              setXSelected([r, c]);
                              setXLegalTargets(getLegalMoves(xBoard, r, c));
                            } else {
                              setXSelected(null);
                              setXLegalTargets([]);
                            }
                          }}
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border border-amber-700/20 flex items-center justify-center relative ${
                            isLegal ? 'bg-emerald-200/70 dark:bg-emerald-800/50' : ''
                          }`}
                        >
                          {cell ? (
                            <span
                              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-amber-50 border-2 flex items-center justify-center text-xs sm:text-sm font-black shadow-xs ${
                                cell.side === 'r'
                                  ? 'border-red-500 text-red-600'
                                  : 'border-slate-800 text-slate-900'
                              } ${isSel ? 'ring-2 ring-duo-blue scale-110' : ''}`}
                            >
                              {cell.label}
                            </span>
                          ) : (
                            isLegal && <span className="w-2.5 h-2.5 rounded-full bg-duo-green" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* 英文互动气泡 */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          {bubbleToast && (
            <div className="px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-duo-blue text-xs font-extrabold inline-flex items-center gap-1.5">
              <MessageCircle className="w-3.5 h-3.5" /> {bubbleToast}
            </div>
          )}
          <div className="flex flex-wrap gap-1.5">
            {BUBBLE_PHRASES.map((phrase) => (
              <button
                key={phrase}
                onClick={() => sendBubble(phrase)}
                className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-duo-blue hover:text-white text-xs font-bold transition-colors"
              >
                💬 {phrase}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 模式 B 5秒限时英语快问快答弹窗 */}
      {quizModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 flex items-center justify-center p-4">
          <div className="duo-card w-full max-w-sm p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-duo-orange">
                ⚡ 英语融合特权验证 ({quizModal.action === 'undo' ? '悔棋' : '提示'})
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-red-100 text-duo-red text-xs font-black">
                {quizModal.timeLeft}s
              </span>
            </div>
            <h4 className="text-base font-black">{quizModal.question}</h4>
            <div className="space-y-2">
              {quizModal.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    const action = quizModal.action;
                    const ok = opt === quizModal.correct;
                    setQuizModal(null);
                    if (ok) {
                      soundEngine.playSuccess();
                      addXP(10);
                      applyPrivilege(action);
                      setBubbleToast('✨ 答对了！特权已生效 (+10 XP)');
                    } else {
                      soundEngine.playError();
                      setBubbleToast('❌ 答错了，本次特权取消');
                    }
                  }}
                  className="w-full p-3 rounded-2xl border-2 border-slate-200 dark:border-slate-700 hover:border-duo-blue text-left text-sm font-bold"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
