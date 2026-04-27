# CareerAI - 职业生涯大模型系统

一个功能完整的 AI 驱动职业规划平台，集成 DeepSeek V3 API，提供简历诊断、优化、生成，职业路径规划，职位匹配等功能。

## ✨ 核心功能

### 1. 简历工坊 2.0 (Resume Workshop)

#### 🤖 AI 简历生成
- **双模式系统**: Copilot (辅助) / Autopilot (自动)
- **多语言支持**: 中文/英文一键切换
- **行业模板**: IT/互联网、金融、教育、医疗、制造业等行业专属模板
- **实时预览**: LaTeX 渲染 + 即时反馈
- **导出格式**: PDF、DOCX、LaTeX 源码

#### 🔍 AI 简历诊断
- **五维评分**: ATS兼容性、内容质量、岗位匹配度、结构完整性、语言表达
- **雷达图可视化**: 直观展示各项得分
- **技能矩阵**: 必需技能 vs 具备技能对比分析
- **经验匹配度**: AI 分析工作经历与目标岗位的契合度
- **诊断报告**: PDF 导出完整分析报告

#### ✏️ AI 简历优化
- **逐项优化**: 基于诊断结果针对性改进
- **智能改写**: AI 重写工作经历描述
- **技能推荐**: 根据目标岗位推荐补充技能
- **版本管理**: 优化历史记录，支持回滚

### 2. 职业规划 (Career Planner) — AI 生涯规划定位 2.0
- **4 步 AI 生涯评估**: 霍兰德职业兴趣（6 选 3）→ 职业价值观（16 选 5）→ 优势能力盘点（5 类 28 项选 5）→ 专业背景收集
- **AI 个性化报告**: 生成 5 个匹配职业方向推荐，含岗位要求、核心任务、匹配依据与匹配度评分
- **六边形能力雷达图**: 直观对比当前能力与目标岗位要求，识别优先补强维度
- **目标岗位成长建议**: 包含学习提升、课题研究、实践锻炼、实习方向、长期路径 5 项建议及可执行行动清单
- **报告底部操作**: 导出 Markdown 报告、查看完整霍兰德/价值观解读、一键生成简历、跳转机会矩阵
- **三圈定位图**: 职业兴趣 ∩ 职业价值观 ∩ 职业胜任力可视化
- **AI 智能推荐**: 根据学校/专业智能推荐就业行业、意向城市与薪资参考范围

### 3. 机会矩阵 (Job Matcher)
- **用户画像**: 基于对话提取技能、经验、偏好
- **智能筛选**: 根据画像匹配最合适的职位
- **实时搜索**: 支持地点、职位类型筛选

### 4. 树洞时刻 (Treehole)
- **情绪支持**: AI 倾听与心理疏导
- **创意激发**: 头脑风暴与灵感收集

---

## 🚀 快速开始

### 环境要求
- Node.js 18+
- pnpm 8.x+

### 1. 安装依赖
```bash
corepack enable
pnpm install
```

### 2. 配置环境变量
创建 `.env` 文件：
```env
# DeepSeek API Key (从 https://dashscope.aliyun.com/ 获取)
DEEPSEEK_API_KEY=your_api_key_here

# 服务器配置
PORT=3001
NODE_ENV=development

# CORS 配置
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000

# 会话配置
SESSION_TTL_HOURS=24
SESSION_MAX_COUNT=1000

# 限流配置
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
CHAT_RATE_LIMIT_MAX=10
```

### 3. 启动应用

**一键启动（推荐）**
```bash
pnpm run start:all
```

**分开启动**
```bash
# 终端 1 - 后端
pnpm run server

# 终端 2 - 前端
pnpm run dev
```

### 4. 访问应用
- **前端**: http://localhost:5173
- **后端 API**: http://localhost:3001
- **健康检查**: http://localhost:3001/api/health
- **前端 API 代理**: 开发环境已将 `/api` 代理到 `http://localhost:3001`，前后端分开启动时也可直接从前端调用本地 API。

---

## 📁 项目结构

```
├── App.tsx                 # 前端路由与应用入口
├── components/             # React 组件
│   ├── career/             # 职业规划 2.0 评估、报告、雷达图组件
│   └── ...                 # 简历工坊、机会矩阵等通用组件
├── constants/              # 业务常量（职业测评数据等）
├── hooks/                  # React hooks
├── i18n/                   # 国际化
├── pages/                  # 页面组件
│   ├── CareerPlanningPage.tsx  # 职业规划 2.0 主页面
│   └── ...
├── services/               # 前端服务层
│   ├── careerAssessmentService.ts # 职业规划评估 API、解析与持久化
│   └── ...
├── types/                  # 模块化类型定义
│   ├── careerAssessment.ts # 职业规划评估/报告类型
│   └── resume.ts
├── server/                 # 后端源码
│   ├── server.js           # Express 服务入口
│   ├── api.js              # API 路由处理
│   ├── agents.js           # AI Agent 配置
│   ├── careerAssessment.js # 职业规划评估 API
│   ├── resumeParser.js     # 简历解析 (PDF/DOCX)
│   └── scoringEngine.js    # 评分引擎
├── test/                   # 测试文件
│   ├── api/                # API 测试
│   ├── components/         # 组件测试
│   └── e2e/                # E2E 测试
└── .sisyphus/              # 项目计划
    └── plans/              # 开发计划
```

---

## 🧪 测试

### 运行单元测试
```bash
pnpm test                 # 运行所有测试
pnpm run test:watch       # 监听模式
pnpm run test:coverage    # 覆盖率报告
```

### 运行 E2E 测试
```bash
pnpm run test:e2e         # 无头模式
pnpm run test:e2e:ui      # UI 模式
pnpm run test:e2e:headed  # 有头模式
```

### 当前测试状态
- ✅ **80 个单元测试通过**
- ✅ API 测试: 上传、诊断、评分接口
- ✅ 组件测试: 技能矩阵、雷达图、评分报告、模式切换、职业规划主流程
- ⚠️ E2E 测试: Playwright 脚本可用；代理修复后发布前建议重新运行 `pnpm run test:e2e`
- ✅ 生产构建: `pnpm run build` 通过
- ⚠️ 全量 `tsc --noEmit` 仍包含旧页面/旧测试别名相关类型债务，新增职业规划链路已通过相关 LSP 与测试验证。

---

## 🔌 API 文档

### 聊天接口
```http
POST /api/chat
Content-Type: application/json

{
  "messages": [{"role": "user", "content": "..."}],
  "agentId": "resume_generator",
  "contextData": {
    "resumeData": {...},
    "targetJobDescription": "...",
    "mode": "copilot"
  }
}
```

### 简历诊断
```http
POST /api/resume/diagnose
Content-Type: application/json

{
  "messages": [...],
  "agentId": "resume_diagnostician",
  "contextData": {
    "resumeData": {...},
    "targetJobDescription": "..."
  }
}
```

### 简历评分
```http
POST /api/resume/score
Content-Type: application/json

{
  "resumeData": {...},
  "jobDescription": "..."  // 可选
}
```

### 简历上传
```http
POST /api/resume/upload
Content-Type: multipart/form-data

file: <PDF or DOCX file>
```

### 职业规划评估
```http
POST /api/career/holland-interpret
POST /api/career/values-interpret
POST /api/career/competency-interpret
POST /api/career/generate-report
POST /api/career/generate-growth
```

职业规划接口采用 SSE 流式返回。前端服务层会优先解析模型返回的 JSON 报告/成长建议，并在模型输出非标准文本时保留文本 fallback；如果后端返回 `data.error`，前端会抛出真实错误并进入重试/错误提示流程。

---

## 🛡️ 安全特性

- ✅ Helmet.js 安全头
- ✅ CORS 跨域限制
- ✅ 速率限制 (全局 + 聊天接口)
- ✅ 文件类型验证 (magic bytes)
- ✅ 文件大小限制 (10MB)
- ✅ XSS 防护 (DOMPurify)
- ✅ 输入净化 (防 prompt injection)
- ✅ 会话隔离与 TTL

---

## 🏗️ 技术栈

### 前端
- **框架**: React 18 + TypeScript
- **构建**: Vite 5
- **样式**: TailwindCSS
- **图标**: Lucide React
- **路由**: React Router 6
- **测试**: Vitest + React Testing Library

### 后端
- **运行时**: Node.js 18+
- **框架**: Express 4
- **文件解析**: pdfjs-dist, mammoth.js
- **文档生成**: docx
- **安全**: helmet, express-rate-limit
- **测试**: Supertest

### AI
- **模型**: DeepSeek V3 (via DashScope)
- **流式**: Server-Sent Events
- **解析**: 自定义 Buffer + TextDecoder

### E2E 测试
- **框架**: Playwright
- **覆盖率**: API + UI 全流程

---

## 📝 开发计划

本项目使用 [Sisyphus](https://github.com/ohmyopencodes/sisyphus) 进行任务管理：

### 已完成
- **简历工坊 2.0** (resume-workshop-2.0.md) — T1-T34 + F1-F4 ✅ 100% 完成
- **职业规划模块升级** (career-planner-upgrade.md) — AI 生涯规划定位 2.0 ✅ 已完成主链路与稳定性修复

### 当前重点
- 继续收敛旧页面与旧测试的 TypeScript 类型债务，目标是让全量 `npx tsc --noEmit` 达到零错误。

---

## 🤝 贡献

欢迎提交 Issue 和 PR！

1. Fork 本项目
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add amazing feature'`)
4. 推送分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

---

## 📄 许可证

MIT License © 2024 CareerAI Team

---

## 🙏 致谢

- [DeepSeek](https://deepseek.com/) - AI 能力支持
- [DashScope](https://dashscope.aliyun.com/) - API 托管服务
- [LaTeX](https://www.latex-project.org/) - 简历排版引擎
