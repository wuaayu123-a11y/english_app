import React, { useEffect, useRef, useState } from 'react';
import {
  Users,
  MessageSquare,
  Gamepad2,
  Crown,
  UserPlus,
  Send,
  Plus,
  Flame,
  Hand,
  LogIn,
  Copy,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FriendItem, ChatMessage } from '../types';
import { isSupabaseConfigured, supabase } from '../services/supabaseClient';
import { InteractiveText } from '../components/InteractiveText';
import { EnglishGames } from '../components/social/EnglishGames';
import { BoardGames } from '../components/social/BoardGames';
import { soundEngine } from '../utils/sound';
import { subscribeRoom } from '../components/social/RealtimeHub';

const INITIAL_FRIENDS: FriendItem[] = [
  {
    id: 'f-luna',
    nickname: 'Luna (雅思冲刺)',
    friendCode: 'FQ-3091',
    avatarEmoji: '🐼',
    level: 'L3',
    sharedStreak: 12,
    online: true,
  },
  {
    id: 'f-leo',
    nickname: 'Leo (美剧迷)',
    friendCode: 'FQ-7742',
    avatarEmoji: '🦁',
    level: 'L2',
    sharedStreak: 5,
    online: true,
  },
];

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'm1',
    senderId: 'f-luna',
    receiverId: 'me',
    content: 'Hey! Have you practiced speaking today? Try to stay consistent!',
    createdAt: Date.now() - 180000,
  },
  {
    id: 'm2',
    senderId: 'me',
    receiverId: 'f-luna',
    content: 'Yes! I am about to make a breakthrough in shadowing.',
    createdAt: Date.now() - 60000,
  },
];

export const SocialPage: React.FC = () => {
  const { profile, addVocabCard } = useApp();
  const [tab, setTab] = useState<'friends' | 'games' | 'board'>('friends');
  const [roomCode, setRoomCode] = useState(() =>
    String(Math.floor(1000 + Math.random() * 9000))
  );
  const [friends, setFriends] = useState<FriendItem[]>(INITIAL_FRIENDS);
  const [selectedFriend, setSelectedFriend] = useState<FriendItem>(INITIAL_FRIENDS[0]);
  const [addCodeInput, setAddCodeInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES);
  const [chatInput, setChatInput] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Supabase Auth 弹窗
  const [showAuth, setShowAuth] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authStatus, setAuthStatus] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  const chatChannelRef = useRef<ReturnType<typeof subscribeRoom> | null>(null);

  // 聊天实时通道（支持 Supabase Realtime 双机联机或同源多标签页）
  useEffect(() => {
    const ch = subscribeRoom(`chat-${roomCode}`, (evt) => {
      if (evt.senderId === profile.id) return;
      if (evt.type === 'chat_msg') {
        const msg = evt.payload as unknown as ChatMessage;
        setMessages((prev) => [...prev, { ...msg, senderId: selectedFriend.id }]);
      }
    });
    chatChannelRef.current = ch;
    return () => {
      ch.close();
      chatChannelRef.current = null;
    };
  }, [roomCode, profile.id, selectedFriend.id]);

  const handleAddFriend = (e: React.FormEvent) => {
    e.preventDefault();
    const code = addCodeInput.trim().toUpperCase();
    if (!code) return;
    if (friends.some((f) => f.friendCode === code)) {
      showToast('这位好友已经在你的列表里啦！');
      return;
    }
    const newFriend: FriendItem = {
      id: `f-${Date.now()}`,
      nickname: `伙伴 ${code}`,
      friendCode: code,
      avatarEmoji: '🐨',
      level: 'L2',
      sharedStreak: 1,
      online: true,
    };
    setFriends((prev) => [newFriend, ...prev]);
    setSelectedFriend(newFriend);
    setAddCodeInput('');
    soundEngine.playSuccess();
    showToast(`已添加好友 ${code}！`);
  };

  const handlePoke = (friend: FriendItem) => {
    soundEngine.playClick();
    showToast(`👉 已戳一戳 ${friend.nickname}，提醒 TA 今天一起打卡！`);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const msg: ChatMessage = {
      id: `m-${Date.now()}`,
      senderId: 'me',
      receiverId: selectedFriend.id,
      content: chatInput.trim(),
      createdAt: Date.now(),
    };
    setMessages((prev) => [...prev, msg]);
    setChatInput('');
    soundEngine.playClick();

    // 1. 通过实时通道广播给同房间/联机好友
    chatChannelRef.current?.send({
      type: 'chat_msg',
      senderId: profile.id,
      payload: msg as unknown as Record<string, unknown>,
    });

    // 2. 若已登录真实 Supabase 用户且对方为 UUID，持久化写入 messages 表
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (isSupabaseConfigured && supabase && uuidRegex.test(profile.id) && uuidRegex.test(selectedFriend.id)) {
      await supabase.from('messages').insert({
        sender_id: profile.id,
        receiver_id: selectedFriend.id,
        content: msg.content,
      });
    }
  };

  const handleSaveChatToCard = (text: string) => {
    const firstWord = text.replace(/[^a-zA-Z\s]/g, '').trim().split(/\s+/)[0] || 'expression';
    const ok = addVocabCard({
      word: firstWord,
      chunk: text.slice(0, 32),
      meaning: '来自好友聊天收藏',
      phonetic: '',
      exampleEn: text,
      exampleZh: `与 ${selectedFriend.nickname} 的聊天语料`,
      level: profile.level,
      formsSummary: firstWord,
    });
    showToast(ok ? '已存为语料卡！' : '该语料已在库中');
  };

  const handleAuthSubmit = async (isSignUp: boolean) => {
    if (!isSupabaseConfigured || !supabase) {
      setAuthStatus('当前未配置 Supabase 环境变量，已自动运行在本地演示模式（零报错离线可用）。');
      return;
    }
    const { error } = isSignUp
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthStatus(error.message);
    else {
      setAuthStatus(isSignUp ? '注册成功！请查收邮件或直接登录。' : '登录成功！');
      setShowAuth(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* 顶部联机状态与 4 位房间号 */}
      <section className="duo-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-black">我的好友码：{profile.friendCode}</span>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(profile.friendCode);
                showToast('好友码已复制！');
              }}
              className="p-1 rounded-lg bg-slate-100 dark:bg-slate-800"
              title="复制好友码"
            >
              <Copy className="w-3.5 h-3.5 text-duo-blue" />
            </button>
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {isSupabaseConfigured ? '🟢 Supabase 云端实时联机已连接' : '🟡 本地演示模式（支持单人AI与本机多窗口联机）'}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-2.5 py-1.5 rounded-xl text-xs font-extrabold">
            <span>房间号</span>
            <input
              type="text"
              maxLength={4}
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="w-12 text-center bg-white dark:bg-slate-900 rounded-md px-1 py-0.5 text-duo-orange font-black"
            />
            <button
              onClick={() => setRoomCode(String(Math.floor(1000 + Math.random() * 9000)))}
              title="随机生成新房间号"
              className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 text-[11px] hover:text-duo-blue"
            >
              🎲
            </button>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(roomCode);
                showToast(`房间号 ${roomCode} 已复制，发给好友一起输入即可联机！`);
              }}
              title="复制房间号"
              className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 text-[11px] hover:text-duo-green"
            >
              📋
            </button>
          </div>
          <button
            onClick={() => setShowAuth(true)}
            className="px-3 py-1.5 rounded-xl bg-duo-blue text-white text-xs font-extrabold flex items-center gap-1"
          >
            <LogIn className="w-3.5 h-3.5" /> 账号
          </button>
        </div>
      </section>

      {toast && (
        <div className="px-3.5 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-duo-green text-xs font-bold">
          {toast}
        </div>
      )}

      {/* 三大游乐场分区 Tab */}
      <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-slate-200/70 dark:bg-slate-800">
        {[
          { id: 'friends' as const, label: '好友与聊天', icon: Users },
          { id: 'games' as const, label: '英语闯关游戏', icon: Gamepad2 },
          { id: 'board' as const, label: '五子棋 & 象棋', icon: Crown },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition-all ${
              tab === id
                ? 'bg-white dark:bg-slate-900 text-duo-green shadow-xs'
                : 'text-slate-500'
            }`}
          >
            <Icon className="w-3.5 h-3.5" /> {label}
          </button>
        ))}
      </div>

      {/* 分区 1：好友与 1v1 实时聊天 */}
      {tab === 'friends' && (
        <div className="space-y-4">
          {/* 添加好友 */}
          <form onSubmit={handleAddFriend} className="flex gap-2">
            <input
              type="text"
              placeholder="输入好友 6 位好友码（如 FQ-5201）..."
              value={addCodeInput}
              onChange={(e) => setAddCodeInput(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-2xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold"
            />
            <button
              type="submit"
              className="px-4 py-2 duo-btn bg-duo-green text-white text-xs shadow-duo-green flex items-center gap-1"
            >
              <UserPlus className="w-3.5 h-3.5" /> 加好友
            </button>
          </form>

          {/* 好友列表 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {friends.map((f) => (
              <div
                key={f.id}
                onClick={() => setSelectedFriend(f)}
                className={`duo-card p-3 flex items-center justify-between gap-2 cursor-pointer transition-all ${
                  selectedFriend.id === f.id ? 'border-duo-blue ring-2 ring-duo-blue/20' : ''
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xl">
                    {f.avatarEmoji}
                  </div>
                  <div>
                    <div className="text-xs font-black">{f.nickname}</div>
                    <div className="text-[11px] text-duo-orange font-bold flex items-center gap-1">
                      <Flame className="w-3 h-3 fill-current" /> 共同连胜 {f.sharedStreak} 天
                    </div>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePoke(f);
                  }}
                  className="px-2.5 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-duo-orange text-[11px] font-extrabold flex items-center gap-1"
                >
                  <Hand className="w-3 h-3" /> 戳一戳
                </button>
              </div>
            ))}
          </div>

          {/* 1v1 实时文字聊天（支持点击划词 & 一键存语料卡） */}
          <section className="duo-card p-4 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
              <div className="text-xs font-black flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-duo-blue" />
                与 {selectedFriend.nickname} 实时聊天（英文支持点词查词）
              </div>
            </div>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {messages.map((m) => {
                const isMe = m.senderId === 'me';
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[88%] p-3 rounded-2xl text-xs font-bold space-y-1.5 ${
                        isMe
                          ? 'bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    >
                      <InteractiveText sentence={m.content} showGrammarBtn={false} />
                      <button
                        onClick={() => handleSaveChatToCard(m.content)}
                        className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-duo-green hover:underline"
                      >
                        <Plus className="w-3 h-3" /> 存为语料卡
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleSendChat} className="flex gap-2">
              <input
                type="text"
                placeholder="用英文或中英混杂聊两句..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
              />
              <button
                type="submit"
                className="px-4 py-2 duo-btn bg-duo-blue text-white shadow-duo-blue text-xs flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" /> 发送
              </button>
            </form>
          </section>
        </div>
      )}

      {/* 分区 2：3 款英语闯关游戏 */}
      {tab === 'games' && <EnglishGames roomCode={roomCode} />}

      {/* 分区 3：五子棋 & 中国象棋 */}
      {tab === 'board' && <BoardGames roomCode={roomCode} />}

      {/* Auth 弹窗 */}
      {showAuth && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="duo-card w-full max-w-sm p-5 space-y-3 shadow-2xl">
            <h3 className="text-base font-black">Supabase 账号登录 / 注册</h3>
            <p className="text-xs text-slate-500">
              {isSupabaseConfigured
                ? '已连接 Supabase，登录后可同步个人学习进度与好友列表。'
                : '当前未配置 VITE_SUPABASE_URL，系统已自动处于本地演示模式，无需登录即可体验全部功能。'}
            </p>
            <input
              type="email"
              placeholder="邮箱地址"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            <input
              type="password"
              placeholder="密码"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
            />
            {authStatus && <div className="text-xs font-bold text-duo-orange">{authStatus}</div>}
            <div className="flex justify-end gap-2 pt-1">
              <button
                onClick={() => setShowAuth(false)}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 dark:bg-slate-800"
              >
                关闭
              </button>
              <button
                onClick={() => handleAuthSubmit(true)}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-duo-orange text-white"
              >
                注册
              </button>
              <button
                onClick={() => handleAuthSubmit(false)}
                className="px-3 py-2 rounded-xl text-xs font-bold bg-duo-green text-white"
              >
                登录
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
