# FluencyQuest - 英语成长与好友联机 Web App

零 AI API Key 依赖的 Mobile-First 响应式 PWA 英语成长与好友联机应用。

## 核心特性
- **开箱即用**：无需配置任何大模型 API Key，内置词族库 + 词形规则推演 + 本地语法规则分析引擎 + Web Audio API 合成音效 + SM-2 记忆算法。
- **全局智能划词 & 语法精析抽屉**：在字幕、文章、语料库、口语脚本与好友聊天中点击任意单词即可查音标/发音(0.75x慢速/英美音)/词形延伸/一键收入语料库；点击「语法🔍」即时识别时态、从句、信号词高亮及日常用法。
- **五大核心模块**：今日闯关 (Home)、影音阅读 (Explore)、语料复习 (Vault)、口语跟读 (Speak)、好友游乐场 (Social & Arcade)。
- **好友游乐场**：6 位好友码、1v1 实时聊天、单词拆弹、英语你画我猜 (Canvas)、双人合作打 Boss，以及支持「模式 B：英语趣味融合模式」的五子棋 & 完整规则中国象棋。

## 快速开始
```bash
npm install
npm run dev
```

## 接入 Supabase（可选）
若未配置环境变量，应用自动运行在 **本地演示模式（LocalStorage）**。如需开启云端存储与跨设备实时联机：
1. 在 Supabase SQL Editor 中执行 [supabase/schema.sql](./supabase/schema.sql) 建表并开启 RLS。
2. 复制 `.env.example` 为 `.env.local` 并填入 `VITE_SUPABASE_URL` 与 `VITE_SUPABASE_ANON_KEY`。

## 部署到 GitHub Pages
项目已内置 `.github/workflows/deploy.yml` 与 `base: './'` 配置，推送至 `main` 分支后在仓库 `Settings -> Pages -> Source` 选择 `GitHub Actions` 即可自动构建上线。
