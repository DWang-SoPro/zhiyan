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

### 3. 配置环境变量
在项目根目录创建 `.env` 文件：
```env
DEEPSEEK_API_KEY=your_deepseek_api_key_here
PORT=3001
ALLOWED_ORIGINS=http://localhost:5173
```

### 4. 启动应用

**方式一：一键启动（推荐）**
```bash
pnpm run start:all
```

**方式二：分开启动**
```bash
# 终端 A - 后端
node server/server.js

# 终端 B - 前端
pnpm run dev
```

- **前端**: http://localhost:5173
- **后端**: http://localhost:3001

---

## 📂 功能模块

1.  **职业规划 (Career Planner)**: 生成 SVG 交互式职业思维导图。
2.  **简历工坊 (Resume Coach)**: 
    - 简历诊断：上传简历 + JD，AI 分析匹配度并给出改进建议
    - 简历优化：基于诊断结果逐项优化简历内容
    - 简历生成：对话式修改 LaTeX 简历并实时预览
3.  **机会矩阵 (Job Matcher)**: 基于对话提取用户画像，智能筛选职位。
4.  **树洞时刻 (Treehole)**: 创意与情绪支持模块。

## 🛠️ 技术栈

- **Frontend**: React, Vite, TailwindCSS, Lucide Icons
- **Backend**: Node.js, Express
- **AI**: DeepSeek API (OpenAI Compatible)
