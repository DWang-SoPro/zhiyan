# 职言 CareerAI

面向求职与职业规划的 AI 应用。项目采用 React + Vite 构建前端，Express 提供后端 API，并通过 DeepSeek 兼容 OpenAI Chat Completions 的流式接口提供 AI 能力。

## 核心功能

- 职业规划：霍兰德兴趣、职业价值观、优势能力和专业背景的 4 步评估。
- 职业对话：围绕目标岗位、能力差距、职业路径进行连续咨询。
- 简历工坊：简历解析、诊断、评分、优化和生成。
- 机会矩阵：根据用户画像和目标条件辅助匹配岗位机会。
- 树洞时刻：提供轻量的情绪支持、选择梳理和模拟对话。

## 技术栈

- 前端：React 18、TypeScript、Vite、Tailwind CSS、React Router、Lucide React
- 后端：Node.js、Express、SSE 流式响应、Multer、Helmet、CORS、Rate Limit
- AI：DeepSeek 官方 API，默认模型 `deepseek-v4-flash`
- 测试：Vitest、React Testing Library、Playwright

## 快速启动

### 环境要求

- Node.js 18+
- pnpm 8+

如果本机还没有 pnpm：

```powershell
corepack enable
corepack prepare pnpm@8 --activate
```

### 安装依赖

```powershell
pnpm install
```

### 配置环境变量

复制 `.env.example` 为 `.env`，并填入 DeepSeek API Key。

```env
DEEPSEEK_API_KEY=your_api_key_here
DEEPSEEK_PROVIDER=deepseek
DEEPSEEK_URL=https://api.deepseek.com/chat/completions
DEEPSEEK_MODEL=deepseek-v4-flash

PORT=3001
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

SESSION_TTL_HOURS=24
SESSION_MAX_COUNT=1000

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
CHAT_RATE_LIMIT_MAX=10
```

### 启动开发环境

推荐同时启动前后端：

```powershell
pnpm run start:all
```

访问地址：

- 前端：http://localhost:5173
- 后端健康检查：http://localhost:3001/api/health

也可以分两个终端启动：

```powershell
pnpm run server
```

```powershell
pnpm run dev
```

## 常用命令

```powershell
pnpm run dev          # 启动 Vite 前端
pnpm run server       # 启动 Express 后端
pnpm run start:all    # 同时启动前后端
pnpm run build        # 生产构建
pnpm test             # 单元测试
pnpm run test:e2e     # Playwright E2E 测试
```

## 项目结构

```text
.
├── App.tsx                  # 应用路由和整体布局
├── components/              # 通用组件与业务组件
│   └── career/              # 职业规划评估、报告、雷达图等组件
├── constants/               # 业务常量和测评数据
├── hooks/                   # React hooks
├── i18n/                    # 多语言资源
├── pages/                   # 页面级组件
├── services/                # 前端服务层
├── server/                  # Express 后端
│   ├── server.js            # 服务入口
│   ├── api.js               # LLM 流式调用和聊天 API
│   ├── agents.js            # Agent 提示词配置
│   ├── careerAssessment.js  # 职业规划评估 API
│   ├── resumeParser.js      # PDF/DOCX 简历解析
│   └── scoringEngine.js     # 简历评分引擎
├── test/                    # 单元、API、E2E 测试
├── vite.config.ts           # Vite 配置和 API 代理
└── package.json             # 脚本与依赖
```

## 主要 API

- `GET /api/health`：健康检查
- `POST /api/chat`：通用 AI 对话，SSE 流式返回
- `POST /api/resume/upload`：上传并解析 PDF/DOCX 简历
- `POST /api/resume/score`：简历五维评分
- `POST /api/resume/diagnose`：简历诊断，SSE 流式返回
- `POST /api/career/holland-interpret`：霍兰德结果解读
- `POST /api/career/values-interpret`：职业价值观解读
- `POST /api/career/competency-interpret`：优势能力解读
- `POST /api/career/generate-report`：生成职业推荐报告
- `POST /api/career/generate-growth`：生成成长建议

## AI 配置说明

后端读取以下变量决定供应商、接口和模型：

```env
DEEPSEEK_PROVIDER=deepseek
DEEPSEEK_URL=https://api.deepseek.com/chat/completions
DEEPSEEK_MODEL=deepseek-v4-flash
```

如果不配置 `DEEPSEEK_MODEL`，DeepSeek 官方接口会默认使用 `deepseek-v4-flash`。如需接入 DashScope 兼容模式，可以将 `DEEPSEEK_PROVIDER` 改为 `dashscope`，并使用对应的 URL、模型名和 API Key。

## 质量与安全

- 使用 Helmet、CORS 白名单、全局限流和聊天接口单独限流。
- 上传文件限制为 10MB，并通过 magic bytes 校验文件类型。
- 聊天输入会做基础清洗，减少提示词注入和控制字符干扰。
- 会话数据存储在内存中，适合开发和演示；生产环境建议接入持久化存储。

## 常见问题

### AI 功能提示认证失败

确认 `.env` 中的 `DEEPSEEK_API_KEY` 与 `DEEPSEEK_PROVIDER` 匹配。使用 DeepSeek 官方接口时，应配置：

```env
DEEPSEEK_PROVIDER=deepseek
DEEPSEEK_URL=https://api.deepseek.com/chat/completions
```

### 前端打不开

确认 Vite 已启动，并访问：

```text
http://localhost:5173
```

### 后端不可用

检查健康接口：

```text
http://localhost:3001/api/health
```

### 构建时提示 chunk 过大

这是当前前端包体积提示，不影响构建成功。后续可以通过路由级懒加载或 `manualChunks` 优化。

## 许可证

MIT
