
# CareerAI 后端开发指南

本文档旨在帮助后端开发团队理解项目结构、API 规范及协作流程。

## 1. 项目结构

```
server/
├── server.js       # 入口文件 (App Entry) - 定义 Express 路由与中间件
├── api.js          # 业务逻辑层 (Service Layer) - 处理与 LLM 的交互、内存数据管理
├── agents.js       # 提示词管理 (Prompt Engineering) - 定义各个智能体的 System Prompt
└── .env            # 环境变量 (API Keys, Config)
```

## 2. 核心接口规范 (API Reference)

所有接口均位于 `/api` 路径下，默认返回 JSON 格式。

### 2.1 智能对话 (Chat)
- **Endpoint**: `POST /api/chat`
- **功能**: 发送用户消息给指定智能体，获取回复及建议。
- **Request Body**:
  ```json
  {
    "agentId": "career_planner", // 必须: agents.js 中定义的 ID
    "messages": [                // 必须: 聊天历史
      {"role": "user", "content": "我想做前端开发"}
    ],
    "contextData": "..."         // 可选: 额外上下文（如 LaTeX 简历代码）
  }
  ```
- **Response**:
  ```json
  {
    "reply": "好的，根据你的...",     // LLM 的文本回复
    "suggestions": ["学习 React", "查看大厂 JD"] // 3个后续追问建议
  }
  ```

### 2.2 更新用户画像 (Profile)
- **Endpoint**: `POST /api/profile`
- **功能**: 更新后端内存中的用户状态（用于 Prompt 注入）。
- **Request Body**:
  ```json
  {
    "name": "张三",
    "mbti": "ENFP",
    "careerGoal": "架构师"
  }
  ```

## 3. 开发协作流程

1.  **修改 Prompt**:
    - 不要硬编码在代码里。请直接修改 `server/agents.js` 中的 `AGENT_PROMPTS` 对象。
    - 确保测试新的 Prompt 对输出格式（如 JSON/XML）的影响。

2.  **对接新的 LLM**:
    - 修改 `server/api.js` 中的 `fetch` 调用。
    - 目前使用的是 DeepSeek API (兼容 OpenAI SDK 格式)。

3.  **新增功能**:
    - 在 `server/server.js` 中注册新路由。
    - 在 `server/api.js` 中实现具体逻辑。

## 4. 环境变量
请确保根目录下有 `.env` 文件：
```bash
DEEPSEEK_API_KEY=sk-xxxxxxxxxxxxxxxx
PORT=3001
```
