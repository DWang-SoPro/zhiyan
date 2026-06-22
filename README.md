# 职言 CareerAI

面向求职与职业规划的 AI 应用。项目采用 React + Vite 构建前端，Express 提供后端 API，并通过 DeepSeek 兼容 OpenAI Chat Completions 的流式接口提供 AI 能力。

## 核心功能

- 职业规划：霍兰德兴趣、职业价值观、优势能力和专业背景的 4 步评估。
- 职业对话：围绕目标岗位、能力差距、职业路径进行连续咨询。
- 简历工坊：简历解析、诊断、评分、优化和生成。
  - 上传简历：支持 PDF/DOCX，AI 自动解析为结构化简历数据。
  - 简历评分：从岗位匹配、内容完整、表达专业、经历亮点、格式规范五个维度打分。
  - 逐条优化：AI 针对每处问题给出建议，用户可选择采纳、编辑或跳过。
  - 预览与导出：实时生成 PDF/DOCX 文档预览，还原文档版式并随修改即时更新，支持导出 PDF/DOCX。
- 机会矩阵：根据用户画像和目标条件辅助匹配岗位机会。
- 树洞时刻：提供轻量的情绪支持、选择梳理和模拟对话。

## 技术栈

- 前端：React 18、TypeScript、Vite、Tailwind CSS、React Router、Lucide React
- 后端：Node.js、Express、SSE 流式响应、Multer、Helmet、CORS、Rate Limit
- AI：DeepSeek 官方 API，默认模型 `deepseek-v4-flash`
- 测试：Vitest、React Testing Library、Playwright

## 快速启动

### 环境要求

- Node.js 22.5+（项目后端使用 `node:sqlite`）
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
pnpm run check        # 类型检查、服务端语法检查、单元测试
pnpm test             # 单元测试
pnpm run test:e2e     # Playwright E2E 测试
```

## Linux 生产上线（P0）

当前仓库已提供最小可上线配置：

- `ecosystem.config.js`：PM2 进程守护配置，默认单实例 `fork` 模式，避免当前内存会话在多进程间分裂。
- `.env.production.example`：生产环境变量模板，请在服务器复制为 `.env` 并填入真实密钥和域名。
- `deploy/nginx.careerai.conf`：Nginx 反向代理示例，包含 SPA 静态文件、API 代理、10MB 上传限制和 SSE 流式接口关闭代理缓冲。

### 1. 准备服务器环境

```bash
sudo apt update
sudo apt install -y nginx
corepack enable
corepack prepare pnpm@8 --activate
pnpm install --frozen-lockfile
```

如果服务器没有 Node.js，建议安装 Node.js 18+ LTS 后再执行上面的命令。

### 2. 配置生产环境变量

```bash
cp .env.production.example .env
```

至少需要修改：

```env
NODE_ENV=production
PORT=3001
ALLOWED_ORIGINS=https://你的域名.com
DEEPSEEK_API_KEY=你的真实Key
```

### 3. 构建前端

```bash
pnpm run build
```

生产模式下 Express 会读取 `dist/`；Nginx 示例也默认从 `/var/www/careerai/dist` 提供静态文件，因此每次发版都需要先构建。

### 4. 使用 PM2 启动后端

```bash
sudo npm i -g pm2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

健康检查：

```bash
curl http://127.0.0.1:3001/api/health
```

### 5. 配置 Nginx

将项目部署在 `/var/www/careerai` 时，可以直接复制示例配置：

```bash
sudo cp deploy/nginx.careerai.conf /etc/nginx/sites-available/careerai
sudo ln -s /etc/nginx/sites-available/careerai /etc/nginx/sites-enabled/careerai
```

然后编辑 `/etc/nginx/sites-available/careerai`，至少替换：

```nginx
server_name 你的域名.com;
root /var/www/careerai/dist;
```

检查并重载：

```bash
sudo nginx -t
sudo systemctl reload nginx
```

如果使用 HTTPS，建议再通过 Certbot 或云厂商证书为该站点开启 TLS。

## 项目结构

```text
.
├── App.tsx                  # 应用路由和整体布局
├── components/              # 通用组件与业务组件
│   ├── career/              # 职业规划评估、报告、雷达图等组件
│   ├── DocumentPreview.tsx  # 简历优化实时 PDF/DOCX 文档预览
│   └── templates/           # 简历导出模板（Classic / Modern / TwoColumn / Academic）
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
