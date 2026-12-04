-- FluencyQuest Supabase PostgreSQL 建表与行级安全 (RLS) 脚本
-- 请在 Supabase SQL Editor 中执行此脚本

-- 1. 用户档案表
CREATE TABLE IF NOT EXISTS public.users_profile (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL DEFAULT 'FluencyLearner',
  friend_code TEXT UNIQUE NOT NULL,
  avatar_emoji TEXT DEFAULT '🦊',
  avatar_frame TEXT DEFAULT 'default',
  level TEXT NOT NULL DEFAULT 'L1' CHECK (level IN ('L1', 'L2', 'L3', 'L4')),
  xp INTEGER NOT NULL DEFAULT 0,
  streak INTEGER NOT NULL DEFAULT 0,
  freeze_cards INTEGER NOT NULL DEFAULT 1,
  ielts_estimate NUMERIC(3,1) NOT NULL DEFAULT 5.0,
  listening_minutes INTEGER NOT NULL DEFAULT 0,
  mastered_patterns INTEGER NOT NULL DEFAULT 0,
  heatmap JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 学习素材表（公共预置 + 个人自定义）
CREATE TABLE IF NOT EXISTS public.materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  category TEXT NOT NULL CHECK (category IN ('movie', 'variety', 'speech', 'animation', 'article')),
  level TEXT NOT NULL CHECK (level IN ('L1', 'L2', 'L3', 'L4')),
  title TEXT NOT NULL,
  payload JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 个人语料卡片表 (SM-2)
CREATE TABLE IF NOT EXISTS public.cards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  word TEXT NOT NULL,
  chunk TEXT NOT NULL,
  meaning TEXT NOT NULL,
  phonetic TEXT DEFAULT '',
  example_en TEXT NOT NULL,
  example_zh TEXT DEFAULT '',
  level TEXT NOT NULL DEFAULT 'L2',
  forms_summary TEXT DEFAULT '',
  repetition INTEGER NOT NULL DEFAULT 0,
  interval_days INTEGER NOT NULL DEFAULT 0,
  ease_factor NUMERIC(4,2) NOT NULL DEFAULT 2.50,
  next_review_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 学习打卡日志表
CREATE TABLE IF NOT EXISTS public.study_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  study_date DATE NOT NULL DEFAULT CURRENT_DATE,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  minutes_spent INTEGER NOT NULL DEFAULT 0,
  step_completed TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. 好友关系表
CREATE TABLE IF NOT EXISTS public.friendships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  friend_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  shared_streak INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'accepted' CHECK (status IN ('pending', 'accepted')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, friend_id)
);

-- 6. 1v1 私聊消息表
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. 联机游戏房间表
CREATE TABLE IF NOT EXISTS public.game_rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_code TEXT UNIQUE NOT NULL,
  host_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  guest_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  game_type TEXT NOT NULL,
  level TEXT NOT NULL DEFAULT 'L2',
  state JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 开启 Row Level Security (RLS)
-- ============================================================
ALTER TABLE public.users_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.study_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_rooms ENABLE ROW LEVEL SECURITY;

-- users_profile：本人可读写；已登录用户可按好友码搜索基础信息
CREATE POLICY "Users can manage own profile"
  ON public.users_profile FOR ALL
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Authenticated users can view basic profiles"
  ON public.users_profile FOR SELECT
  USING (auth.role() = 'authenticated');

-- materials：公开素材可读，私有素材仅本人可读写
CREATE POLICY "Read public or own materials"
  ON public.materials FOR SELECT
  USING (is_public = TRUE OR auth.uid() = owner_id);

CREATE POLICY "Manage own materials"
  ON public.materials FOR INSERT
  WITH CHECK (auth.uid() = owner_id);

CREATE POLICY "Update delete own materials"
  ON public.materials FOR UPDATE
  USING (auth.uid() = owner_id);

CREATE POLICY "Delete own materials"
  ON public.materials FOR DELETE
  USING (auth.uid() = owner_id);

-- cards：仅本人可读写
CREATE POLICY "Manage own cards"
  ON public.cards FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- study_logs：仅本人可读写
CREATE POLICY "Manage own study_logs"
  ON public.study_logs FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- friendships：仅关系双方可读写
CREATE POLICY "Manage own friendships"
  ON public.friendships FOR ALL
  USING (auth.uid() = user_id OR auth.uid() = friend_id)
  WITH CHECK (auth.uid() = user_id);

-- messages：私聊消息仅对话双方可读写
CREATE POLICY "Read own messages"
  ON public.messages FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Send messages as self"
  ON public.messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

-- game_rooms：已登录用户可创建与加入房间
CREATE POLICY "Authenticated users can use game_rooms"
  ON public.game_rooms FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.uid() = host_id);
