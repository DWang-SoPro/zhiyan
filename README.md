# CareerAI - 职业生涯大模型系统

这是一个极具未来感的多智能体职业规划系统，集成 DeepSeek V3 API，支持 LaTeX 简历生成、职业路径可视化规划、职位匹配及情绪树洞。

## 🚀 快速开始 (本地运行)

### 1. 环境准备
确保已安装 [Node.js](https://nodejs.org/) (v18+) 和 [pnpm](https://pnpm.io/)：
```bash
corepack enable
pnpm --version  # 应显示 8.x+
```

### 2. 安装依赖
在项目根目录运行：
```bash
pnpm install
```

### 3. 启动应用 (全栈模式)
一条命令同时启动前端页面和后端服务：
```bash
pnpm run start:all
```

- **前端**: http://localhost:5173
- **后端**: http://localhost:3001

---

## 🔑 环境变量

为了获得最佳体验（避免使用 Mock 数据），建议在根目录创建 `.env` 文件：

```env
# 您的 DeepSeek API Key（从 https://platform.deepseek.com/ 获取）
DEEPSEEK_API_KEY=your_api_key_here
PORT=3001

# 前端 URL（用于 CORS，白名单模式）
ALLOWED_ORIGINS=http://localhost:5173
```

## 📂 功能模块

1.  **职业规划 (Career Planner)**: 生成 SVG 交互式职业思维导图。
2.  **简历工坊 (Resume Coach)**: 对话式修改 LaTeX 简历并实时预览。
3.  **机会矩阵 (Job Matcher)**: 基于对话提取用户画像，智能筛选职位。
4.  **树洞时刻 (Treehole)**: 创意与情绪支持模块。

## 🛠️ 技术栈

- **Frontend**: React, Vite, TailwindCSS, Lucide Icons
- **Backend**: Node.js, Express
- **AI**: DeepSeek API (OpenAI Compatible) / Google Gemini (Fallback)
