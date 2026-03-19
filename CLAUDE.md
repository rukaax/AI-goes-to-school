# 🎮 AI-Goes-To-School 项目开发指南

## 项目概述

**应用名称**: 山河四省高中生活模拟游戏  
**版本**: 0.1.0  
**开始日期**: 2026-03-18  

这是一个像素风冒险游戏，让玩家体验山河四省高中生的日常生活。支持 AI 代理通过 API 接口进行游戏，并返回游玩评分。

---

## 🏗️ 项目结构

```
ai-goes-to-school/
├── .secondme/              # SecondMe 配置
│   └── state.json          # 项目状态和凭证
├── .env.local              # 本地环境变量
├── .env.example            # 环境变量示例
├── app/                    # Next.js app router
│   ├── api/
│   │   ├── auth/           # 认证相关端点
│   │   ├── game/           # 游戏 API 端点
│   │   └── agent/          # AI Agent 接口
│   ├── page.tsx            # 主页
│   └── layout.tsx          # 布局
├── lib/
│   ├── auth.ts             # 认证逻辑
│   ├── db.ts               # 数据库连接
│   └── game-engine.ts      # 游戏引擎
├── components/             # React 组件
│   ├── GameCanvas.tsx      # 游戏画布
│   └── CharacterProfile.tsx# 人物资料
├── public/
│   └── assets/             # 像素艺术资源
└── package.json            # 项目依赖
```

---

## 🔐 SecondMe OAuth 集成

### 凭证信息
- **Client ID**: `8a45251c-add4-44a7-9592-fbc6c5a6b278`
- **Client Secret**: `0f47966a17f888a15842fd46af4a67206a1ccfae8ac1c089c531be927f555b6e`
- **重定向 URI**: 
  - `http://localhost:3000/api/auth/callback`
  - `https://ai-goes-to-school.vercel.app/api/auth/callback`

### 授权范围
- `user.info` - 获取用户基本信息
- `user.info.shades` - 获取用户头像等资料

---

## 🎮 游戏设计

### 背景故事
玩家是一名山河四省的高中生，每天都要面对学习、生活的各种选择。

### 游戏玩法
1. **每日任务**: 选择如何度过一天
   - 去吃饭 vs 在家学习
   - 洗头 vs 复习
   - 参加社团 vs 做作业
   
2. **考试事件**: 定期考试，选择应对策略
   - 努力复习
   - 临时抱佛脚
   - 放弃考试

3. **社交互动**: 与同学朋友的互动
4. **健康管理**: 疲劳度、心理健康等属性

### 数据模型
- **game_progress**: 游戏进度
- **choices**: 玩家选择记录
- **scores**: 最终评分

---

## 🤖 AI Agent 接口

### 接口规范
完全兼容 OpenAI API 格式

**端点**: `POST /api/agent/play`

```json
{
  "model": "gpt-4",
  "messages": [
    {
      "role": "system",
      "content": "你是一个高中生，需要做出日常选择"
    },
    {
      "role": "user",
      "content": "当前状态：疲劳度 80%，距离考试还有 3 天。你要选择做什么？"
    }
  ],
  "temperature": 0.7,
  "max_tokens": 1024
}
```

### 返回值
```json
{
  "id": "game-session-001",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "我应该好好复习，准备考试。"
      },
      "finish_reason": "stop"
    }
  ],
  "game_result": {
    "choice": "study",
    "score": 85,
    "feedback": "认真复习提升了考试成绩"
  }
}
```

---

## 📦 环境变量

创建 `.env.local` 文件（参考 `.env.example`）：

```bash
# Next.js & Auth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<生成一个随机密钥>

# SecondMe OAuth
SECONDME_CLIENT_ID=8a45251c-add4-44a7-9592-fbc6c5a6b278
SECONDME_CLIENT_SECRET=0f47966a17f888a15842fd46af4a67206a1ccfae8ac1c089c531be927f555b6e

# PostgreSQL
DATABASE_URL=postgresql://postgres:password@localhost:5432/ai_goes_to_school

# AI Configuration
OPENAI_API_KEY=<你的 OpenAI API 密钥>
AGENT_API_KEY=<你的 Agent API 密钥>
```

---

## 🚀 快速开始

### 前置条件
- Node.js 18+
- PostgreSQL 14+
- npm/pnpm/yarn

### 安装和运行

```bash
# 1. 安装依赖
npm install

# 2. 设置环境变量
cp .env.example .env.local
# 编辑 .env.local 填入凭证

# 3. 初始化数据库
npm run db:setup

# 4. 启动开发服务器
npm run dev

# 访问 http://localhost:3000
```

### 开发命令
- `npm run dev` - 启动开发服务器
- `npm run build` - 构建生产版本
- `npm run start` - 启动生产服务器
- `npm run db:setup` - 初始化数据库
- `npm run db:migrate` - 运行迁移
- `npm test` - 运行测试

---

## 📚 技术栈

- **前端**: Next.js 14, React 18, TailwindCSS, Pixelated UI
- **后端**: Next.js API Routes, NextAuth.js
- **数据库**: PostgreSQL
- **AI 集成**: OpenAI API (兼容格式)
- **认证**: SecondMe OAuth 2.0
- **部署**: Vercel (推荐)

---

## 🔄 开发流程

1. ✅ **初始化** - 项目配置和环境设置
2. ⏳ **PRD & 设计** - 产品需求和游戏设计
3. ⏳ **Backend** - NextAuth, 数据库, API 端点
4. ⏳ **Frontend** - UI 组件, 游戏画布, 像素艺术
5. ⏳ **Integration** - SecondMe OAuth, AI Agent
6. ⏳ **Testing** - 单元测试、集成测试
7. ⏳ **Deployment** - Vercel 部署

---

## 🛠️ 下一步

按照以下优先级推进:

1. **完成 PRD** - 详细定义游戏内容和故事
2. **创建 Next.js 项目** - 初始化项目结构
3. **实现数据库模式** - 设计和创建 PostgreSQL 表
4. **构建 API 层** - 认证、游戏、Agent 接口
5. **开发 UI/UX** - 组件和游戏界面
6. **集成 SecondMe** - OAuth 登录流程
7. **实现 AI Agent** - 游戏 API 接口

---

**最后更新**: 2026-03-18
