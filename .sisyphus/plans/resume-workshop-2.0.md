# 简历工坊 2.0 — 全面升级实施计划

## TL;DR

> **Quick Summary**: 将现有单页简历工坊升级为完整的 AI 驱动简历平台，包含三大核心功能（AI 简历生成、AI 简历优化、AI 简历诊断）、双模式系统（协作/自驾）、多模板系统、五维度评分引擎、可视化诊断报告，以及 Phase 4 的多语言/行业定制/版本管理等高级功能。
>
> **Deliverables**:
> - 三选一卡片式入口页
> - AI 简历生成：模板选择 → 对话式信息收集 → 实时渲染 → STAR/XYZ 自动重写
> - AI 简历优化：上传解析 → 五维度评分报告 → 逐条优化交互
> - AI 简历诊断：简历+JD 联合分析 → 雷达图/技能矩阵/经历对照 → 诊断报告导出
> - 协作/自驾双模式系统 + 智能推荐切换
> - 多语言支持、行业定制模板、简历版本管理、数据分析仪表盘
>
> **Estimated Effort**: XL（4 个 Phase，35+ 任务）
> **Parallel Execution**: YES — 6 waves + Final verification
> **Critical Path**: Types/Schema → Backend Parsing → Entry Page → Generation Flow → Optimization Flow → Diagnosis Flow → Phase 4 → Tests → Verification

---

## Context

### Original Request
用户要求按照 `doc/简历工坊优化升级研究方案.md` 设计文档，全面实施简历工坊 2.0 升级，覆盖全部 4 个 Phase。

### Interview Summary
**Key Discussions**:
- **数据模型**: 采用结构化 JSON（sections→items→bullets），取代当前 LaTeX 字符串存储
- **文件解析**: 纯 Node.js 方案（mammoth for .docx, pdfjs-dist for .pdf）
- **可视化**: 继续自定义 SVG（扩展现有 JobRadar 模式）
- **后端 API**: 新增专用端点（/api/resume/upload, /api/resume/score, /api/resume/diagnose）
- **路由**: 嵌套路由（/resume → 入口, /resume/generate, /resume/optimize, /resume/diagnose）
- **测试策略**: 先实现后补测试（vitest）
- **范围**: 全部 4 个 Phase

**Research Findings**:
- 当前 ResumeEditor.tsx 用 LaTeX→HTML regex 解析（脆弱），需替换为结构化 JSON 数据驱动的 React 模板
- ChatPanel 已支持 rightContent + mobileTabs，可复用于三个子功能
- multer 已在 server.js 配置但未使用，可直接用于文件上传
- JobRadar 提供了自定义 SVG 雷达图模式，可扩展用于诊断功能
- SSE 已用于聊天流式传输，可用于实时简历更新

### Metis Review
**Identified Gaps** (addressed):
- **CRITICAL**: pdf-parse 有 DoS 漏洞且不再维护 → 改用 pdfjs-dist（Mozilla 维护，Apache-2.0）
- **CRITICAL**: mammoth.js 输出含原始 HTML，存在 XSS 风险 → 必须用 DOMPurify 消毒
- **HIGH**: PDF 中文字符需要 CMAP 配置 → 加入实施计划
- **HIGH**: 文件解析应在 Worker 线程中执行 → 防止阻塞事件循环
- **MEDIUM**: 文件类型应验证 magic bytes 而非仅扩展名

---

## Work Objectives

### Core Objective
将当前单一的简历对话页面升级为三功能（生成/优化/诊断）+ 双模式（协作/自驾）的完整 AI 简历平台，覆盖从 MVP 到高级功能的全部 4 个 Phase。

### Concrete Deliverables
- 结构化简历 JSON 数据模型 + TypeScript 类型定义
- 嵌套路由系统（/resume, /resume/generate, /resume/optimize, /resume/diagnose）
- 三选一卡片式入口页组件
- 4-6 套 React 简历模板组件
- 文件上传 + 解析服务（.docx via mammoth, .pdf via pdfjs-dist）
- 3 个专用后端 Agent Prompt（生成器、优化器、诊断师）
- 对话式信息收集 + STAR/XYZ 自动重写引擎
- 五维度评分引擎（ATS 25% + 内容 25% + 匹配 20% + 结构 15% + 语言 15%）
- 协作/自驾双模式系统 + Toggle 组件 + 智能推荐切换
- 逐条优化交互界面（采纳/自改/跳过）
- 诊断可视化组件（雷达图、技能矩阵、经历对照、综合仪表盘）
- 诊断报告 PDF 导出
- 诊断→优化流程衔接
- 多语言支持（中/英）
- 行业定制化模板与提问策略
- 简历版本管理系统
- 数据分析仪表盘

### Definition of Done
- [ ] 三个子功能均可通过入口页正常访问和使用
- [ ] 文件上传支持 .docx 和 .pdf，中文内容正确解析
- [ ] 双模式切换正常工作，协作模式需确认、自驾模式自动执行
- [ ] 评分引擎返回五维度评分且合理
- [ ] 诊断可视化组件正确渲染
- [ ] 多语言切换正常
- [ ] 简历版本可保存和回溯
- [ ] `pnpm run dev` 前后端正常启动
- [ ] `pnpm test` 全部通过

### Must Have
- 结构化 JSON 数据模型（非 LaTeX 字符串）
- mammoth.js 输出必须经 DOMPurify 消毒（XSS 防护）
- PDF 解析使用 pdfjs-dist（非 pdf-parse）
- PDF 解析配置 CMAP 支持中文
- 文件上传验证 magic bytes + 文件大小限制（10MB）
- 解析超时保护（30s）
- 每个模板必须是独立 React 组件
- 协作模式为默认模式

### Must NOT Have (Guardrails)
- **不使用 pdf-parse**（已知安全漏洞）
- **不直接渲染 mammoth 输出**（必须 DOMPurify 消毒）
- **不在主线程解析 PDF**（使用 Worker）
- **不信任文件扩展名**（验证 magic bytes）
- **不存储原始上传文件**（解析后删除或仅用内存缓冲）
- **不做 OCR**（扫描版 PDF 不在范围内）
- **不保证真实 ATS 评分**（估算，非真实 ATS 系统）
- **不做手写简历识别**
- **不支持超过 20 页的文档**（简历应为 1-2 页）
- **不过度抽象** — 组件保持 flat，不超前设计
- **不添加不必要的注释** — 代码自解释优先

---

## Verification Strategy (MANDATORY)

> **ZERO HUMAN INTERVENTION** — ALL verification is agent-executed. No exceptions.

### Test Decision
- **Infrastructure exists**: NO（当前无测试框架）
- **Automated tests**: YES (Tests-after) — Wave 6 搭建 vitest + 补写核心测试
- **Framework**: vitest + @testing-library/react + Playwright (E2E)
- **Flow**: 先完成功能实现（Wave 1-5），Wave 6 搭建测试基础设施并补写测试

### QA Policy
Every task MUST include agent-executed QA scenarios.
Evidence saved to `.sisyphus/evidence/task-{N}-{scenario-slug}.{ext}`.

- **Frontend/UI**: Use Playwright — Navigate, interact, assert DOM, screenshot
- **TUI/CLI**: Use interactive_bash (tmux) — Run command, send keystrokes, validate output
- **API/Backend**: Use Bash (curl) — Send requests, assert status + response fields
- **Library/Module**: Use Bash (bun/node REPL) — Import, call functions, compare output

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Foundation — types, routing, shared UI, backend infra):
├── Task 1: 结构化简历 JSON Schema + TypeScript 类型定义 [quick]
├── Task 2: 嵌套路由系统 + 入口页骨架 [quick]
├── Task 3: 共享 UI 组件（Toggle, ProgressBar, FileUpload, ScoreCard） [visual-engineering]
├── Task 4: 后端文件上传端点 + 解析服务（mammoth + pdfjs-dist） [deep]
├── Task 5: 3 个专用 Agent Prompt（生成/优化/诊断） [unspecified-high]
├── Task 6: React 简历模板系统（4 套模板组件） [visual-engineering]
└── Task 7: 协作/自驾模式状态管理 + ChatPanel 扩展 [unspecified-high]

Wave 2 (Phase 1 MVP — AI 简历生成):
├── Task 8: 三选一卡片式入口页（完整 UI + 动效） [visual-engineering]
├── Task 9: 模板选择器组件 [visual-engineering]
├── Task 10: 对话式信息收集引擎（多轮动态提问） [deep]
├── Task 11: 实时简历渲染器（JSON→模板→预览） [deep]
├── Task 12: STAR/XYZ 自动重写 + 基础 ATS 评分引擎 [deep]
└── Task 13: 简历导出服务（PDF + DOCX） [unspecified-high]

Wave 3 (Phase 2 — AI 简历优化 + 双模式):
├── Task 14: 上传→解析→渲染流程 [unspecified-high]
├── Task 15: 五维度评分报告组件 [visual-engineering]
├── Task 16: 逐条优化交互界面 [deep]
├── Task 17: 协作/自驾模式 Toggle + 工具栏 [visual-engineering]
├── Task 18: 自驾模式自动执行 + 修改日志 [deep]
└── Task 19: 智能模式推荐（连续同意触发） [unspecified-high]

Wave 4 (Phase 3 — AI 简历诊断):
├── Task 20: 诊断输入界面（上传简历 + 粘贴 JD） [visual-engineering]
├── Task 21: JD 分析引擎（关键词提取 + 岗位画像） [deep]
├── Task 22: 匹配度雷达图组件 [visual-engineering]
├── Task 23: 技能差距矩阵 + 经历相关度组件 [visual-engineering]
├── Task 24: 综合诊断仪表盘 [visual-engineering]
├── Task 25: 诊断→优化流程衔接 [unspecified-high]
└── Task 26: 诊断报告 PDF 导出 [unspecified-high]

Wave 5 (Phase 4 — 高级功能):
├── Task 27: 多语言支持框架（i18n 中/英切换） [unspecified-high]
├── Task 28: 行业定制化模板 + 提问策略 [deep]
├── Task 29: 简历版本管理系统 [deep]
└── Task 30: 数据分析仪表盘（产品侧） [visual-engineering]

Wave 6 (测试基础设施 + 核心测试):
├── Task 31: vitest + testing-library 搭建 [quick]
├── Task 32: 后端 API 测试（upload/score/diagnose） [unspecified-high]
├── Task 33: 前端组件测试（入口页/模板/评分） [unspecified-high]
└── Task 34: Playwright E2E 测试（完整流程） [unspecified-high]

Wave FINAL (After ALL tasks — 4 parallel reviews, then user okay):
├── Task F1: Plan compliance audit (oracle)
├── Task F2: Code quality review (unspecified-high)
├── Task F3: Real manual QA (unspecified-high)
└── Task F4: Scope fidelity check (deep)
-> Present results -> Get explicit user okay

Critical Path: T1 → T4 → T8 → T10/T11 → T14 → T16 → T20/T21 → T24 → T27 → T31 → F1-F4 → user okay
Parallel Speedup: ~65% faster than sequential
Max Concurrent: 7 (Wave 1)
```

### Dependency Matrix

| Task | Depends On | Blocks | Wave |
|------|-----------|--------|------|
| 1 | — | 4,5,6,7,10,11,12,14,21 | 1 |
| 2 | — | 8,9,14,20 | 1 |
| 3 | — | 8,9,15,17,20,22,23,24 | 1 |
| 4 | 1 | 14,20 | 1 |
| 5 | 1 | 10,12,16,18,21 | 1 |
| 6 | 1 | 9,11 | 1 |
| 7 | 1 | 16,17,18,19 | 1 |
| 8 | 2,3 | — | 2 |
| 9 | 3,6 | 10 | 2 |
| 10 | 5,9 | — | 2 |
| 11 | 1,6 | 13 | 2 |
| 12 | 1,5 | 15,16 | 2 |
| 13 | 11 | 26 | 2 |
| 14 | 1,2,4 | 15,16 | 3 |
| 15 | 3,12,14 | 24 | 3 |
| 16 | 5,7,12,14 | — | 3 |
| 17 | 3,7 | 18,19 | 3 |
| 18 | 5,7,17 | — | 3 |
| 19 | 7,17 | — | 3 |
| 20 | 2,3,4 | 21,25 | 4 |
| 21 | 1,5 | 22,23,24 | 4 |
| 22 | 3,21 | 24 | 4 |
| 23 | 3,21 | 24 | 4 |
| 24 | 15,22,23 | 25,26 | 4 |
| 25 | 14,24 | — | 4 |
| 26 | 13,24 | — | 4 |
| 27 | ALL Phase 1-3 | 28 | 5 |
| 28 | 5,6,27 | — | 5 |
| 29 | 1,11 | — | 5 |
| 30 | ALL Phase 1-3 | — | 5 |
| 31 | — | 32,33,34 | 6 |
| 32 | 4,31 | — | 6 |
| 33 | 31 | — | 6 |
| 34 | 31 | — | 6 |

### Agent Dispatch Summary

- **Wave 1**: **7 tasks** — T1→`quick`, T2→`quick`, T3→`visual-engineering`, T4→`deep`, T5→`unspecified-high`, T6→`visual-engineering`, T7→`unspecified-high`
- **Wave 2**: **6 tasks** — T8→`visual-engineering`, T9→`visual-engineering`, T10→`deep`, T11→`deep`, T12→`deep`, T13→`unspecified-high`
- **Wave 3**: **6 tasks** — T14→`unspecified-high`, T15→`visual-engineering`, T16→`deep`, T17→`visual-engineering`, T18→`deep`, T19→`unspecified-high`
- **Wave 4**: **7 tasks** — T20→`visual-engineering`, T21→`deep`, T22→`visual-engineering`, T23→`visual-engineering`, T24→`visual-engineering`, T25→`unspecified-high`, T26→`unspecified-high`
- **Wave 5**: **4 tasks** — T27→`unspecified-high`, T28→`deep`, T29→`deep`, T30→`visual-engineering`
- **Wave 6**: **4 tasks** — T31→`quick`, T32→`unspecified-high`, T33→`unspecified-high`, T34→`unspecified-high`
- **FINAL**: **4 tasks** — F1→`oracle`, F2→`unspecified-high`, F3→`unspecified-high`, F4→`deep`

---

## TODOs

### Wave 1 — Foundation & Infrastructure

- [x] 1. 结构化简历 JSON Schema + TypeScript 类型定义

  **What to do**:
  - 在 `types/resume.ts` 中定义完整的简历结构化数据模型接口：
    - `ResumeData`: 顶层结构，包含 `meta`（模板ID、语言、版本号）、`personalInfo`、`summary`、`sections[]`
    - `ResumeSection`: 通用章节类型（education, experience, projects, skills, awards, volunteer）
    - `ResumeBullet`: 单条经历描述，含 `raw`（原始文字）、`rewritten`（STAR/XYZ 改写版）、`metrics[]`（量化数据）
    - `ResumeScore`: 五维度评分结构（ats, content, jobMatch, structure, language, overall）
    - `DiagnosisResult`: 诊断结果含 `radarData`, `skillGap`, `experienceCorrelation`
  - 在 `types.ts` 中扩展 `AgentId` 枚举，添加 `RESUME_GENERATOR`, `RESUME_OPTIMIZER`, `RESUME_DIAGNOSTICIAN`
  - 定义 `ResumeMode` 类型：`'copilot' | 'autopilot'`
  - 定义 `ResumeFeature` 类型：`'generate' | 'optimize' | 'diagnose'`
  - 为文件上传定义 `ParsedResumeResult` 接口（解析状态、原始文本、结构化数据、错误信息）

  **Must NOT do**:
  - 不定义任何 LaTeX 相关类型（数据模型完全脱离 LaTeX）
  - 不过度嵌套（保持 3 层以内：ResumeData → Section → Bullet）

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 纯类型定义，无复杂逻辑，单文件为主
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `frontend-ui-ux`: 无 UI 工作

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 2-7)
  - **Blocks**: Tasks 4, 5, 6, 7, 10, 11, 12, 14, 21
  - **Blocked By**: None

  **References**:

  **Pattern References**:
  - `types.ts:1-119` — 现有 AgentId 枚举、ChatMessage、ResumeState、UserProfile 类型定义，遵循相同命名风格
  - `constants.ts:1-30` — AGENTS_CONFIG 结构，了解现有 agent 配置模式

  **API/Type References**:
  - `doc/简历工坊优化升级研究方案.md:46-56` — 五维度评分体系定义（权重和维度名称）
  - `doc/简历工坊优化升级研究方案.md:345-407` — 诊断可视化数据结构需求（雷达图、技能矩阵、经历对照）

  **WHY Each Reference Matters**:
  - `types.ts` 确保新类型与现有类型风格一致，AgentId 枚举扩展不破坏现有代码
  - 设计文档中的评分体系定义了精确的权重和维度名，必须在类型中完全反映

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: TypeScript 编译验证
    Tool: Bash
    Preconditions: 项目已安装依赖
    Steps:
      1. 运行 `npx tsc --noEmit`
      2. 检查输出中无 types/resume.ts 相关错误
    Expected Result: 零类型错误
    Failure Indicators: 输出包含 "error TS" + "resume.ts"
    Evidence: .sisyphus/evidence/task-1-tsc-check.txt

  Scenario: 类型完整性验证
    Tool: Bash (node)
    Preconditions: types/resume.ts 已创建
    Steps:
      1. 用 grep 验证 ResumeData, ResumeSection, ResumeBullet, ResumeScore, DiagnosisResult 接口均已定义
      2. 验证 AgentId 枚举包含 RESUME_GENERATOR, RESUME_OPTIMIZER, RESUME_DIAGNOSTICIAN
      3. 验证 ResumeMode 和 ResumeFeature 类型已定义
    Expected Result: 所有接口和类型均存在
    Failure Indicators: grep 未找到预期类型名称
    Evidence: .sisyphus/evidence/task-1-type-completeness.txt
  ```

  **Commit**: YES
  - Message: `feat(resume): add structured JSON schema and TypeScript types`
  - Files: `types/resume.ts`, `types.ts`
  - Pre-commit: `npx tsc --noEmit`

- [x] 2. 嵌套路由系统 + 入口页骨架

  **What to do**:
  - 修改 `App.tsx` 路由配置：
    - 将 `/resume` 改为嵌套路由结构
    - `/resume` — 入口页（ResumeEntryPage）
    - `/resume/generate` — AI 简历生成（ResumeGeneratePage）
    - `/resume/optimize` — AI 简历优化（ResumeOptimizePage）
    - `/resume/diagnose` — AI 简历诊断（ResumeDiagnosePage）
  - 创建 `pages/ResumeEntryPage.tsx` 骨架组件（三个卡片占位，后续 Task 8 完善 UI）
  - 创建 `pages/ResumeGeneratePage.tsx` 骨架（空 ChatPanel + 右侧预览占位）
  - 创建 `pages/ResumeOptimizePage.tsx` 骨架
  - 创建 `pages/ResumeDiagnosePage.tsx` 骨架
  - 保留现有 `pages/ResumePage.tsx` 作为参考，但路由不再指向它
  - 侧边栏"简历工坊"链接改为指向 `/resume`（入口页）

  **Must NOT do**:
  - 不删除 ResumePage.tsx（保留作为参考）
  - 骨架页面不做复杂 UI（只是路由占位 + 基础布局）

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 路由配置 + 骨架组件创建，改动清晰
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 3-7)
  - **Blocks**: Tasks 8, 9, 14, 20
  - **Blocked By**: None

  **References**:

  **Pattern References**:
  - `App.tsx:1-302` — 现有路由配置（HashRouter + Routes），侧边栏结构，SidebarItem 组件模式
  - `pages/ResumePage.tsx:1-159` — 现有简历页面结构（ChatPanel 使用方式、mobileTabs 模式、状态管理模式）

  **WHY Each Reference Matters**:
  - `App.tsx` 的路由和侧边栏必须保持一致风格，嵌套路由需要正确集成
  - `ResumePage.tsx` 展示了 ChatPanel + rightContent 的集成方式，骨架页面应复用此模式

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 路由导航验证
    Tool: Playwright
    Preconditions: 开发服务器运行 (pnpm run dev)
    Steps:
      1. 打开 http://localhost:5173/#/resume
      2. 断言页面包含三个功能入口（文本匹配"从零开始"、"精准优化"、"全面诊断"或占位文本）
      3. 点击第一个入口，断言 URL 变为 /#/resume/generate
      4. 浏览器后退，断言回到 /#/resume
      5. 直接访问 /#/resume/optimize，断言页面渲染
      6. 直接访问 /#/resume/diagnose，断言页面渲染
    Expected Result: 所有 4 个路由均正常渲染，导航正确
    Failure Indicators: 404 页面或空白页面
    Evidence: .sisyphus/evidence/task-2-routing.png

  Scenario: 侧边栏导航验证
    Tool: Playwright
    Preconditions: 开发服务器运行
    Steps:
      1. 打开 http://localhost:5173
      2. 点击侧边栏"简历工坊"
      3. 断言 URL 为 /#/resume
      4. 断言侧边栏该项高亮
    Expected Result: 侧边栏导航到入口页
    Failure Indicators: URL 不正确或高亮状态错误
    Evidence: .sisyphus/evidence/task-2-sidebar.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add nested routing system and page skeletons`
  - Files: `App.tsx`, `pages/ResumeEntryPage.tsx`, `pages/ResumeGeneratePage.tsx`, `pages/ResumeOptimizePage.tsx`, `pages/ResumeDiagnosePage.tsx`
  - Pre-commit: `npx tsc --noEmit`

- [x] 3. 共享 UI 组件（Toggle, ProgressBar, FileUpload, ScoreCard）

  **What to do**:
  - 创建 `components/shared/` 目录，提取/创建以下可复用组件：
  - **Toggle.tsx**: 从 `App.tsx` SettingsModal 中提取 toggle switch 模式，封装为独立组件
    - Props: `checked`, `onChange`, `labelLeft`, `labelRight`, `iconLeft?`, `iconRight?`
    - 支持自定义颜色主题
  - **ProgressBar.tsx**: 带百分比标签的进度条
    - Props: `value` (0-100), `label?`, `color?`, `size?` ('sm'|'md'|'lg'), `animated?`
    - 支持渐变色和动画填充
  - **FileUpload.tsx**: 拖拽上传组件
    - Props: `accept` (MIME types), `maxSize` (bytes), `onUpload`, `onError`
    - 支持拖拽区域 + 点击选择
    - 显示文件名、大小、类型
    - 上传进度指示
    - 验证文件大小和类型（前端预验证）
  - **ScoreCard.tsx**: 评分卡片组件
    - Props: `score` (0-100), `label`, `color?`, `icon?`
    - 圆形或方形评分展示
  - 所有组件遵循现有 Tailwind 暗色主题，支持 dark mode

  **Must NOT do**:
  - 不引入外部 UI 库
  - 不做过度抽象（每个组件保持 < 150 行）

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: UI 组件开发，需要视觉设计能力
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: UI 组件设计和交互模式

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 2, 4-7)
  - **Blocks**: Tasks 8, 9, 15, 17, 20, 22, 23, 24
  - **Blocked By**: None

  **References**:

  **Pattern References**:
  - `App.tsx:180-220` — 现有 SettingsModal 中的 toggle switch 实现（两状态 div + 滑动指示器）
  - `components/ChatPanel.tsx:50-80` — 现有文件附件 UI（paperclip button + hidden input + file preview pill）
  - `components/JobRadar.tsx:1-全文` — 自定义 SVG 组件模式（props 驱动、Tailwind 类名）

  **External References**:
  - `tailwind.config.js` — 颜色 tokens（background, surface, border, accent）和动画定义

  **WHY Each Reference Matters**:
  - SettingsModal toggle 是现有模式，提取而非重写
  - ChatPanel file UI 展示了文件选择的基础交互，FileUpload 需要增强但保持风格一致
  - JobRadar 展示了自定义组件的 props 设计和 Tailwind 集成方式

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: Toggle 组件功能验证
    Tool: Playwright
    Preconditions: 创建一个包含 Toggle 的测试页面或 Storybook
    Steps:
      1. 渲染 Toggle 组件（默认 unchecked）
      2. 断言显示 labelLeft 文本
      3. 点击 Toggle
      4. 断言 checked 状态变为 true（视觉：指示器滑动到右侧）
    Expected Result: Toggle 正确切换状态
    Failure Indicators: 点击无反应或指示器不移动
    Evidence: .sisyphus/evidence/task-3-toggle.png

  Scenario: FileUpload 拖拽上传验证
    Tool: Playwright
    Preconditions: FileUpload 组件渲染在页面上
    Steps:
      1. 创建一个 .docx 测试文件
      2. 模拟拖拽文件到上传区域
      3. 断言文件名显示在预览区
      4. 尝试上传一个 >10MB 的文件
      5. 断言错误提示"文件过大"
    Expected Result: 有效文件被接受，过大文件被拒绝
    Failure Indicators: 拖拽无反应或大文件不报错
    Evidence: .sisyphus/evidence/task-3-fileupload.png

  Scenario: ProgressBar 渲染验证
    Tool: Playwright
    Preconditions: ProgressBar 组件渲染在页面上
    Steps:
      1. 渲染 ProgressBar value=68, label="ATS 兼容性"
      2. 断言进度条填充宽度约为 68%
      3. 断言标签文本包含 "ATS 兼容性" 和 "68%"
    Expected Result: 进度条正确渲染百分比和标签
    Failure Indicators: 宽度不正确或标签缺失
    Evidence: .sisyphus/evidence/task-3-progressbar.png
  ```

  **Commit**: YES
  - Message: `feat(ui): add shared components (Toggle, ProgressBar, FileUpload, ScoreCard)`
  - Files: `components/shared/Toggle.tsx`, `components/shared/ProgressBar.tsx`, `components/shared/FileUpload.tsx`, `components/shared/ScoreCard.tsx`
  - Pre-commit: `npx tsc --noEmit`

- [x] 4. 后端文件上传端点 + 解析服务（mammoth + pdfjs-dist + DOMPurify）

  **What to do**:
  - 安装依赖：`pnpm add mammoth pdfjs-dist dompurify`（若 Node 环境需要 `jsdom` + `dompurify`，使用 `isomorphic-dompurify`）
  - 创建 `server/resumeParser.js`：
    - `parseDocx(buffer)`: 使用 mammoth 将 .docx 转为 HTML，用 DOMPurify 消毒，再提取结构化数据
    - `parsePdf(buffer)`: 使用 pdfjs-dist 提取文本，配置 CMAP 支持中文
    - `parseResume(buffer, mimeType)`: 统一入口，根据 MIME 类型分发
    - `validateFile(buffer, originalName)`: 验证 magic bytes（PDF: %PDF, DOCX: PK ZIP）+ 文件大小限制 (10MB)
    - 解析超时保护：30 秒
    - 将解析后的纯文本转为结构化 JSON（基于常见简历结构启发式分段）
  - 在 `server/server.js` 中添加路由：
    - `POST /api/resume/upload` — 接收文件（multer 单文件），调用 parseResume，返回结构化 JSON
  - 错误处理：文件过大、格式不支持、解析失败、超时等

  **Must NOT do**:
  - **不使用 pdf-parse**（安全漏洞）
  - **不在主线程同步解析大文件**
  - **不直接返回 mammoth 原始 HTML**（必须 DOMPurify 消毒）
  - **不信任文件扩展名**（验证 magic bytes）
  - **不持久化上传文件**（解析后仅保留结构化数据）

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 涉及文件解析、安全防护、多库集成，逻辑复杂
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `frontend-ui-ux`: 纯后端任务

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1-3, 5-7)
  - **Blocks**: Tasks 14, 20
  - **Blocked By**: Task 1 (需要 ParsedResumeResult 类型定义)

  **References**:

  **Pattern References**:
  - `server/server.js:1-221` — Express 路由注册方式、multer 配置（`const upload = multer({ storage: multer.memoryStorage() })`）、错误处理中间件
  - `server/api.js:1-50` — 请求处理函数导出模式、session 获取方式

  **API/Type References**:
  - `types/resume.ts` (Task 1 output) — `ParsedResumeResult` 接口定义

  **External References**:
  - mammoth.js 官方文档: https://github.com/mwilliamson/mammoth.js — convertToHtml API
  - pdfjs-dist 官方文档: https://github.com/nickolasg/pdfjs-serverless 或 Mozilla pdfjs-dist — getDocument + getTextContent API
  - DOMPurify: https://github.com/cure53/DOMPurify — sanitize() API

  **WHY Each Reference Matters**:
  - `server.js` 展示了 multer 已配置的方式和路由注册模式，新端点必须匹配
  - mammoth 的 convertToHtml 返回含 `<script>` 的 HTML，DOMPurify 是必需安全层

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: DOCX 上传解析（Happy Path）
    Tool: Bash (curl)
    Preconditions: 服务器运行，准备一个测试 .docx 文件
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/upload -F "file=@test-resume.docx" -H "X-Session-Id: test-session"
      2. 断言响应状态 200
      3. 断言响应体包含 `parsed` 字段，且 `parsed.personalInfo` 非空
      4. 断言响应体不包含 `<script>` 标签（DOMPurify 已消毒）
    Expected Result: 200 + 结构化 JSON 数据
    Failure Indicators: 500 错误或响应包含原始 HTML 标签
    Evidence: .sisyphus/evidence/task-4-docx-upload.json

  Scenario: PDF 上传解析（中文内容）
    Tool: Bash (curl)
    Preconditions: 准备一个包含中文的测试 .pdf 文件
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/upload -F "file=@test-resume-cn.pdf" -H "X-Session-Id: test-session"
      2. 断言响应状态 200
      3. 断言响应体 parsed.rawText 包含中文字符（非乱码）
    Expected Result: 中文内容正确解析
    Failure Indicators: 乱码或空文本
    Evidence: .sisyphus/evidence/task-4-pdf-chinese.json

  Scenario: 无效文件拒绝
    Tool: Bash (curl)
    Preconditions: 准备一个 .exe 文件改名为 .pdf
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/upload -F "file=@fake.pdf" -H "X-Session-Id: test-session"
      2. 断言响应状态 400
      3. 断言响应体 error 包含 "Invalid file type"
    Expected Result: 400 + 清晰错误信息
    Failure Indicators: 200 成功或 500 内部错误
    Evidence: .sisyphus/evidence/task-4-invalid-file.json

  Scenario: 文件过大拒绝
    Tool: Bash (curl)
    Preconditions: 准备一个 >10MB 的文件
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/upload -F "file=@large-file.pdf" -H "X-Session-Id: test-session"
      2. 断言响应状态 413 或 400
      3. 断言错误信息包含 "too large" 或 "文件过大"
    Expected Result: 拒绝上传
    Failure Indicators: 接受上传或服务器崩溃
    Evidence: .sisyphus/evidence/task-4-large-file.json
  ```

  **Commit**: YES
  - Message: `feat(api): add file upload endpoint with mammoth + pdfjs-dist parsing`
  - Files: `server/resumeParser.js`, `server/server.js`, `package.json`
  - Pre-commit: `curl -s http://localhost:3001/api/resume/upload -F "file=@test.docx" | node -e "const d=require('fs').readFileSync('/dev/stdin','utf8');const j=JSON.parse(d);process.exit(j.parsed?0:1)"`

- [x] 5. 3 个专用 Agent Prompt（生成器/优化器/诊断师）

  **What to do**:
  - 修改 `server/agents.js`，添加 3 个新 agent prompt：
    - **resume_generator**: 对话式引导生成简历。遵循 Round 1-7 提问策略（基础信息→目标→教育→经历→项目→技能→收尾）。将用户口语化描述自动用 STAR/XYZ 重写为专业 Bullet Points。根据协作/自驾模式决定是否展示改写结果等待确认。输出格式为结构化 JSON（与 Task 1 类型匹配）。
    - **resume_optimizer**: 接收已解析的简历 JSON + 可选目标 JD。按五维度评分体系评估。生成按优先级排序的优化建议列表（高/中/低）。每条建议含：原文、建议修改、改进原因。根据模式决定是否自动执行修改。
    - **resume_diagnostician**: 接收简历 JSON + 目标 JD 文本。执行联合对比分析。输出结构化诊断数据（匹配度分数、技能差距列表、经历匹配度映射），供前端可视化组件消费。
  - 修改 `server/api.js`：
    - 为三个新 agent 添加 `getOptimalTemperature()` 和 `getOptimalMaxTokens()` 配置
    - resume_generator: temp 0.7, maxTokens 4096（需要创造性表达）
    - resume_optimizer: temp 0.3, maxTokens 4096（需要精确修改）
    - resume_diagnostician: temp 0.2, maxTokens 8192（需要详尽分析）
    - 在 `handleChatRequest()` 中添加上下文注入逻辑：注入当前简历 JSON + 目标 JD + 当前模式

  **Must NOT do**:
  - 不删除现有 resume_coach prompt（保持向后兼容）
  - Prompt 中不硬编码 JSON 结构（引用 schema 描述即可）
  - 不在 prompt 中放 API key 或敏感信息

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: Prompt 工程需要精心设计，涉及多个文件协调修改
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1-4, 6-7)
  - **Blocks**: Tasks 10, 12, 16, 18, 21
  - **Blocked By**: Task 1 (需要 ResumeData 类型结构作为 prompt 输出格式参考)

  **References**:

  **Pattern References**:
  - `server/agents.js:1-119` — 现有 agent prompt 定义模式（AGENT_PROMPTS 对象，每个 agent 一个长字符串 prompt）
  - `server/api.js:80-130` — getOptimalTemperature/getOptimalMaxTokens switch-case 模式，上下文注入逻辑

  **API/Type References**:
  - `doc/简历工坊优化升级研究方案.md:9-19` — STAR/XYZ/CAR/CARS/ATS 方法论矩阵（prompt 中需引用）
  - `doc/简历工坊优化升级研究方案.md:46-56` — 五维度评分标准定义
  - `doc/简历工坊优化升级研究方案.md:156-238` — AI 生成的多轮对话流程设计
  - `doc/简历工坊优化升级研究方案.md:285-307` — AI 优化的逐条建议格式
  - `doc/简历工坊优化升级研究方案.md:316-440` — AI 诊断的输入/输出格式

  **WHY Each Reference Matters**:
  - `agents.js` 是添加新 prompt 的唯一位置，必须遵循现有格式
  - `api.js` 的温度和 token 配置直接影响 AI 输出质量
  - 设计文档中的方法论和评分体系必须完整嵌入 prompt

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 生成器 Agent 响应验证
    Tool: Bash (curl)
    Preconditions: 服务器运行
    Steps:
      1. curl -X POST http://localhost:3001/api/chat -H "Content-Type: application/json" -H "X-Session-Id: test" -d '{"agentId":"resume_generator","message":"你好，我想创建一份简历","contextData":{}}'
      2. 读取 SSE 响应流
      3. 断言 AI 回复包含引导性问题（如询问姓名或联系方式）
    Expected Result: AI 以引导性提问开始对话
    Failure Indicators: AI 返回通用回复或错误
    Evidence: .sisyphus/evidence/task-5-generator-response.txt

  Scenario: 优化器 Agent 评分响应验证
    Tool: Bash (curl)
    Preconditions: 服务器运行
    Steps:
      1. 发送包含简历 JSON 的 contextData 到 resume_optimizer agent
      2. 断言 AI 回复包含评分数据或评估结构
    Expected Result: AI 返回包含评分维度的分析
    Failure Indicators: AI 不返回结构化评估
    Evidence: .sisyphus/evidence/task-5-optimizer-response.txt

  Scenario: 诊断师 Agent 对比分析验证
    Tool: Bash (curl)
    Preconditions: 服务器运行
    Steps:
      1. 发送简历 JSON + JD 文本到 resume_diagnostician agent
      2. 断言 AI 回复包含匹配度分析和差距识别
    Expected Result: AI 返回结构化的匹配分析
    Failure Indicators: AI 忽略 JD 或不做对比
    Evidence: .sisyphus/evidence/task-5-diagnostician-response.txt
  ```

  **Commit**: YES
  - Message: `feat(ai): add resume generator/optimizer/diagnostician agent prompts`
  - Files: `server/agents.js`, `server/api.js`
  - Pre-commit: `npx tsc --noEmit`

- [x] 6. React 简历模板系统（4 套模板组件）

  **What to do**:
  - 创建 `components/templates/` 目录
  - 创建 `components/templates/TemplateBase.tsx`: 通用模板接口和渲染框架
    - Props: `data: ResumeData`, `scale?`, `highlightSection?`（高亮最近修改的区域）
    - 提供 A4 纸张容器（210mm × 297mm）、缩放、打印样式
  - 创建 4 套模板组件，每套接收 `ResumeData` 渲染为 styled HTML：
    - `ClassicTemplate.tsx` — 经典专业风格（单栏、Times New Roman）
    - `ModernTemplate.tsx` — 现代简约风格（双色调、无衬线字体）
    - `TwoColumnTemplate.tsx` — 双栏创意风格（左侧栏技能/联系 + 右侧主体）
    - `AcademicTemplate.tsx` — 学术研究风格（适合学术CV）
  - 创建 `components/templates/index.ts` 导出模板注册表：
    - `TEMPLATE_REGISTRY: Record<TemplateId, { component, name, description, thumbnail }>`
  - 每个模板必须：
    - 纯 React + Tailwind（无外部 CSS 框架）
    - 响应 `highlightSection` prop（高亮动效）
    - 正确处理空值/可选字段
    - 适配 A4 纸张比例

  **Must NOT do**:
  - 不使用 LaTeX 渲染
  - 不引入外部模板引擎
  - 每个模板不超过 300 行

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 模板设计需要视觉排版能力
  - **Skills**: [`frontend-ui-ux`]
    - `frontend-ui-ux`: 简历排版和视觉设计

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1-5, 7)
  - **Blocks**: Tasks 9, 11
  - **Blocked By**: Task 1 (需要 ResumeData 类型)

  **References**:

  **Pattern References**:
  - `components/ResumeEditor.tsx:50-200` — 现有 A4 纸张容器实现（scale、zoom、paper dimensions），`parseLatexToData()` 展示了简历渲染的 section 结构
  - `tailwind.config.js` — 字体、颜色、动画定义

  **API/Type References**:
  - `types/resume.ts` (Task 1) — ResumeData, ResumeSection 接口
  - `doc/简历工坊优化升级研究方案.md:161-178` — 模板风格描述（经典专业、现代简约、双栏创意、学术研究）

  **WHY Each Reference Matters**:
  - `ResumeEditor.tsx` 展示了 A4 纸张渲染和缩放的实现方式，新模板系统应复用这些机制
  - 设计文档精确定义了 4 种模板风格名称和特征

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 模板渲染完整简历
    Tool: Playwright
    Preconditions: 模板组件可渲染，准备完整 ResumeData mock 数据
    Steps:
      1. 渲染 ClassicTemplate 并传入完整 ResumeData
      2. 断言姓名显示在页面顶部
      3. 断言至少有一个 "Experience" 或 "工作经历" section
      4. 断言 bullet points 正确渲染
      5. 截图对比 A4 纸张比例
    Expected Result: 完整简历正确渲染在 A4 容器中
    Failure Indicators: 内容溢出或布局错乱
    Evidence: .sisyphus/evidence/task-6-classic-template.png

  Scenario: 高亮动效验证
    Tool: Playwright
    Preconditions: 渲染模板并传入 highlightSection="experience"
    Steps:
      1. 渲染 ModernTemplate 并设 highlightSection="experience"
      2. 断言 experience section 有高亮样式（如背景色或边框）
      3. 等待 2 秒
      4. 断言高亮效果已消退（transition 结束）
    Expected Result: 高亮效果出现并自然消退
    Failure Indicators: 无高亮或高亮不消退
    Evidence: .sisyphus/evidence/task-6-highlight.png

  Scenario: 空数据优雅处理
    Tool: Playwright
    Preconditions: 传入 ResumeData 仅含 personalInfo，其他 sections 为空数组
    Steps:
      1. 渲染 TwoColumnTemplate 传入最小数据
      2. 断言页面不报错
      3. 断言姓名正常显示
      4. 断言空 sections 不渲染（或显示占位提示）
    Expected Result: 无报错，优雅降级
    Failure Indicators: React 报错或空白页面
    Evidence: .sisyphus/evidence/task-6-empty-data.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add React resume template system (4 templates)`
  - Files: `components/templates/TemplateBase.tsx`, `components/templates/ClassicTemplate.tsx`, `components/templates/ModernTemplate.tsx`, `components/templates/TwoColumnTemplate.tsx`, `components/templates/AcademicTemplate.tsx`, `components/templates/index.ts`
  - Pre-commit: `npx tsc --noEmit`

- [x] 7. 协作/自驾模式状态管理 + ChatPanel 扩展

  **What to do**:
  - 在 `services/llmService.ts` 中添加模式状态管理：
    - `getResumeMode(): ResumeMode` — 从 agentState 读取当前模式
    - `setResumeMode(mode: ResumeMode)` — 持久化到 agentState
    - `getConsecutiveAccepts(): number` — 读取连续同意计数
    - `incrementConsecutiveAccepts()` / `resetConsecutiveAccepts()`
    - `getSmartSwitchDismissals(): number` — 智能推荐被拒绝次数
    - `dismissSmartSwitch()` — 增加拒绝次数
  - 扩展 `components/ChatPanel.tsx` 以支持模式系统：
    - 新增 `mode` prop（ResumeMode）
    - 新增 `onModeChange` prop
    - 在自驾模式下，AI 消息气泡添加渐变色边框（视觉暗示）
    - 为消息组件添加 `autoApplied` 标记（自驾模式标记）
  - 扩展消息类型 `ChatMessage`：
    - 添加 `suggestion?: { original, rewritten, accepted? }` 字段
    - 添加 `autoApplied?: boolean` 字段

  **Must NOT do**:
  - 不引入外部状态管理库（保持 localStorage 模式）
  - 不修改 ChatPanel 的通用功能（只添加模式相关的 optional props）
  - 不实现 Toggle UI（那是 Task 17）

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 状态管理逻辑 + ChatPanel 组件扩展，涉及数据流设计
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1-6)
  - **Blocks**: Tasks 16, 17, 18, 19
  - **Blocked By**: Task 1 (需要 ResumeMode 类型)

  **References**:

  **Pattern References**:
  - `services/llmService.ts:350-407` — saveAgentState/loadAgentState 模式，clientMemory 对象结构
  - `components/ChatPanel.tsx:1-469` — 消息渲染、props 接口、样式模式

  **API/Type References**:
  - `types/resume.ts` (Task 1) — ResumeMode 类型定义
  - `doc/简历工坊优化升级研究方案.md:109-149` — 双模式交互规则、智能推荐触发条件

  **WHY Each Reference Matters**:
  - `llmService.ts` 的 agentState 是模式持久化的唯一机制，必须遵循现有保存/加载模式
  - ChatPanel 的 props 扩展必须向后兼容（不影响其他模块使用 ChatPanel）
  - 设计文档精确定义了模式推荐的触发条件（3次/5次/最多2次/拒绝2次停止）

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 模式状态持久化
    Tool: Bash (node)
    Preconditions: llmService 模块可导入
    Steps:
      1. 调用 setResumeMode('autopilot')
      2. 调用 getResumeMode()
      3. 断言返回 'autopilot'
      4. 模拟页面刷新（重新加载 agentState）
      5. 再次调用 getResumeMode()
      6. 断言仍然返回 'autopilot'
    Expected Result: 模式跨会话持久化
    Failure Indicators: 刷新后模式重置
    Evidence: .sisyphus/evidence/task-7-mode-persistence.txt

  Scenario: 连续同意计数
    Tool: Bash (node)
    Preconditions: llmService 模块可导入
    Steps:
      1. resetConsecutiveAccepts()
      2. incrementConsecutiveAccepts() × 3
      3. 断言 getConsecutiveAccepts() === 3
      4. resetConsecutiveAccepts()
      5. 断言 getConsecutiveAccepts() === 0
    Expected Result: 计数正确累加和重置
    Failure Indicators: 计数不准确
    Evidence: .sisyphus/evidence/task-7-accept-counter.txt
  ```

  **Commit**: YES
  - Message: `feat(resume): add co-pilot/auto-pilot mode state management and ChatPanel extensions`
  - Files: `services/llmService.ts`, `components/ChatPanel.tsx`, `types.ts`
  - Pre-commit: `npx tsc --noEmit`

### Wave 2 — Phase 1 MVP (AI 简历生成)

- [x] 8. 三选一卡片式入口页（完整 UI + 动效）

  **What to do**:
  - 完善 `pages/ResumeEntryPage.tsx`（Task 2 骨架基础上）：
    - 标题区域："欢迎来到 AI 简历工坊" + 副标题
    - 3 张功能卡片（AI 简历生成 / AI 简历优化 / AI 简历诊断）
    - 每张卡片包含：emoji 图标、功能名称、简短描述（1-2 句话）、适用人群说明、CTA 按钮
    - 卡片 Hover 动效：轻微上浮（translateY -4px）+ 阴影增强
    - 每张卡片用不同强调色区分但保持整体统一
    - 底部"智能推荐"入口：输入描述，AI 推荐适合的功能
    - 点击卡片或 CTA → navigate 到对应子路由
  - 响应式设计：
    - Desktop: 3 列并排
    - Tablet: 2+1 排列
    - Mobile: 单列堆叠
  - 遵循现有暗色主题风格

  **Must NOT do**:
  - 智能推荐入口只做 UI，不实现 AI 推荐逻辑（留给后续迭代）
  - 不做复杂动画（保持 Tailwind transition 级别）

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 纯 UI 组件，需要精心设计卡片布局和动效
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 9-13)
  - **Blocks**: —
  - **Blocked By**: Tasks 2, 3

  **References**:
  - `doc/简历工坊优化升级研究方案.md:64-101` — 入口页 ASCII wireframe、交互细节、用户心智模型
  - `pages/JobsPage.tsx` — JobCard 组件作为卡片模式参考（rounded-xl, hover effects）
  - `App.tsx:100-140` — SidebarItem 组件样式模式
  - `components/shared/` (Task 3) — 可能复用的共享组件

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 入口页完整渲染
    Tool: Playwright
    Preconditions: 开发服务器运行
    Steps:
      1. 打开 http://localhost:5173/#/resume
      2. 断言页面标题包含 "简历工坊" 或 "AI 简历"
      3. 断言存在 3 个功能卡片（选择器: [data-testid="entry-card"]）
      4. 断言第一张卡片包含 "从零开始" 或 "简历生成"
      5. 断言第二张卡片包含 "精准优化" 或 "简历优化"
      6. 断言第三张卡片包含 "全面诊断" 或 "简历诊断"
    Expected Result: 3 张卡片正确渲染
    Failure Indicators: 缺少卡片或文案错误
    Evidence: .sisyphus/evidence/task-8-entry-page.png

  Scenario: 卡片导航功能
    Tool: Playwright
    Steps:
      1. 点击 "AI 简历生成" 卡片
      2. 断言 URL 变为 /#/resume/generate
      3. 浏览器后退
      4. 点击 "AI 简历优化" 卡片
      5. 断言 URL 变为 /#/resume/optimize
    Expected Result: 卡片点击正确导航
    Evidence: .sisyphus/evidence/task-8-navigation.png

  Scenario: 移动端响应式
    Tool: Playwright
    Steps:
      1. 设置 viewport 为 375×812 (iPhone)
      2. 打开入口页
      3. 断言 3 张卡片垂直堆叠（非水平排列）
    Expected Result: 移动端单列布局
    Evidence: .sisyphus/evidence/task-8-mobile.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add card-based entry selection page with hover effects`
  - Files: `pages/ResumeEntryPage.tsx`

- [x] 9. 模板选择器组件

  **What to do**:
  - 创建 `components/TemplateSelector.tsx`：
    - 网格展示 4 套模板缩略图预览
    - 每个模板卡片：缩略图（小尺寸真实渲染）、模板名称、简短描述
    - 点击放大预览（模态或侧边展开）
    - 选中状态高亮（蓝色边框 + 对勾图标）
    - Props: `templates: TemplateRegistryEntry[]`, `selected: TemplateId`, `onSelect: (id) => void`
  - 集成到 `pages/ResumeGeneratePage.tsx`：
    - 生成流程第一步显示模板选择器
    - 选择后右侧切换为该模板的空白结构预览
    - 可后期切换模板

  **Must NOT do**:
  - 不做模板自定义编辑器（Phase 4 scope）
  - 缩略图不做截图，直接用小尺寸渲染（scale: 0.3）

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 8, 10-13)
  - **Blocks**: Task 10
  - **Blocked By**: Tasks 3, 6

  **References**:
  - `components/templates/index.ts` (Task 6) — TEMPLATE_REGISTRY 导出
  - `doc/简历工坊优化升级研究方案.md:161-184` — 模板选择 wireframe
  - `components/ResumeEditor.tsx:200-250` — 现有 A4 纸张缩放实现

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 模板选择器渲染
    Tool: Playwright
    Steps:
      1. 导航到 /#/resume/generate
      2. 断言显示 4 个模板缩略图
      3. 断言每个缩略图有名称标签
    Expected Result: 4 套模板正确展示
    Evidence: .sisyphus/evidence/task-9-selector.png

  Scenario: 选择模板
    Tool: Playwright
    Steps:
      1. 点击 "现代简约" 模板
      2. 断言该卡片有选中态（蓝色边框）
      3. 断言右侧预览区更新为 ModernTemplate 空白结构
    Expected Result: 选中态正确，右侧预览更新
    Evidence: .sisyphus/evidence/task-9-select.png
  ```

  **Commit**: YES (groups with Task 10)
  - Message: `feat(resume): add template selector with preview`
  - Files: `components/TemplateSelector.tsx`, `pages/ResumeGeneratePage.tsx`

- [x] 10. 对话式信息收集引擎（多轮动态提问）

  **What to do**:
  - 完善 `pages/ResumeGeneratePage.tsx` 的核心对话逻辑：
    - 对话流程管理器：跟踪当前收集阶段（Round 1-7）
    - Round 1: 基础信息（姓名、联系方式、邮箱）→ 更新 personalInfo
    - Round 2: 目标定位（目标岗位、期望行业）→ 更新 meta.targetPosition
    - Round 3: 教育背景 → 更新 sections[education]
    - Round 4: 工作/实习经历（核心多轮）→ AI 追问细节 → STAR/XYZ 重写 → 更新 sections[experience]
    - Round 5: 项目经历 → 类似 Round 4
    - Round 6: 技能清单 → AI 自动提取 + 用户补充
    - Round 7: 收尾（自我评价、获奖、志愿者）→ 生成 Professional Summary → 最终 ATS 检查
  - 每轮回复后：
    - 更新 ResumeData JSON
    - 右侧简历实时更新对应区域
    - 对应区域短暂高亮动效（通过 highlightSection prop）
  - AI 消息中嵌入快捷操作按钮：
    - "我没有实习经历" → 跳过并调整策略
    - "我还有更多经历" → 继续追问
  - 进度指示器：显示当前完成阶段（如步骤点）
  - 协作模式下：STAR/XYZ 改写后展示对比 → 用户确认/修改
  - 自驾模式下：直接更新简历

  **Must NOT do**:
  - 不做线性表单（必须是对话式）
  - 不硬编码提问内容（由 AI agent prompt 驱动）
  - 进度指示器不做太复杂（简单步骤点即可）

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 核心业务逻辑，涉及多轮对话状态管理、实时数据更新、模式切换
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 8, 9, 11-13)
  - **Blocks**: —
  - **Blocked By**: Tasks 5, 9

  **References**:
  - `doc/简历工坊优化升级研究方案.md:186-238` — 完整的 Round 1-7 对话流程设计
  - `pages/ResumePage.tsx:1-159` — 现有消息处理模式（handleSendMessage, setMessages, streaming）
  - `services/llmService.ts:100-200` — sendMessageToBackend 流式处理模式
  - `components/ChatPanel.tsx:300-400` — suggestions 快捷按钮渲染方式

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 完整生成流程
    Tool: Playwright
    Steps:
      1. 导航到 /#/resume/generate
      2. 选择一个模板
      3. AI 发出第一个问题（基础信息）
      4. 输入 "张三，邮箱 zhangsan@example.com，手机 13800138000"
      5. 断言右侧简历预览更新了姓名和联系方式
      6. AI 继续询问目标岗位
      7. 输入 "前端开发工程师"
      8. 断言右侧简历或标签更新了目标岗位信息
    Expected Result: 对话推进，简历实时更新
    Failure Indicators: 简历不更新或 AI 不推进到下一轮
    Evidence: .sisyphus/evidence/task-10-generation-flow.png

  Scenario: 跳过按钮功能
    Tool: Playwright
    Steps:
      1. 进入对话流程到 Round 4（工作经历）
      2. 断言显示跳过选项按钮
      3. 点击 "我没有实习经历" 按钮
      4. 断言 AI 调整策略继续下一个话题
    Expected Result: 跳过正确工作，流程继续
    Evidence: .sisyphus/evidence/task-10-skip-button.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add conversational info collection engine with multi-round dialog`
  - Files: `pages/ResumeGeneratePage.tsx`

- [x] 11. 实时简历渲染器（JSON→模板→预览）

  **What to do**:
  - 创建 `components/ResumePreview.tsx`：
    - 接收 `ResumeData` + `templateId` → 从 TEMPLATE_REGISTRY 获取模板组件 → 渲染
    - 支持缩放（Ctrl+滚轮）和拖拽平移（复用 ResumeEditor 的交互逻辑）
    - `highlightSection` prop 用于高亮最近修改的区域（CSS transition + 背景色闪烁）
    - A4 纸张容器，缩放比例自适应容器宽度
    - 支持"模板切换"：更改 templateId 实时切换模板
  - 集成到 ResumeGeneratePage：
    - 作为 ChatPanel 的 `rightContent`
    - 每次 ResumeData 更新 → 重新渲染 → 高亮更新区域
  - 移动端：通过 mobileTabs 切换到预览 tab

  **Must NOT do**:
  - 不使用 LaTeX 渲染（纯 React 模板渲染）
  - 不在预览组件中做编辑功能（只读预览，编辑通过对话完成）

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 需要复用现有缩放/拖拽逻辑 + 新增高亮机制 + 模板动态加载
  - **Skills**: [`frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 8-10, 12-13)
  - **Blocks**: Task 13
  - **Blocked By**: Tasks 1, 6

  **References**:
  - `components/ResumeEditor.tsx:100-360` — 现有缩放/拖拽/A4 纸张实现（zoom, pan, containerRef, wheelHandler, mouseMove handler）
  - `components/templates/` (Task 6) — TEMPLATE_REGISTRY, TemplateBase

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: JSON 数据实时渲染
    Tool: Playwright
    Steps:
      1. 渲染 ResumePreview 传入完整 ResumeData + templateId="classic"
      2. 断言简历内容正确显示（姓名、经历等）
      3. 更新 ResumeData（添加一条经历）
      4. 断言新经历在预览中出现
      5. 断言新区域有高亮闪烁效果
    Expected Result: 数据变更实时反映在预览中
    Evidence: .sisyphus/evidence/task-11-live-render.png

  Scenario: 模板切换
    Tool: Playwright
    Steps:
      1. 渲染 ResumePreview 用 templateId="classic"
      2. 切换 templateId 为 "modern"
      3. 断言布局变化（如字体、颜色方案改变）
      4. 断言数据内容不变
    Expected Result: 模板切换不丢失数据
    Evidence: .sisyphus/evidence/task-11-template-switch.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add real-time resume preview renderer`
  - Files: `components/ResumePreview.tsx`

- [x] 12. STAR/XYZ 自动重写 + 基础 ATS 评分引擎

  **What to do**:
  - 创建 `server/scoringEngine.js`：
    - **ATS 评分模块** (25%): 检查格式合规度（标准章节标题、日期格式统一、强动词开头）、关键词覆盖率（与目标 JD 对比，TF-IDF 匹配）
    - **内容影响力评分** (25%): STAR/XYZ 使用率、量化数据比例、强动词使用率
    - **岗位匹配度评分** (20%): 技能关键词匹配、经验年限匹配、资质匹配
    - **结构与排版评分** (15%): 章节完整性、信息层次清晰度、长度合理性
    - **语言质量评分** (15%): 语法（基础规则）、简洁度（单句长度）、无冗余词检测
    - `scoreResume(resumeData, targetJD?)`: 返回 ResumeScore
  - 添加 API 端点 `POST /api/resume/score`：
    - 接收 resumeData JSON + 可选 JD 文本
    - 调用 scoringEngine 返回评分结果
  - 在 `server/agents.js` 的 resume_generator prompt 中强化 STAR/XYZ 重写指令：
    - 明确 XYZ 格式："Accomplished [X] as measured by [Y], by doing [Z]"
    - 明确强动词列表：Led, Developed, Optimized, Launched, Achieved, Reduced, Increased
    - 要求 AI 在回复中返回 `<rewrite>` 标记对比原文和改写版

  **Must NOT do**:
  - 评分不声称是真实 ATS 系统分数（明确是估算）
  - 不做复杂 NLP（基于规则和关键词匹配即可）
  - TF-IDF 用简单实现，不引入 NLP 库

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 评分算法设计，需要理解方法论并实现多维度评估逻辑
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 8-11, 13)
  - **Blocks**: Tasks 15, 16
  - **Blocked By**: Tasks 1, 5

  **References**:
  - `doc/简历工坊优化升级研究方案.md:9-56` — 方法论矩阵 + 评分体系完整定义
  - `doc/简历工坊优化升级研究方案.md:26-44` — ATS 合规标准（格式/关键词/内容）
  - `server/agents.js:30-60` — 现有 resume_coach prompt 中的 STAR/XYZ 提及方式
  - `types/resume.ts` (Task 1) — ResumeScore 接口

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 评分 API 返回完整五维度评分
    Tool: Bash (curl)
    Steps:
      1. POST /api/resume/score 发送一份完整 ResumeData JSON
      2. 断言响应 200
      3. 断言响应包含 ats, content, jobMatch, structure, language, overall 字段
      4. 断言每个维度分数在 0-100 之间
      5. 断言 overall 约等于加权平均
    Expected Result: 五维度评分全部返回且合理
    Evidence: .sisyphus/evidence/task-12-scoring.json

  Scenario: JD 匹配度评分变化
    Tool: Bash (curl)
    Steps:
      1. POST /api/resume/score 发送简历（前端开发经历）+ JD（前端岗位）
      2. 记录 jobMatch 分数 A
      3. POST /api/resume/score 发送相同简历 + JD（后端岗位）
      4. 记录 jobMatch 分数 B
      5. 断言 A > B（匹配度应高于不匹配的）
    Expected Result: 匹配的 JD 评分更高
    Evidence: .sisyphus/evidence/task-12-jd-match.json
  ```

  **Commit**: YES
  - Message: `feat(resume): add STAR/XYZ rewriting engine and 5-dimension ATS scoring`
  - Files: `server/scoringEngine.js`, `server/server.js`, `server/agents.js`

- [x] 13. 简历导出服务（PDF + DOCX）

  **What to do**:
  - 创建 `services/exportService.ts`：
    - `exportToPdf(resumeData, templateId)`: 将 ResumePreview 渲染为 PDF
      - 使用现有 html2pdf.js CDN 方式（复用 ResumeEditor 的导出逻辑）
      - 改为渲染 React 模板而非 LaTeX HTML
    - `exportToDocx(resumeData)`: 将 ResumeData JSON 转为 .docx 文件
      - 安装 `docx` 库（`pnpm add docx`）
      - 用 docx 库的 API 生成格式化 Word 文档
    - 两种导出都生成文件名：`{name}_resume_{date}.{ext}`
  - 在 ResumePreview 或工具栏中添加导出按钮（📥 PDF / 📥 DOCX）
  - 导出时显示加载状态

  **Must NOT do**:
  - PDF 导出不使用后端（继续用前端 html2pdf CDN）
  - DOCX 导出不追求与 Word 完全一致（结构正确即可）

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 涉及两种导出格式，需要 html2pdf 和 docx 库的使用
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 8-12)
  - **Blocks**: Task 26
  - **Blocked By**: Task 11

  **References**:
  - `components/ResumeEditor.tsx:280-360` — 现有 html2pdf CDN 加载和导出逻辑
  - `types/html2pdf.d.ts` — html2pdf 类型声明
  - https://github.com/dolanmiu/docx — docx 库官方文档

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: PDF 导出
    Tool: Playwright
    Steps:
      1. 在 ResumeGeneratePage 中有一份完整简历
      2. 点击 "导出 PDF" 按钮
      3. 断言浏览器触发下载
      4. 断言下载文件为 .pdf 格式
    Expected Result: PDF 文件下载成功
    Evidence: .sisyphus/evidence/task-13-pdf-export.png

  Scenario: DOCX 导出
    Tool: Playwright
    Steps:
      1. 点击 "导出 DOCX" 按钮
      2. 断言浏览器触发下载
      3. 断言下载文件为 .docx 格式
    Expected Result: DOCX 文件下载成功
    Evidence: .sisyphus/evidence/task-13-docx-export.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add PDF and DOCX export service`
  - Files: `services/exportService.ts`, `package.json`

### Wave 3 — Phase 2 (AI 简历优化 + 双模式)

- [x] 14. Upload → Parse → Render 优化流程页面

  **What to do**:
  - 实现 `pages/ResumeOptimizePage.tsx`：上传简历 → 调用 `/api/resume/upload` → 解析进度动画 → 右侧渲染解析结果
  - 复用 Wave 1 的 FileUpload 组件，添加拖拽上传交互
  - 解析完成后，将解析结果（ResumeData JSON）传给 ResumePreview 组件渲染到右侧
  - 解析失败时（如扫描版 PDF），AI 在聊天区提示并建议上传 Word 版本
  - 左侧使用 ChatPanel（传入 mode 相关 props），右侧使用 ResumePreview
  - 上传成功后自动触发评分请求 → 进入 Task 15 的评分报告

  **Must NOT do**:
  - 不要在主线程执行 PDF 解析（后端已用 Worker）
  - 不要直接渲染 mammoth 输出（后端已 DOMPurify 消毒）
  - 不要硬编码文件大小限制（从配置读取）

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 涉及文件上传交互、状态管理、错误处理，复杂度中高
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `playwright`: 此任务是实现，不是 E2E 测试

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T15, T17)
  - **Parallel Group**: Wave 3
  - **Blocks**: T16 (needs rendered resume to show item-by-item review)
  - **Blocked By**: T4 (upload endpoint), T11 (ResumePreview component)

  **References**:

  **Pattern References**:
  - `components/ChatPanel.tsx` — 左右布局 + rightContent prop，复用相同布局结构
  - `components/ResumePreview.tsx`（T11 产出）— 用于右侧渲染解析后的简历

  **API/Type References**:
  - `types/resume.ts:ResumeData` — 解析结果的 JSON 结构
  - `server/api.js:POST /api/resume/upload`（T4 产出）— 文件上传端点

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` 5.1-5.2 节 — 上传与解析流程

  **WHY Each Reference Matters**:
  - ChatPanel 的 rightContent 模式是本页的布局基础
  - ResumePreview 组件是右侧渲染的核心，必须了解其 props 接口
  - 上传端点的请求/响应格式决定前端状态管理逻辑

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 上传 .docx 文件并渲染
    Tool: Playwright
    Preconditions: 应用运行于 http://localhost:5173, 测试文件 test.docx 存在
    Steps:
      1. 导航到 /resume/optimize
      2. 点击 FileUpload 区域或拖拽 test.docx 到上传区
      3. 等待解析进度动画显示（selector: `.progress-bar` 或类似）
      4. 断言右侧 ResumePreview 区域出现解析后的简历内容（selector: `[data-testid="resume-preview"]`）
      5. 断言左侧聊天区显示解析成功消息
    Expected Result: .docx 文件上传 → 解析 → 右侧渲染完整简历内容
    Failure Indicators: 上传请求 4xx/5xx, 右侧空白, 解析进度卡住
    Evidence: .sisyphus/evidence/task-14-docx-upload.png

  Scenario: 上传无效文件格式
    Tool: Playwright
    Preconditions: 准备一个 .txt 文件
    Steps:
      1. 导航到 /resume/optimize
      2. 上传 test.txt 文件
      3. 断言 FileUpload 组件显示错误提示（"仅支持 .docx 和 .pdf 格式"）
    Expected Result: 拒绝上传，友好错误提示
    Evidence: .sisyphus/evidence/task-14-invalid-file.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add upload→parse→render optimization flow`
  - Files: `pages/ResumeOptimizePage.tsx`

- [x] 15. 五维度评分报告组件

  **What to do**:
  - 创建 `components/ScoreReport.tsx`：接收评分数据，渲染五维度评分报告
  - 五维度：ATS 兼容性、内容影响力、岗位匹配度、结构与排版、语言质量
  - 顶部显示综合评分（百分比 + 进度条 + 数字分数）
  - 每个维度单独进度条 + 百分比分数
  - 底部显示优化建议总数，按优先级分组（🔴 高 / 🟡 中 / 🟢 低）
  - 添加"开始逐条优化 →"按钮，点击后进入 Task 16 的逐条优化流程
  - 创建 `/api/resume/score` 后端端点，接收 ResumeData JSON，调用 AI 生成评分
  - 评分引擎使用 `server/scoringEngine.js`（T12 产出）进行基础 ATS 评分 + AI 补充维度评分

  **Must NOT do**:
  - 不要硬编码评分结果（必须从 AI + 规则引擎计算）
  - 不要在前端直接计算评分（后端统一处理）
  - 不要省略任何维度

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 评分报告是高度视觉化的组件，需要精确的进度条、颜色编码、布局
  - **Skills**: []
  - **Skills Evaluated but Omitted**:
    - `playwright`: 实现阶段，不是测试

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T14, T17)
  - **Parallel Group**: Wave 3
  - **Blocks**: T16 (评分报告是逐条优化的入口)
  - **Blocked By**: T12 (scoring engine), T3 (ScoreCard shared component)

  **References**:

  **Pattern References**:
  - `components/shared/ScoreCard.tsx`（T3 产出）— 单维度评分卡片组件，在这里组合使用
  - `components/shared/ProgressBar.tsx`（T3 产出）— 进度条组件

  **API/Type References**:
  - `types/resume.ts:ScoreReport` — 评分报告数据结构
  - `server/scoringEngine.js`（T12 产出）— 评分引擎 API

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` 5.3 节 — 优化报告呈现的 wireframe（综合评分、五维度、优化建议统计）

  **WHY Each Reference Matters**:
  - ScoreCard 和 ProgressBar 是构建评分报告的基础 UI 原子
  - 设计文档 wireframe 是用户期望的视觉标准

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 评分报告正确渲染
    Tool: Playwright
    Preconditions: 已上传并解析简历（T14 流程完成）
    Steps:
      1. 上传测试简历并等待解析完成
      2. 断言左侧出现评分报告区域（selector: `[data-testid="score-report"]`）
      3. 断言综合评分数字可见（如 "68/100"）
      4. 断言 5 个维度进度条均可见（ATS、内容影响力、岗位匹配度、结构与排版、语言质量）
      5. 断言优化建议统计显示（🔴 高优先 N 条 / 🟡 中优先 N 条 / 🟢 低优先 N 条）
      6. 断言"开始逐条优化"按钮可见且可点击
    Expected Result: 完整五维度评分报告渲染，所有元素可见
    Failure Indicators: 分数显示 NaN, 进度条不渲染, 维度缺失
    Evidence: .sisyphus/evidence/task-15-score-report.png

  Scenario: 评分 API 返回正确结构
    Tool: Bash (curl)
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/score -H "Content-Type: application/json" -d '{"resumeData": {...test data...}}'
      2. 断言 HTTP 200
      3. 断言 response 包含 overallScore (number), dimensions (array of 5), suggestions (array)
    Expected Result: API 返回完整评分结构
    Evidence: .sisyphus/evidence/task-15-score-api.txt
  ```

  **Commit**: YES
  - Message: `feat(resume): add 5-dimension score report component and API endpoint`
  - Files: `components/ScoreReport.tsx`, `server/api.js`

- [ ] 16. 逐条优化交互

  **What to do**:
  - 在优化页面实现逐条优化流程：评分报告点击"开始逐条优化"后，AI 按优先级逐条展示建议
  - 每条建议展示：优先级标签（🔴/🟡/🟢）、当前内容、建议修改内容、操作按钮
  - 三个操作按钮：[✅ 采纳修改] [✏️ 我来改] [⏭️ 跳过]
  - 采纳修改：自动更新右侧简历对应区域，区域短暂高亮
  - 我来改：展开内联编辑器，用户手动修改后确认
  - 跳过：进入下一条建议
  - 所有建议处理完毕后，显示优化汇总（采纳/手改/跳过的统计）
  - 协作模式下：如上所述逐条确认
  - 自驾模式下：参见 T18

  **Must NOT do**:
  - 不要一次性显示所有建议（必须逐条展示）
  - 不要丢失用户的"我来改"编辑内容
  - 不要在跳过时修改简历数据

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 复杂的状态机逻辑（当前建议索引、操作类型、简历数据同步更新、高亮动效）
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential (after T14 + T15)
  - **Blocks**: T18 (自驾模式依赖逐条优化的数据流)
  - **Blocked By**: T14 (需要已渲染的简历), T15 (需要评分报告和建议列表)

  **References**:

  **Pattern References**:
  - `components/ChatPanel.tsx:rightContent` — 对话区操作按钮的嵌入方式
  - `components/ResumePreview.tsx`（T11 产出）— 需要理解如何局部更新和高亮

  **API/Type References**:
  - `types/resume.ts:OptimizationSuggestion` — 建议数据结构（priority, original, suggested, section, itemIndex）

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` 5.4 节 — 逐条优化交互的 wireframe 和三按钮操作

  **WHY Each Reference Matters**:
  - 设计文档 5.4 节是交互设计的唯一标准，三按钮行为不可更改
  - ResumePreview 的局部更新 API 决定了"采纳修改"的实现方式

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 逐条优化 — 采纳修改
    Tool: Playwright
    Preconditions: 已上传简历，评分报告已生成
    Steps:
      1. 点击"开始逐条优化"按钮
      2. 断言第一条建议显示（含优先级标签、当前内容、建议修改）
      3. 点击"✅ 采纳修改"按钮
      4. 断言右侧简历对应区域内容已更新为建议内容
      5. 断言更新区域短暂高亮动效（CSS transition）
      6. 断言自动显示下一条建议
    Expected Result: 采纳后简历实时更新，进入下一条
    Evidence: .sisyphus/evidence/task-16-accept-suggestion.png

  Scenario: 逐条优化 — 跳过
    Tool: Playwright
    Steps:
      1. 在任意建议上点击"⏭️ 跳过"
      2. 断言右侧简历内容未变化
      3. 断言进入下一条建议
    Expected Result: 跳过不修改简历
    Evidence: .sisyphus/evidence/task-16-skip-suggestion.png

  Scenario: 优化完成 — 汇总统计
    Tool: Playwright
    Steps:
      1. 处理完所有建议（采纳若干、跳过若干）
      2. 断言显示优化汇总（采纳 N 条 / 手改 N 条 / 跳过 N 条）
    Expected Result: 汇总统计正确
    Evidence: .sisyphus/evidence/task-16-summary.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add item-by-item optimization interaction with accept/edit/skip`
  - Files: `pages/ResumeOptimizePage.tsx`, `components/SuggestionCard.tsx`

- [x] 17. Co-pilot / Auto-pilot 模式 Toggle + Toolbar

  **What to do**:
  - 创建 `components/ModeToggle.tsx`：双模式切换组件（协作模式 ⟷ 自驾模式）
  - 使用 Toggle 组件（T3 产出），左标签"协作"、右标签"自驾"
  - 切换时显示确认提示（"切换到自驾模式后，AI 将自动执行所有建议。确定？"）
  - 集成到 ChatPanel 顶部工具栏区域
  - 模式切换影响 T16 逐条优化行为：协作模式逐条确认 vs 自驾模式自动执行
  - 从 `services/llmService.ts` 的 mode state（T7 产出）读取/更新模式

  **Must NOT do**:
  - 不要在没有确认的情况下切换到自驾模式（需要用户确认）
  - 不要影响正在进行的优化流程中间切换（应提示先完成当前操作）

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: UI 组件简单，主要是 Toggle 复用 + 状态绑定
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T14, T15)
  - **Parallel Group**: Wave 3
  - **Blocks**: T18 (自驾模式需要 Toggle 来激活), T19 (智能推荐需要模式状态)
  - **Blocked By**: T3 (Toggle 组件), T7 (mode state management)

  **References**:

  **Pattern References**:
  - `components/shared/Toggle.tsx`（T3 产出）— Toggle 组件
  - `services/llmService.ts`（T7 产出）— mode state (copilot/autopilot)

  **API/Type References**:
  - `types.ts:ResumeMode`（T7 产出）— 'copilot' | 'autopilot' union type

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` 第七节交互架构图 — 模式切换位置

  **WHY Each Reference Matters**:
  - Toggle 组件的 props 接口决定 ModeToggle 的实现方式
  - llmService 的 mode state 是全局状态源，ModeToggle 必须读写它

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 模式切换 — 协作→自驾
    Tool: Playwright
    Steps:
      1. 导航到 /resume/optimize
      2. 断言默认模式为"协作"（selector: `[data-testid="mode-toggle"]` 状态）
      3. 点击 Toggle 切换到"自驾"
      4. 断言确认弹窗出现（"切换到自驾模式...确定？"）
      5. 点击确认
      6. 断言模式已切换为"自驾"
    Expected Result: 切换成功，需用户确认
    Evidence: .sisyphus/evidence/task-17-mode-switch.png

  Scenario: 模式切换 — 取消切换
    Tool: Playwright
    Steps:
      1. 点击 Toggle 切换
      2. 在确认弹窗点击"取消"
      3. 断言模式未改变（仍为"协作"）
    Expected Result: 取消后模式不变
    Evidence: .sisyphus/evidence/task-17-mode-cancel.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add co-pilot/auto-pilot mode toggle with confirmation`
  - Files: `components/ModeToggle.tsx`

- [x] 18. Auto-pilot 自动执行 + 修改日志

  **What to do**:
  - 扩展 T16 的逐条优化流程，在自驾模式下：
    - AI 自动执行所有优化建议（不等待用户确认）
    - 左侧聊天区实时列出每条修改日志（"已修改：工作经历第 1 条 → STAR 重写"）
    - 右侧简历逐步更新，每次修改对应区域高亮
  - 修改日志组件 `components/ModificationLog.tsx`：显示所有自动执行的修改，每条可点击展开查看原始/修改对比
  - 自动执行完毕后显示汇总（与 T16 相同格式，但全部为"自动采纳"）
  - 用户可在日志中点击"撤销"任意一条修改

  **Must NOT do**:
  - 不要在自驾模式下完全无反馈（必须有实时日志）
  - 不要丢失撤销能力（每条修改必须可回退）
  - 不要一次性全部修改（应逐条执行并逐条显示日志，有动效节奏）

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 涉及异步逐条执行、实时日志流、撤销栈、动效编排
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential (after T16, T17)
  - **Blocks**: T19 (智能推荐基于自驾模式的行为)
  - **Blocked By**: T16 (逐条优化逻辑), T17 (模式 Toggle)

  **References**:

  **Pattern References**:
  - T16 的逐条优化流程 — 自驾模式是协作模式的自动化版本
  - `components/ChatPanel.tsx` — 消息流式显示模式，修改日志复用类似的消息流 UI

  **API/Type References**:
  - `types/resume.ts:ModificationLogEntry` — 修改日志条目数据结构

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` 5.4 节 — "自驾模式行为：AI 自动执行全部修改，对话区列出修改日志供用户回顾"

  **WHY Each Reference Matters**:
  - T16 的建议处理逻辑是自驾模式的基础，自驾模式只是自动调用"采纳"
  - 设计文档明确了日志格式和用户可回顾的要求

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 自驾模式自动执行全部建议
    Tool: Playwright
    Preconditions: 已上传简历，评分完成，模式切换为"自驾"
    Steps:
      1. 切换到自驾模式
      2. 点击"开始逐条优化"
      3. 等待自动执行完成（每条建议间有短暂延迟）
      4. 断言左侧聊天区显示修改日志（多条"已修改：..."消息）
      5. 断言右侧简历已更新所有建议的内容
      6. 断言显示自动执行汇总
    Expected Result: AI 自动处理所有建议，日志实时更新
    Evidence: .sisyphus/evidence/task-18-autopilot-execution.png

  Scenario: 撤销单条自动修改
    Tool: Playwright
    Steps:
      1. 自驾模式执行完毕后
      2. 在修改日志中找到某条修改，点击"撤销"
      3. 断言右侧简历对应区域恢复为原始内容
      4. 断言日志中该条标记为"已撤销"
    Expected Result: 单条修改可撤销，简历恢复
    Evidence: .sisyphus/evidence/task-18-undo-modification.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add auto-pilot execution with modification log and undo`
  - Files: `components/ModificationLog.tsx`, `pages/ResumeOptimizePage.tsx`

- [x] 19. 智能模式推荐（连续同意触发）

  **What to do**:
  - 在协作模式下，追踪用户连续"采纳修改"次数
  - 当连续采纳 ≥ 3 次时，触发智能推荐提示："你已连续接受 3 条建议，要切换到自驾模式自动完成剩余优化吗？"
  - 用户接受 → 自动切换到自驾模式（跳过确认弹窗）
  - 用户拒绝 → 关闭提示，继续协作模式，重置计数器
  - 推荐提示样式：轻量 toast/banner，不阻断当前流程
  - 每次"跳过"或"我来改"重置连续计数器

  **Must NOT do**:
  - 不要在每次采纳后都弹提示（必须达到阈值 3 次连续）
  - 不要使用模态弹窗阻断流程（用 toast/banner）
  - 不要在自驾模式下触发此功能

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 简单的计数器逻辑 + toast 提示，复杂度低
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential (after T18)
  - **Blocks**: None
  - **Blocked By**: T16 (依赖逐条优化的操作追踪), T17 (依赖模式切换功能), T18 (依赖自驾模式)

  **References**:

  **Pattern References**:
  - T16 逐条优化流程 — 在"采纳修改"回调中加入计数逻辑
  - T17 ModeToggle — 调用模式切换时跳过确认弹窗的特殊路径

  **API/Type References**:
  - `services/llmService.ts:setMode`（T7 产出）— 模式切换 API

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` Phase 2 — "智能模式推荐（连续同意触发）"

  **WHY Each Reference Matters**:
  - T16 的"采纳"回调是计数触发点
  - T17 的模式切换需支持"跳过确认"的内部调用路径

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 连续采纳 3 次触发推荐
    Tool: Playwright
    Preconditions: 协作模式，评分报告有 4+ 条建议
    Steps:
      1. 开始逐条优化
      2. 连续点击"✅ 采纳修改"3 次
      3. 断言出现 toast/banner 推荐提示（text contains "切换到自驾模式"）
      4. 点击"接受"
      5. 断言模式自动切换为"自驾"
      6. 断言剩余建议自动执行
    Expected Result: 3 次连续采纳后触发推荐，接受后切换模式
    Evidence: .sisyphus/evidence/task-19-smart-recommend.png

  Scenario: 中间跳过重置计数
    Tool: Playwright
    Steps:
      1. 采纳 2 次 → 跳过 1 次 → 采纳 2 次
      2. 断言未触发推荐提示（因为跳过重置了计数器）
    Expected Result: 非连续采纳不触发推荐
    Evidence: .sisyphus/evidence/task-19-reset-counter.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add smart mode recommendation on consecutive accepts`
  - Files: `pages/ResumeOptimizePage.tsx`

### Wave 4 — Phase 3 (AI 简历诊断 + 可视化)

- [ ] 20. 诊断输入页面（上传简历 + JD 输入）

  **What to do**:
  - 实现 `pages/ResumeDiagnosePage.tsx`：两步输入界面
  - Step 1: 上传简历（复用 FileUpload 组件，支持 .docx / .pdf）
  - Step 2: 文本域输入目标岗位 JD（粘贴岗位描述）
  - "🔍 开始诊断"按钮，两步都完成后可点击
  - 点击后调用 `/api/resume/diagnose` 端点，传入解析后的简历数据 + JD 文本
  - 诊断期间显示加载动画（"AI 正在分析你的简历与岗位匹配度..."）
  - 诊断完成后进入 Task 21-24 的可视化报告

  **Must NOT do**:
  - 不要允许只上传简历不填 JD 就开始诊断（两步都必须完成）
  - 不要重复实现文件上传逻辑（复用 T4 的端点和 T3 的 FileUpload 组件）

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 涉及多步表单、文件上传、API 调用、加载状态管理
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T21, T22, T23)
  - **Parallel Group**: Wave 4
  - **Blocks**: T24 (综合仪表盘依赖完整诊断结果)
  - **Blocked By**: T4 (upload endpoint), T5 (diagnostician agent prompt)

  **References**:

  **Pattern References**:
  - `components/shared/FileUpload.tsx`（T3 产出）— 文件上传组件
  - `pages/ResumeOptimizePage.tsx`（T14 产出）— 上传+解析流程的参考实现

  **API/Type References**:
  - `types/resume.ts:DiagnosisInput` — {resumeData: ResumeData, jobDescription: string}
  - `types/resume.ts:DiagnosisReport` — 诊断结果数据结构

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` 6.2 节 — 输入界面 wireframe

  **WHY Each Reference Matters**:
  - T14 的上传流程是本页前半部分的参考
  - 设计文档 6.2 节 wireframe 定义了两步输入的确切布局

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 完整诊断输入流程
    Tool: Playwright
    Preconditions: 测试文件 test.docx 存在
    Steps:
      1. 导航到 /resume/diagnose
      2. 上传 test.docx（step 1）
      3. 断言上传成功提示
      4. 在 JD 文本域粘贴测试 JD 文本（selector: `textarea[data-testid="jd-input"]`）
      5. 断言"开始诊断"按钮变为可点击状态
      6. 点击"开始诊断"
      7. 断言加载动画出现
      8. 等待诊断完成（timeout: 30s）
      9. 断言诊断报告区域渲染
    Expected Result: 两步完成后触发诊断，加载→报告渲染
    Failure Indicators: 按钮未激活，API 错误，加载超时
    Evidence: .sisyphus/evidence/task-20-diagnosis-input.png

  Scenario: 仅上传简历未填 JD
    Tool: Playwright
    Steps:
      1. 上传文件但不填写 JD
      2. 断言"开始诊断"按钮为禁用状态（disabled）
    Expected Result: 按钮禁用，无法提交
    Evidence: .sisyphus/evidence/task-20-incomplete-input.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add diagnosis input page with resume upload and JD entry`
  - Files: `pages/ResumeDiagnosePage.tsx`, `server/api.js`

- [ ] 21. 匹配度雷达图组件（组件 A）

  **What to do**:
  - 创建 `components/diagnosis/MatchRadarChart.tsx`：扩展 JobRadar SVG 模式
  - 五维度雷达图：技术技能、行业经验、资质证书、软技能、关键词覆盖（或根据 AI 返回的维度动态渲染）
  - 双层显示：外圈=岗位要求（虚线），内圈=简历匹配（实线+填充）
  - 匹配区域绿色填充，差距区域红色/透明
  - 鼠标 hover 某维度显示具体分数 tooltip
  - 接收 `dimensions: Array<{name: string, required: number, actual: number}>` 作为 props

  **Must NOT do**:
  - 不要使用第三方图表库（延续 JobRadar 自定义 SVG 风格）
  - 不要硬编码维度数量（应支持动态维度列表）

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: SVG 绘图 + 交互动效 + 精确几何计算，纯视觉任务
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T20, T22, T23)
  - **Parallel Group**: Wave 4
  - **Blocks**: T24 (综合仪表盘包含雷达图)
  - **Blocked By**: T3 (shared components), 借鉴 JobRadar 模式

  **References**:

  **Pattern References**:
  - `components/JobRadar.tsx` — 现有 SVG 雷达图组件，是本组件的直接参考（SVG 坐标计算、hover 交互）

  **API/Type References**:
  - `types/resume.ts:RadarDimension` — {name: string, required: number, actual: number}

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` 6.3 组件 A — 匹配度雷达图 wireframe

  **WHY Each Reference Matters**:
  - JobRadar 是现有 SVG 雷达图的实现，其坐标系计算、动画、交互模式是本组件的直接蓝本
  - 设计文档定义了双层（岗位 vs 简历）的视觉规范

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 雷达图正确渲染双层数据
    Tool: Playwright
    Preconditions: 诊断完成，返回匹配数据
    Steps:
      1. 在诊断报告页面找到雷达图区域（selector: `[data-testid="match-radar"]`）
      2. 断言 SVG 元素存在
      3. 断言两个多边形路径存在（外圈=岗位要求，内圈=简历匹配）
      4. Hover 某维度标签，断言 tooltip 显示具体分数
    Expected Result: 双层雷达图渲染，hover 显示详情
    Failure Indicators: SVG 不渲染，只有一层，hover 无反应
    Evidence: .sisyphus/evidence/task-21-radar-chart.png

  Scenario: 动态维度数量
    Tool: Bash (bun REPL)
    Steps:
      1. 导入 MatchRadarChart 组件
      2. 传入 3 个维度数据 → 断言渲染三角形
      3. 传入 6 个维度数据 → 断言渲染六边形
    Expected Result: 维度数量动态适配
    Evidence: .sisyphus/evidence/task-21-dynamic-dims.txt
  ```

  **Commit**: YES
  - Message: `feat(resume): add match radar chart SVG component for diagnosis`
  - Files: `components/diagnosis/MatchRadarChart.tsx`

- [ ] 22. 技能差距矩阵组件（组件 B）

  **What to do**:
  - 创建 `components/diagnosis/SkillGapMatrix.tsx`
  - 三组展示：✅ 已匹配、⚠️ 简历中有但表述不足、❌ 缺失关键项
  - 每组用彩色标签/卡片展示技能名称
  - "表述不足"组的每个卡片下方显示具体改进建议（如"需加量化"、"需加案例"）
  - "缺失关键项"组的每个卡片下方显示行动建议（如"建议补充"、"建议学习"）
  - 每组显示数量统计（如 "8/15"、"3/15"、"4/15"）
  - 接收 `skills: {matched: Skill[], weak: Skill[], missing: Skill[]}` 作为 props

  **Must NOT do**:
  - 不要省略改进建议（每个"表述不足"和"缺失"项必须有具体建议）
  - 不要使用列表形式（必须是卡片/标签网格）

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 标签网格布局、颜色编码、响应式卡片排列，视觉密集型
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T20, T21, T23)
  - **Parallel Group**: Wave 4
  - **Blocks**: T24 (综合仪表盘包含技能矩阵)
  - **Blocked By**: T3 (shared components)

  **References**:

  **Pattern References**:
  - TailwindCSS 标签/badge 样式 — 项目已用 Tailwind，复用一致的设计语言

  **API/Type References**:
  - `types/resume.ts:SkillAnalysis` — {matched: Skill[], weak: Skill[], missing: Skill[]}
  - `types/resume.ts:Skill` — {name: string, suggestion?: string}

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` 6.3 组件 B — 技能差距矩阵 wireframe

  **WHY Each Reference Matters**:
  - 设计文档 wireframe 明确了三组分类 + 标签卡片 + 建议文本的布局

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 技能矩阵三组正确渲染
    Tool: Playwright
    Preconditions: 诊断完成
    Steps:
      1. 定位技能矩阵区域（selector: `[data-testid="skill-gap-matrix"]`）
      2. 断言"已匹配"组可见，显示绿色标签和统计（如 "8/15"）
      3. 断言"表述不足"组可见，每个标签下方有改进建议文本
      4. 断言"缺失关键项"组可见，每个标签下方有行动建议
    Expected Result: 三组技能卡片完整渲染，每组有统计和建议
    Failure Indicators: 组缺失，建议文本为空，统计不显示
    Evidence: .sisyphus/evidence/task-22-skill-matrix.png

  Scenario: 空数据处理
    Tool: Playwright
    Steps:
      1. 使用所有技能都匹配的简历（weak=[], missing=[]）
      2. 断言"表述不足"和"缺失关键项"组显示"无"或隐藏
    Expected Result: 空组优雅处理
    Evidence: .sisyphus/evidence/task-22-empty-groups.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add skill gap matrix component for diagnosis`
  - Files: `components/diagnosis/SkillGapMatrix.tsx`

- [ ] 23. 经历相关度对照组件（组件 C）

  **What to do**:
  - 创建 `components/diagnosis/ExperienceMatch.tsx`
  - 每行展示一个岗位核心要求 ←→ 对应的用户经历
  - 每行显示：岗位要求文本、匹配的经历（可能多条或"未找到"）、匹配度百分比进度条、改进建议
  - 匹配度进度条颜色编码（≥70% 绿色, 40-69% 黄色, <40% 红色）
  - 未匹配项（0%）突出显示并提供学习/补充建议
  - 接收 `matches: Array<{requirement: string, experiences: string[], matchScore: number, suggestion: string}>` 作为 props

  **Must NOT do**:
  - 不要省略改进建议（每条对照必须有建议）
  - 不要用纯文本列表（需要结构化的双列对照布局）

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 双列对照布局 + 进度条 + 颜色编码 + 响应式设计
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T20, T21, T22)
  - **Parallel Group**: Wave 4
  - **Blocks**: T24 (综合仪表盘包含经历对照)
  - **Blocked By**: T3 (ProgressBar shared component)

  **References**:

  **Pattern References**:
  - `components/shared/ProgressBar.tsx`（T3 产出）— 进度条组件复用

  **API/Type References**:
  - `types/resume.ts:ExperienceMatchItem` — {requirement, experiences, matchScore, suggestion}

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` 6.3 组件 C — 经历相关度对照 wireframe

  **WHY Each Reference Matters**:
  - 设计文档 wireframe 展示了岗位要求 ←→ 用户经历的双列对照格式
  - ProgressBar 提供一致的进度条视觉

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 经历对照正确渲染
    Tool: Playwright
    Preconditions: 诊断完成
    Steps:
      1. 定位经历对照区域（selector: `[data-testid="experience-match"]`）
      2. 断言多行对照数据可见
      3. 断言每行包含：岗位要求文本、对应经历、匹配度进度条、建议
      4. 断言 0% 匹配的行显示"未找到相关经历"且为红色
    Expected Result: 双列对照完整渲染，颜色编码正确
    Evidence: .sisyphus/evidence/task-23-experience-match.png

  Scenario: 高匹配度颜色
    Tool: Playwright
    Steps:
      1. 找到 matchScore ≥ 70% 的行
      2. 断言进度条为绿色（CSS class 或 style 检查）
    Expected Result: 颜色编码与阈值一致
    Evidence: .sisyphus/evidence/task-23-color-coding.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add experience match comparison component for diagnosis`
  - Files: `components/diagnosis/ExperienceMatch.tsx`

- [ ] 24. 综合诊断仪表盘（组件 D）+ 布局整合

  **What to do**:
  - 创建 `components/diagnosis/DiagnosisDashboard.tsx`：顶部汇总视图
  - 综合匹配度大数字 + 进度条（如 "62%" + 彩色进度条）
  - 📊 维度分数列表（与评分报告类似，每维度一行进度条）
  - 🎯 优先改进项列表（top 3 建议，带序号）
  - 底部两个 CTA 按钮：[💬 进入对话式优化] [📥 导出诊断报告]
  - "进入对话式优化"：跳转到 /resume/optimize，预加载诊断结果（自动填充简历数据，跳过上传步骤）
  - "导出诊断报告"：生成 PDF 格式的完整诊断报告（复用 T13 的 export service）
  - 整合布局：DiagnosisDashboard 在顶部，下方 Tab 切换：雷达图(T21) / 技能矩阵(T22) / 经历对照(T23)

  **Must NOT do**:
  - 不要把所有组件堆在一起（用 Tab 切换三个详细视图）
  - 不要丢失"进入对话式优化"的跳转功能（这是闭环的关键）
  - 不要让导出失败静默忽略（必须有错误提示）

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 布局整合 + 跨页跳转带数据 + Tab 管理 + PDF 导出集成，涉及多组件协调
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Sequential (after T20-T23)
  - **Blocks**: T25 (诊断→优化跳转依赖此页面)
  - **Blocked By**: T20 (诊断输入), T21 (雷达图), T22 (技能矩阵), T23 (经历对照), T13 (export service)

  **References**:

  **Pattern References**:
  - `components/diagnosis/MatchRadarChart.tsx`（T21 产出）
  - `components/diagnosis/SkillGapMatrix.tsx`（T22 产出）
  - `components/diagnosis/ExperienceMatch.tsx`（T23 产出）
  - `services/exportService.ts`（T13 产出）— PDF 导出复用

  **API/Type References**:
  - `types/resume.ts:DiagnosisReport` — 完整诊断报告数据结构

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` 6.3 组件 D + 6.4 节 — 综合仪表盘 wireframe 和诊断后衔接

  **WHY Each Reference Matters**:
  - T21-T23 是三个子组件，本任务将它们组合到 Tab 布局中
  - 设计文档 6.4 明确了两个出口（进入优化 / 导出报告）的交互

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 诊断仪表盘完整渲染
    Tool: Playwright
    Preconditions: 完成诊断流程
    Steps:
      1. 断言顶部综合匹配度分数和进度条可见（selector: `[data-testid="overall-score"]`）
      2. 断言维度分数列表可见（5 个维度进度条）
      3. 断言优先改进项列表可见（至少 1 条）
      4. 断言两个 CTA 按钮可见
      5. 点击"雷达图"Tab → 断言 MatchRadarChart 渲染
      6. 点击"技能矩阵"Tab → 断言 SkillGapMatrix 渲染
      7. 点击"经历对照"Tab → 断言 ExperienceMatch 渲染
    Expected Result: 仪表盘 + Tab 切换完整可用
    Evidence: .sisyphus/evidence/task-24-dashboard.png

  Scenario: 诊断→优化跳转
    Tool: Playwright
    Steps:
      1. 点击"💬 进入对话式优化"按钮
      2. 断言页面跳转到 /resume/optimize
      3. 断言简历数据已预加载（右侧 ResumePreview 非空）
      4. 断言未显示上传步骤（跳过了文件上传）
    Expected Result: 跳转成功，简历数据带过去
    Evidence: .sisyphus/evidence/task-24-jump-to-optimize.png

  Scenario: 导出诊断报告 PDF
    Tool: Playwright
    Steps:
      1. 点击"📥 导出诊断报告"按钮
      2. 断言浏览器触发文件下载
      3. 断言下载文件为 .pdf 格式
    Expected Result: PDF 诊断报告下载成功
    Evidence: .sisyphus/evidence/task-24-export-pdf.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add comprehensive diagnosis dashboard with tab layout and export`
  - Files: `components/diagnosis/DiagnosisDashboard.tsx`, `pages/ResumeDiagnosePage.tsx`

- [ ] 25. 诊断 API 端点 + AI 联合分析

  **What to do**:
  - 创建 `/api/resume/diagnose` 后端端点
  - 接收：解析后的简历 JSON + JD 文本
  - 使用 diagnostician agent prompt（T5 产出）调用 LLM
  - AI 执行：简历与 JD 联合分析，输出结构化 DiagnosisReport JSON
  - DiagnosisReport 包含：overallScore, dimensions[], skills{matched, weak, missing}, experienceMatches[], priorityImprovements[]
  - NLP 提取 JD 关键技能、资质要求、经验要求，生成标准化"岗位画像"
  - 与简历结构化数据进行多维度比对
  - 确保 AI 返回格式严格符合 types/resume.ts 定义的 DiagnosisReport 类型

  **Must NOT do**:
  - 不要在前端进行分析（全部在后端完成）
  - 不要使用硬编码匹配逻辑（由 AI 执行语义分析）
  - 不要忽略 JD 为空或无效的情况

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 涉及 AI prompt 设计、结构化输出解析、多维度分析逻辑
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T20-T23)
  - **Parallel Group**: Wave 4
  - **Blocks**: T24 (仪表盘需要 API 返回的诊断数据)
  - **Blocked By**: T4 (server API 基础), T5 (diagnostician prompt)

  **References**:

  **Pattern References**:
  - `server/api.js:handleChat` — 现有的 AI 调用模式（SSE 流式、错误处理）
  - `server/agents.js`（T5 产出 diagnostician prompt）

  **API/Type References**:
  - `types/resume.ts:DiagnosisReport` — 输出类型定义
  - `types/resume.ts:DiagnosisInput` — 输入类型定义
  - `services/llmService.ts` — LLM 调用服务

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` 9.2 节 — JD 分析技术方案

  **WHY Each Reference Matters**:
  - 现有 handleChat 是 AI 调用的参考模式（认证、错误处理、流式传输）
  - diagnostician prompt 决定 AI 的分析质量和输出格式

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 诊断 API 正确返回
    Tool: Bash (curl)
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/diagnose \
           -H "Content-Type: application/json" \
           -d '{"resumeData": {...test resume...}, "jobDescription": "We are looking for a Python developer with 3 years experience..."}'
      2. 断言 HTTP 200
      3. 断言 response JSON 包含: overallScore (number 0-100), dimensions (array), skills.matched (array), skills.weak (array), skills.missing (array), experienceMatches (array), priorityImprovements (array)
    Expected Result: API 返回完整 DiagnosisReport 结构
    Evidence: .sisyphus/evidence/task-25-diagnose-api.txt

  Scenario: 无效 JD 输入
    Tool: Bash (curl)
    Steps:
      1. curl -X POST http://localhost:3001/api/resume/diagnose -H "Content-Type: application/json" -d '{"resumeData": {...}, "jobDescription": ""}'
      2. 断言 HTTP 400
      3. 断言 error message 包含 "JD" 相关提示
    Expected Result: 400 错误，友好提示
    Evidence: .sisyphus/evidence/task-25-invalid-jd.txt
  ```

  **Commit**: YES
  - Message: `feat(api): add /api/resume/diagnose endpoint with AI joint analysis`
  - Files: `server/api.js`

- [ ] 26. 更多模板 + 模板自定义基础

  **What to do**:
  - 在现有 4 套模板（T6 产出）基础上，添加 2 套新模板：
    - `MinimalistTemplate.tsx`：极简风格，大量留白
    - `CreativeTemplate.tsx`：创意风格，适合设计/市场类岗位
  - 模板自定义基础：允许用户调整颜色主题（primary color picker）
  - 在 TemplateSelector 中添加颜色自定义选项
  - 模板系统注册新模板（更新 templates/index.ts 的 registry）

  **Must NOT do**:
  - 不要实现完整的拖拽布局自定义（Phase 4+ 功能，本阶段只做颜色主题）
  - 不要破坏现有 4 套模板的渲染

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 新模板设计 + 颜色主题系统，纯视觉任务
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T20-T25)
  - **Parallel Group**: Wave 4
  - **Blocks**: None
  - **Blocked By**: T6 (template system), T9 (TemplateSelector)

  **References**:

  **Pattern References**:
  - `components/templates/ClassicTemplate.tsx`（T6 产出）— 模板组件的标准实现模式
  - `components/templates/index.ts`（T6 产出）— 模板注册 registry

  **API/Type References**:
  - `types/resume.ts:TemplateConfig` — 模板配置类型（含颜色主题字段）

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` Phase 3 — "更多模板 + 模板自定义"

  **WHY Each Reference Matters**:
  - 现有模板是新模板的实现参考，必须遵循相同的 props 接口和 registry 注册方式

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 新模板在选择器中可见
    Tool: Playwright
    Steps:
      1. 导航到 /resume/generate
      2. 断言 TemplateSelector 显示 6 个模板选项（原 4 + 新 2）
      3. 选择"极简风格"模板
      4. 断言右侧预览切换为 MinimalistTemplate 渲染
    Expected Result: 6 套模板可选，预览正确
    Evidence: .sisyphus/evidence/task-26-new-templates.png

  Scenario: 颜色主题自定义
    Tool: Playwright
    Steps:
      1. 在 TemplateSelector 中找到颜色自定义选项
      2. 选择蓝色主题
      3. 断言右侧简历预览的主色调变为蓝色
    Expected Result: 颜色主题实时切换
    Evidence: .sisyphus/evidence/task-26-color-theme.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add 2 new templates and color theme customization`
  - Files: `components/templates/MinimalistTemplate.tsx`, `components/templates/CreativeTemplate.tsx`, `components/templates/index.ts`, `components/TemplateSelector.tsx`

### Wave 5 — Phase 4 (i18n + 行业模板 + 版本管理 + 数据分析)

- [ ] 27. 多语言支持（中英文简历）

  **What to do**:
  - 创建 `i18n/` 目录，实现简易 i18n 系统
  - `i18n/index.ts`：i18n provider + useI18n hook + 语言切换函数
  - `i18n/zh-CN.json` 和 `i18n/en-US.json`：UI 文案翻译文件
  - 在所有简历工坊页面的 UI 文案替换为 i18n key（入口页、生成页、优化页、诊断页）
  - 语言切换器组件 `components/LanguageSwitch.tsx`：中/英切换下拉
  - AI agent prompt 根据当前语言调整（中文简历用中文 prompt，英文简历用英文 prompt）
  - 简历内容的语言与 UI 语言独立（用户可以用中文 UI 写英文简历）

  **Must NOT do**:
  - 不要使用重量级 i18n 库（react-i18next 等，使用轻量自研方案）
  - 不要只翻译部分页面（简历工坊所有 UI 文案都要 i18n 化）
  - 不要强制简历内容语言与 UI 语言一致

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 跨多页面批量修改 + i18n 系统搭建 + agent prompt 切换
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T28, T29, T30)
  - **Parallel Group**: Wave 5
  - **Blocks**: None
  - **Blocked By**: T2 (routing pages exist), T8-T24 (all pages exist)

  **References**:

  **Pattern References**:
  - 项目现有组件 — 需要遍历所有简历工坊页面组件替换硬编码文案

  **API/Type References**:
  - 需要创建: `i18n/zh-CN.json`, `i18n/en-US.json`, `i18n/index.ts`

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` Phase 4 — "多语言支持（中英文简历）"

  **WHY Each Reference Matters**:
  - 所有页面组件是 i18n 替换的目标，需要逐一扫描硬编码文案

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 切换到英文 UI
    Tool: Playwright
    Steps:
      1. 导航到 /resume
      2. 找到语言切换器（selector: `[data-testid="language-switch"]`）
      3. 切换到 English
      4. 断言入口页标题变为英文（如 "AI Resume Workshop"）
      5. 断言三个入口卡片标题变为英文
      6. 导航到 /resume/generate → 断言 UI 文案为英文
    Expected Result: 全部 UI 切换为英文
    Failure Indicators: 部分文案仍为中文，翻译 key 泄露（显示 resume.title 而非实际文案）
    Evidence: .sisyphus/evidence/task-27-i18n-english.png

  Scenario: 中文 UI + 英文简历
    Tool: Playwright
    Steps:
      1. UI 语言设为中文
      2. 在生成流程中用英文回答问题
      3. 断言右侧简历内容为英文，左侧 UI 为中文
    Expected Result: UI 语言和简历内容语言独立
    Evidence: .sisyphus/evidence/task-27-mixed-language.png
  ```

  **Commit**: YES
  - Message: `feat(i18n): add multi-language support with zh-CN and en-US`
  - Files: `i18n/index.ts`, `i18n/zh-CN.json`, `i18n/en-US.json`, `components/LanguageSwitch.tsx`, various pages

- [ ] 28. 行业定制化模板与提问策略

  **What to do**:
  - 创建行业配置文件 `config/industries.ts`：预定义行业列表（科技、金融、医疗、教育、市场营销等）
  - 每个行业配置：推荐模板、关键技能列表、典型岗位名称、行业特定 prompt 补充
  - 在生成流程的 Round 1（目标岗位确认）后，自动匹配行业 → 加载行业配置
  - AI prompt 中注入行业上下文（如科技行业强调技术栈，金融行业强调合规经验）
  - TemplateSelector 中显示行业推荐标签（如"科技行业推荐"）
  - 诊断流程中的技能匹配也参考行业关键技能列表

  **Must NOT do**:
  - 不要硬编码行业逻辑到组件中（配置驱动）
  - 不要强制用户选择行业（自动推断 + 可手动切换）

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 配置系统设计 + prompt 动态注入 + 多页面集成
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T27, T29, T30)
  - **Parallel Group**: Wave 5
  - **Blocks**: None
  - **Blocked By**: T5 (agent prompts), T9 (TemplateSelector), T10 (info collection engine)

  **References**:

  **Pattern References**:
  - `server/agents.js`（T5 产出）— prompt 结构，需要理解如何注入行业上下文
  - `constants.ts:AGENTS_CONFIG` — 现有 agent 配置模式

  **API/Type References**:
  - 需要创建: `config/industries.ts` — IndustryConfig type

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` Phase 4 — "行业定制化模板与提问策略"

  **WHY Each Reference Matters**:
  - agents.js 的 prompt 结构决定了行业上下文的注入方式

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 行业自动匹配
    Tool: Playwright
    Steps:
      1. 进入生成流程，目标岗位输入"前端开发工程师"
      2. 断言系统自动匹配"科技"行业
      3. 断言 TemplateSelector 显示行业推荐标签
      4. 断言 AI 后续提问包含科技行业相关内容（如技术栈问题）
    Expected Result: 行业自动推断并影响后续流程
    Evidence: .sisyphus/evidence/task-28-industry-match.png

  Scenario: 行业配置数据完整
    Tool: Bash (bun REPL)
    Steps:
      1. import { industries } from './config/industries'
      2. 断言至少 5 个行业配置存在
      3. 断言每个配置包含 recommendedTemplates, keySkills, typicalRoles, promptContext
    Expected Result: 配置结构完整
    Evidence: .sisyphus/evidence/task-28-industry-config.txt
  ```

  **Commit**: YES
  - Message: `feat(resume): add industry-specific templates and prompt strategies`
  - Files: `config/industries.ts`, `server/agents.js`, `components/TemplateSelector.tsx`

- [ ] 29. 用户简历版本管理

  **What to do**:
  - 创建 `services/versionService.ts`：简历版本管理服务
  - 使用 localStorage 存储简历版本历史（后续可迁移到后端）
  - 每次"导出"或"重大修改确认"时自动创建版本快照
  - 版本列表 UI `components/VersionHistory.tsx`：显示版本号、创建时间、摘要
  - 支持回溯：点击历史版本 → 右侧预览切换到该版本 → 可"恢复此版本"
  - 版本对比：选择两个版本 → 高亮显示差异（文本 diff）
  - 集成到优化/生成页面的侧栏或工具栏

  **Must NOT do**:
  - 不要实现后端版本存储（Phase 4 范围内用 localStorage 即可）
  - 不要保存无限版本（限制最多 20 个版本，超出 FIFO 淘汰）
  - 不要丢失当前编辑中的未保存内容（切换版本前提示）

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 版本管理状态机 + diff 算法 + localStorage 持久化 + 跨页面集成
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T27, T28, T30)
  - **Parallel Group**: Wave 5
  - **Blocks**: None
  - **Blocked By**: T11 (ResumePreview for version display), T13 (export triggers auto-version)

  **References**:

  **Pattern References**:
  - `services/llmService.ts` — 服务层模式（singleton, state management）

  **API/Type References**:
  - `types/resume.ts:ResumeVersion` — {id, timestamp, resumeData, summary}

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` Phase 4 — "用户简历版本管理"

  **WHY Each Reference Matters**:
  - llmService 展示了服务层的组织模式（导出函数、状态管理）

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 自动保存版本
    Tool: Playwright
    Steps:
      1. 在生成流程中完成简历到可导出状态
      2. 点击"导出 PDF"
      3. 打开版本历史面板（selector: `[data-testid="version-history"]`）
      4. 断言至少有 1 个版本记录（含时间戳、版本号）
    Expected Result: 导出时自动创建版本快照
    Evidence: .sisyphus/evidence/task-29-auto-version.png

  Scenario: 回溯历史版本
    Tool: Playwright
    Steps:
      1. 确保有 2+ 个版本
      2. 点击较早的版本
      3. 断言右侧预览切换为该版本内容
      4. 点击"恢复此版本"
      5. 断言当前简历数据恢复为该版本
    Expected Result: 版本回溯和恢复正常
    Evidence: .sisyphus/evidence/task-29-version-restore.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add version management with localStorage persistence`
  - Files: `services/versionService.ts`, `components/VersionHistory.tsx`

- [ ] 30. 数据分析仪表盘（产品侧）

  **What to do**:
  - 创建 `pages/ResumeAnalyticsPage.tsx`：产品数据分析页面
  - 统计指标（从 localStorage 收集）：
    - 各功能使用次数（生成/优化/诊断）
    - 平均评分趋势
    - 模板使用分布
    - 模式偏好（协作 vs 自驾使用比例）
    - 导出格式分布（PDF vs DOCX）
  - 使用自定义 SVG 图表（扩展 JobRadar SVG 模式）：柱状图、饼图、折线图
  - 在入口页添加"📊 数据看板"入口链接
  - 路由 `/resume/analytics`
  - 创建 `services/analyticsService.ts`：数据采集和统计服务

  **Must NOT do**:
  - 不要使用第三方图表库（继续自定义 SVG）
  - 不要实现后端数据存储（localStorage 收集即可）
  - 不要追踪个人隐私数据（只统计匿名使用行为）

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 多种 SVG 图表（柱状图/饼图/折线图）+ 仪表盘布局设计
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T27, T28, T29)
  - **Parallel Group**: Wave 5
  - **Blocks**: None
  - **Blocked By**: T2 (routing), T8 (entry page for link)

  **References**:

  **Pattern References**:
  - `components/JobRadar.tsx` — SVG 图表绘制模式（坐标计算、动画、交互）

  **API/Type References**:
  - 需要创建: `services/analyticsService.ts` — AnalyticsData type

  **External References**:
  - 设计文档 `doc/简历工坊优化升级研究方案.md` Phase 4 — "数据分析仪表盘（产品侧）"

  **WHY Each Reference Matters**:
  - JobRadar 是所有 SVG 图表的参考蓝本

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 数据仪表盘渲染
    Tool: Playwright
    Preconditions: localStorage 有使用记录
    Steps:
      1. 导航到 /resume/analytics
      2. 断言页面标题可见
      3. 断言至少 3 种图表可见（柱状图、饼图、折线图中的任意 3 种）
      4. 断言统计数字与 localStorage 数据一致
    Expected Result: 图表正确渲染统计数据
    Evidence: .sisyphus/evidence/task-30-analytics.png

  Scenario: 入口页有数据看板链接
    Tool: Playwright
    Steps:
      1. 导航到 /resume
      2. 断言"📊 数据看板"链接可见
      3. 点击链接 → 断言跳转到 /resume/analytics
    Expected Result: 从入口页可到达数据看板
    Evidence: .sisyphus/evidence/task-30-entry-link.png
  ```

  **Commit**: YES
  - Message: `feat(resume): add product analytics dashboard with SVG charts`
  - Files: `pages/ResumeAnalyticsPage.tsx`, `services/analyticsService.ts`, `App.tsx`

### Wave 6 — 测试基础设施 + 核心测试

- [ ] 31. 测试基础设施搭建

  **What to do**:
  - 安装并配置 vitest：`pnpm add -D vitest @testing-library/react @testing-library/jest-dom jsdom`
  - 创建 `vitest.config.ts`：配置 jsdom 环境、路径别名、coverage 设置
  - 创建 `test/setup.ts`：全局 test setup（@testing-library/jest-dom matchers）
  - 在 `package.json` 添加 scripts：`"test": "vitest run"`, `"test:watch": "vitest"`, `"test:coverage": "vitest run --coverage"`
  - 创建 `test/helpers/`：测试辅助函数（mockResumeData, mockDiagnosisReport, renderWithProviders）
  - 创建 1 个示例测试 `test/smoke.test.ts` 验证测试基础设施正常

  **Must NOT do**:
  - 不要同时安装 jest 和 vitest（只用 vitest）
  - 不要把测试辅助函数放在各自的测试文件中（集中到 test/helpers/）

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 配置文件 + 依赖安装，复杂度低
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO (后续测试任务依赖此基础设施)
  - **Parallel Group**: Wave 6 first
  - **Blocks**: T32, T33, T34
  - **Blocked By**: All implementation waves complete

  **References**:

  **Pattern References**:
  - `vite.config.ts` — Vite 配置，vitest 需要兼容

  **External References**:
  - Vitest 官方文档 — 配置参考

  **WHY Each Reference Matters**:
  - vitest.config.ts 需要与 vite.config.ts 保持路径别名等配置一致

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 测试基础设施正常运行
    Tool: Bash
    Steps:
      1. pnpm test -- test/smoke.test.ts
      2. 断言退出码为 0
      3. 断言输出包含 "1 passed"
    Expected Result: smoke test 通过
    Evidence: .sisyphus/evidence/task-31-smoke-test.txt

  Scenario: coverage 命令正常
    Tool: Bash
    Steps:
      1. pnpm test:coverage
      2. 断言输出包含 coverage 报告
    Expected Result: coverage 报告生成
    Evidence: .sisyphus/evidence/task-31-coverage.txt
  ```

  **Commit**: YES
  - Message: `test: add vitest infrastructure with testing-library setup`
  - Files: `vitest.config.ts`, `test/setup.ts`, `test/smoke.test.ts`, `test/helpers/`, `package.json`

- [ ] 32. 后端 API 测试

  **What to do**:
  - `test/api/upload.test.ts`：测试 /api/resume/upload 端点
    - .docx 上传并解析为 ResumeData JSON
    - .pdf 上传并解析
    - 无效文件格式返回 400
    - 超大文件拒绝
  - `test/api/score.test.ts`：测试 /api/resume/score 端点
    - 正常评分请求返回 5 维度评分
    - 空 resumeData 返回 400
  - `test/api/diagnose.test.ts`：测试 /api/resume/diagnose 端点
    - 正常诊断请求返回 DiagnosisReport
    - 空 JD 返回 400
  - Mock LLM 服务（避免实际 API 调用），使用固定 JSON 响应

  **Must NOT do**:
  - 不要依赖真实 LLM API（全部 mock）
  - 不要跳过错误场景测试

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 多个 API 端点测试 + mock 服务设置
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T33, T34)
  - **Parallel Group**: Wave 6 (after T31)
  - **Blocks**: None
  - **Blocked By**: T31 (test infrastructure)

  **References**:

  **Pattern References**:
  - `server/api.js` — 所有 API 端点的实现

  **API/Type References**:
  - `types/resume.ts` — 所有请求/响应类型

  **WHY Each Reference Matters**:
  - API 实现决定了测试的请求格式和预期响应

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: API 测试全部通过
    Tool: Bash
    Steps:
      1. pnpm test -- test/api/
      2. 断言退出码为 0
      3. 断言所有测试通过（0 failures）
    Expected Result: API 测试全绿
    Evidence: .sisyphus/evidence/task-32-api-tests.txt
  ```

  **Commit**: YES
  - Message: `test: add API endpoint tests for upload, score, and diagnose`
  - Files: `test/api/upload.test.ts`, `test/api/score.test.ts`, `test/api/diagnose.test.ts`

- [ ] 33. 前端组件测试

  **What to do**:
  - `test/components/ScoreReport.test.tsx`：评分报告组件渲染测试
    - 5 维度都渲染
    - 综合评分显示正确
    - "开始逐条优化"按钮可点击
  - `test/components/SkillGapMatrix.test.tsx`：技能矩阵渲染测试
    - 三组（匹配/弱/缺失）正确渲染
    - 空组正确处理
  - `test/components/MatchRadarChart.test.tsx`：雷达图渲染测试
    - SVG 元素存在
    - 双层多边形存在
  - `test/components/ModeToggle.test.tsx`：模式切换测试
    - 切换触发确认
    - 确认后状态改变
  - 使用 test/helpers/ 的 mock data 和 renderWithProviders

  **Must NOT do**:
  - 不要测试实现细节（测试行为而非内部状态）
  - 不要依赖 snapshot 测试（用 assertion 测试）

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 多组件测试 + testing-library 模式
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T32, T34)
  - **Parallel Group**: Wave 6 (after T31)
  - **Blocks**: None
  - **Blocked By**: T31 (test infrastructure)

  **References**:

  **Pattern References**:
  - `test/helpers/` (T31 产出) — renderWithProviders, mock data

  **API/Type References**:
  - 各组件的 props 接口

  **WHY Each Reference Matters**:
  - 测试辅助函数确保测试之间的一致性

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: 组件测试全部通过
    Tool: Bash
    Steps:
      1. pnpm test -- test/components/
      2. 断言退出码为 0
      3. 断言所有测试通过
    Expected Result: 组件测试全绿
    Evidence: .sisyphus/evidence/task-33-component-tests.txt
  ```

  **Commit**: YES
  - Message: `test: add component tests for ScoreReport, SkillGapMatrix, RadarChart, ModeToggle`
  - Files: `test/components/*.test.tsx`

- [ ] 34. E2E 测试（核心流程）

  **What to do**:
  - 安装 Playwright：`pnpm add -D @playwright/test`，`npx playwright install chromium`
  - 创建 `playwright.config.ts`：配置 baseURL、webServer 启动命令
  - `test/e2e/generate-flow.spec.ts`：生成流程 E2E
    - 入口页 → 选择"AI 简历生成" → 模板选择 → 对话 → 右侧预览更新
  - `test/e2e/optimize-flow.spec.ts`：优化流程 E2E
    - 入口页 → 选择"AI 简历优化" → 上传文件 → 评分报告 → 逐条优化
  - `test/e2e/diagnose-flow.spec.ts`：诊断流程 E2E
    - 入口页 → 选择"AI 简历诊断" → 上传+JD → 可视化报告
  - 所有 E2E 测试 mock LLM API 响应（使用 Playwright route handler）

  **Must NOT do**:
  - 不要依赖真实 LLM API（使用 Playwright 的 route mock）
  - 不要测试所有细节（只测试核心 happy path 流程）

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: E2E 测试编写 + Playwright 配置 + 多流程覆盖
  - **Skills**: [`playwright`]
    - `playwright`: E2E 测试编写的直接技能

  **Parallelization**:
  - **Can Run In Parallel**: YES (with T32, T33)
  - **Parallel Group**: Wave 6 (after T31)
  - **Blocks**: None
  - **Blocked By**: T31 (test infrastructure), all implementation tasks

  **References**:

  **Pattern References**:
  - 所有页面组件 — E2E 测试的目标页面

  **External References**:
  - Playwright 官方文档 — API 和配置参考

  **WHY Each Reference Matters**:
  - 页面组件的 data-testid 属性是 E2E 选择器的依据

  **Acceptance Criteria**:

  **QA Scenarios (MANDATORY):**

  ```
  Scenario: E2E 测试全部通过
    Tool: Bash
    Steps:
      1. pnpm exec playwright test
      2. 断言退出码为 0
      3. 断言所有测试通过
    Expected Result: E2E 测试全绿
    Evidence: .sisyphus/evidence/task-34-e2e-tests.txt

  Scenario: E2E 测试覆盖三条核心流程
    Tool: Bash
    Steps:
      1. ls test/e2e/
      2. 断言存在 generate-flow.spec.ts, optimize-flow.spec.ts, diagnose-flow.spec.ts
    Expected Result: 三个流程测试文件存在
    Evidence: .sisyphus/evidence/task-34-e2e-files.txt
  ```

  **Commit**: YES
  - Message: `test: add Playwright E2E tests for generate, optimize, and diagnose flows`
  - Files: `playwright.config.ts`, `test/e2e/*.spec.ts`, `package.json`

---

## Final Verification Wave (MANDATORY — after ALL implementation tasks)

> 4 review agents run in PARALLEL. ALL must APPROVE. Present consolidated results to user and get explicit "okay" before completing.

- [ ] F1. **Plan Compliance Audit** — `oracle`
  Read the plan end-to-end. For each "Must Have": verify implementation exists (read file, curl endpoint, run command). For each "Must NOT Have": search codebase for forbidden patterns (pdf-parse import, unsanitized mammoth output, main-thread PDF parsing). Check evidence files exist in .sisyphus/evidence/. Compare deliverables against plan.
  Output: `Must Have [N/N] | Must NOT Have [N/N] | Tasks [N/N] | VERDICT: APPROVE/REJECT`

- [ ] F2. **Code Quality Review** — `unspecified-high`
  Run `tsc --noEmit` + `pnpm test`. Review all changed/new files for: `as any`/`@ts-ignore`, empty catches, console.log in prod, commented-out code, unused imports. Check AI slop: excessive comments, over-abstraction, generic names. Verify DOMPurify sanitization on mammoth output. Verify pdfjs-dist used (NOT pdf-parse).
  Output: `Build [PASS/FAIL] | Tests [N pass/N fail] | Files [N clean/N issues] | VERDICT`

- [ ] F3. **Real Manual QA** — `unspecified-high` (+ `playwright` skill)
  Start from clean state. Test all 3 entry paths (generate/optimize/diagnose). Upload test .docx and .pdf files. Verify Chinese character parsing. Test dual mode switching. Test scoring report. Test diagnostic visualizations. Test PDF export. Test i18n switching. Save evidence to `.sisyphus/evidence/final-qa/`.
  Output: `Scenarios [N/N pass] | Integration [N/N] | Edge Cases [N tested] | VERDICT`

- [ ] F4. **Scope Fidelity Check** — `deep`
  For each task: read "What to do", read actual diff. Verify 1:1 compliance. Check "Must NOT do" compliance. Detect cross-task contamination. Flag unaccounted changes. Verify no pdf-parse usage, no unsanitized HTML rendering, no main-thread parsing.
  Output: `Tasks [N/N compliant] | Contamination [CLEAN/N issues] | Unaccounted [CLEAN/N files] | VERDICT`

---

## Commit Strategy

| Wave | Commit | Message | Files |
|------|--------|---------|-------|
| 1 | C1 | `feat(resume): add structured JSON schema and TypeScript types` | types.ts, types/resume.ts |
| 1 | C2 | `feat(resume): add nested routing and entry page skeleton` | App.tsx, pages/Resume*.tsx |
| 1 | C3 | `feat(ui): add shared components (Toggle, ProgressBar, FileUpload, ScoreCard)` | components/shared/*.tsx |
| 1 | C4 | `feat(api): add file upload endpoint with mammoth + pdfjs-dist parsing` | server/api.js, server/resumeParser.js |
| 1 | C5 | `feat(ai): add resume generator/optimizer/diagnostician agent prompts` | server/agents.js |
| 1 | C6 | `feat(resume): add React resume template system (4 templates)` | components/templates/*.tsx |
| 1 | C7 | `feat(resume): add co-pilot/auto-pilot mode state management` | services/llmService.ts, types.ts |
| 2 | C8 | `feat(resume): add card-based entry selection page` | pages/ResumeEntryPage.tsx |
| 2 | C9 | `feat(resume): add template selector component` | components/TemplateSelector.tsx |
| 2 | C10 | `feat(resume): add conversational info collection engine` | pages/ResumeGeneratePage.tsx |
| 2 | C11 | `feat(resume): add real-time resume renderer (JSON→template→preview)` | components/ResumePreview.tsx |
| 2 | C12 | `feat(resume): add STAR/XYZ rewriting + basic ATS scoring engine` | server/scoringEngine.js |
| 2 | C13 | `feat(resume): add PDF + DOCX export service` | services/exportService.ts |
| 3 | C14 | `feat(resume): add upload→parse→render optimization flow` | pages/ResumeOptimizePage.tsx |
| 3 | C15 | `feat(resume): add 5-dimension score report component and API` | components/ScoreReport.tsx, server/api.js |
| 3 | C16 | `feat(resume): add item-by-item optimization with accept/edit/skip` | pages/ResumeOptimizePage.tsx, components/SuggestionCard.tsx |
| 3 | C17 | `feat(resume): add co-pilot/auto-pilot mode toggle` | components/ModeToggle.tsx |
| 3 | C18 | `feat(resume): add auto-pilot execution with modification log` | components/ModificationLog.tsx |
| 3 | C19 | `feat(resume): add smart mode recommendation on consecutive accepts` | pages/ResumeOptimizePage.tsx |
| 4 | C20 | `feat(resume): add diagnosis input page with upload and JD entry` | pages/ResumeDiagnosePage.tsx, server/api.js |
| 4 | C21 | `feat(resume): add match radar chart SVG component` | components/diagnosis/MatchRadarChart.tsx |
| 4 | C22 | `feat(resume): add skill gap matrix component` | components/diagnosis/SkillGapMatrix.tsx |
| 4 | C23 | `feat(resume): add experience match comparison component` | components/diagnosis/ExperienceMatch.tsx |
| 4 | C24 | `feat(resume): add diagnosis dashboard with tabs and export` | components/diagnosis/DiagnosisDashboard.tsx |
| 4 | C25 | `feat(api): add /api/resume/diagnose endpoint` | server/api.js |
| 4 | C26 | `feat(resume): add 2 new templates and color customization` | components/templates/*.tsx |
| 5 | C27 | `feat(i18n): add multi-language support zh-CN and en-US` | i18n/*, components/LanguageSwitch.tsx |
| 5 | C28 | `feat(resume): add industry-specific templates and prompts` | config/industries.ts, server/agents.js |
| 5 | C29 | `feat(resume): add version management with localStorage` | services/versionService.ts, components/VersionHistory.tsx |
| 5 | C30 | `feat(resume): add product analytics dashboard` | pages/ResumeAnalyticsPage.tsx, services/analyticsService.ts |
| 6 | C31 | `test: add vitest infrastructure with testing-library setup` | vitest.config.ts, test/setup.ts |
| 6 | C32 | `test: add API endpoint tests for upload, score, diagnose` | test/api/*.test.ts |
| 6 | C33 | `test: add component tests for key UI components` | test/components/*.test.tsx |
| 6 | C34 | `test: add Playwright E2E tests for core flows` | playwright.config.ts, test/e2e/*.spec.ts |

---

## Success Criteria

### Verification Commands
```bash
pnpm run dev           # Expected: 前后端正常启动
pnpm test              # Expected: 全部测试通过
curl http://localhost:3001/api/resume/upload -F "file=@test.docx"  # Expected: 200 + parsed JSON
```

### Final Checklist
- [ ] 三选一入口页正常渲染，三个入口均可导航
- [ ] AI 简历生成完整流程可用（模板选择→对话→实时预览→导出）
- [ ] AI 简历优化完整流程可用（上传→评分报告→逐条优化）
- [ ] AI 简历诊断完整流程可用（上传+JD→可视化报告→导出）
- [ ] 双模式切换正常（协作⟷自驾）
- [ ] 智能模式推荐在连续 3 次同意后触发
- [ ] 中文 .docx 和 .pdf 正确解析
- [ ] mammoth 输出已 DOMPurify 消毒
- [ ] 未使用 pdf-parse（使用 pdfjs-dist）
- [ ] 多语言切换正常
- [ ] 简历版本可保存/回溯
- [ ] 全部测试通过
