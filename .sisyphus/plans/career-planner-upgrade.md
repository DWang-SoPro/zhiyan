# 职业规划模块升级 — AI 生涯规划定位系统

## TL;DR

> **Quick Summary**: 将现有的简单聊天式职业规划模块升级为完整的 4 步 AI 引导式生涯评估系统（霍兰德兴趣 → 职业价值观 → 优势能力 → 专业背景），生成个性化职业规划报告，包含 5 个匹配职业方向推荐、六边形能力雷达图和成长建议。
>
> **Deliverables**:
> - 完整 4 步评估流程 UI（引导对话 + 右侧进度面板）
> - 霍兰德职业兴趣测评（中秋花车巡游场景，6 选 3）
> - 职业价值观选择（16 项选 5 排序）
> - 优势能力盘点（5 类 28 项选 5 排序）
> - 专业背景信息收集（含 AI 智能推荐行业/城市/薪资）
> - 三圈定位图（职业兴趣 ∩ 职业价值观 ∩ 职业胜任力）
> - AI 生涯规划定位报告（5 个匹配职业方向）
> - 目标岗位六边形雷达图 + 5 项成长建议
> - 报告底部操作（保存图片、跳转机会矩阵、跳转简历工坊）
>
> **Estimated Effort**: Large
> **Parallel Execution**: YES - 4 waves + Final
> **Critical Path**: Task 1 (types) → Task 3 (backend) → Task 8 (assessment engine) → Task 9 (main page) → Task 14 (report page) → Task 15 (growth advice) → Task 16 (footer actions) → F1-F4

---

## Context

### Original Request
用户要求根据 `doc/更新生涯规划师0405.txt` 设计文档，对职业规划模块进行完整升级。从现有的简单聊天式职业规划升级为结构化的 4 步评估流程。

### Interview Summary
**Key Discussions**:
- 设计文档非常详细（90 行），每个交互规则和输出格式都已明确
- 用户已完成简历工坊 6 项优化任务，对现有架构满意
- 使用 `pnpm run start:all` 启动项目（前端 :5173 + 后端 :3001）
- 技术栈: React + Vite + TailwindCSS + Express + DeepSeek API

**Research Findings**:
- 现有职业规划模块仅为 `CareerChatPage.tsx`（676 行）的聊天 + 思维导图 + 三圈模型
- AgentId.CAREER_PLANNER 已存在于 types.ts，后端 agent prompt 已存在于 server/agents.js
- 可复用组件: ChatPanel, MatchRadarChart (SVG 雷达图), CareerModelView (三圈图), ProgressBar, TemplateSelector 卡片选择, ResumeWizard 步骤向导, exportService (PDF/图片导出)
- 缺失组件: 拖拽排序库、多选组件、排序选择组件
- 项目无测试基础设施

---

## Work Objectives

### Core Objective
构建完整的 4 步 AI 生涯评估闭环系统，替代现有的简单聊天式职业规划，实现 20 分钟一站式生涯规划定位。

### Concrete Deliverables
- `types/careerAssessment.ts` — 评估相关类型定义
- `constants/careerData.ts` — 霍兰德/价值观/能力常量数据
- `server/agents.js` — 更新 career_planner agent prompt
- `server/careerAssessment.js` — 新增评估专用 API 端点
- `components/career/AssessmentEngine.tsx` — 核心评估流程引擎
- `components/career/HollandAssessment.tsx` — 霍兰德兴趣测评
- `components/career/ValueAssessment.tsx` — 职业价值观选择
- `components/career/CompetencyAssessment.tsx` — 优势能力盘点
- `components/career/BackgroundForm.tsx` — 专业背景信息收集
- `components/career/ProgressPanel.tsx` — 右侧进度面板 + 三圈图
- `components/career/SortSelect.tsx` — 可排序多选组件
- `components/career/CareerReport.tsx` — 生涯规划定位报告
- `components/career/GrowthAdvice.tsx` — 目标岗位成长建议
- `components/career/CareerRadarChart.tsx` — 六边形能力雷达图
- `components/career/ReportFooter.tsx` — 报告底部操作按钮
- `pages/CareerPlanningPage.tsx` — 新主页面（替代原 CareerChatPage）
- `services/careerAssessmentService.ts` — 评估服务层

### Definition of Done
- [ ] 用户从侧边栏点击"职业规划"进入新的评估流程
- [ ] 4 步评估流程完整可走通（霍兰德 → 价值观 → 能力 → 背景）
- [ ] 右侧进度面板实时更新三圈图和进度
- [ ] 评估完成后自动生成生涯规划报告
- [ ] 报告包含 5 个匹配职业方向（含岗位名、要求、任务、匹配依据）
- [ ] 用户可选择目标岗位查看六边形雷达图 + 5 项成长建议
- [ ] 报告可保存为图片、跳转机会矩阵、跳转简历工坊

### Must Have
- 中秋花车巡游场景的霍兰德测评（设计文档明确指定）
- 16 项职业价值观选 5 排序
- 5 类 28 项优势能力选 5 排序
- 专业背景 AI 智能推荐（行业/城市/薪资基于专业匹配）
- 三圈定位图（兴趣 ∩ 价值观 ∩ 胜任力）
- 六边形雷达图（6 维度：驱动力匹配/知识匹配/技能掌握/证书完备/实践匹配/优势契合）
- 5 项成长建议与雷达图短板一一对应
- 所有引导语按设计文档要求呈上启下
- 数据可迁移至简历工坊

### Must NOT Have (Guardrails)
- ❌ 不修改其他模块（简历工坊、机会矩阵、树洞）的核心逻辑
- ❌ 不引入重型图表库（recharts/chart.js/d3）— 使用纯 SVG
- ❌ 不引入拖拽排序库 — 使用点击排序 UI（上下箭头）
- ❌ 不修改现有的 AgentId 枚举值或 llmService 核心函数签名
- ❌ 不删除原 CareerChatPage.tsx（重命名为备份，保留原有路由能力）
- ❌ 不添加测试框架（项目无测试基础设施，不在此升级中引入）
- ❌ AI 过度注释 — 代码注释保持精简，不做 JSDoc 全覆盖
- ❌ 过度抽象 — 不做通用组件库，只为职业规划模块服务

### Design Decisions (Resolved)
- **评估交互模式**: 采用"表单引导模式"而非"ChatPanel 对话模式"。设计文档中的"对话引导"指引导语使用对话式语气（温暖、呈上启下），而非嵌入聊天组件。理由：4 步评估都是结构化选择（6选3/16选5/28选5/表单），ChatPanel 不适合这类精确选择交互。
- **步骤回退**: 不支持回到已完成步骤重新选择。一旦某步完成进入下一步，无法回退。用户如需修改只能重新开始整个评估。
- **AI 失败降级**: 网络错误重试 3 次（指数退避），超时 30s，失败后 UI 显示错误提示 + 重试按钮。

---

## Verification Strategy

> **ZERO HUMAN INTERVENTION** - ALL verification is agent-executed. No exceptions.

### Test Decision
- **Infrastructure exists**: NO
- **Automated tests**: None
- **Framework**: N/A

### QA Policy
Every task MUST include agent-executed QA scenarios.
Evidence saved to `.sisyphus/evidence/task-{N}-{scenario-slug}.{ext}`.

- **Frontend/UI**: Use Playwright — Navigate, interact, assert DOM, screenshot
- **API/Backend**: Use Bash (curl) — Send requests, assert status + response fields
- **Integration**: Use Playwright — Full flow from entry to report generation

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Start Immediately — foundation + data + backend):
├── Task 1: Type definitions [quick]
├── Task 2: Career assessment constants data [quick]
├── Task 3: Backend agent prompt + API endpoints [unspecified-high]
├── Task 4: SortSelect reusable component [visual-engineering]
├── Task 5: ProgressPanel with three-circle diagram [visual-engineering]
└── Task 6: CareerAssessmentService service layer [quick]

Wave 2 (After Wave 1 — core assessment components):
├── Task 7: HollandAssessment component (depends: 1,2,4,6) [deep]
├── Task 8: ValueAssessment component (depends: 1,2,4,6) [deep]
├── Task 9: CompetencyAssessment component (depends: 1,2,4,6) [deep]
├── Task 10: BackgroundForm component (depends: 1,6) [deep]
└── Task 11: AssessmentEngine orchestrator (depends: 1,6,7-10 partial) [ultrabrain]

Wave 3 (After Wave 2 — report + radar + integration):
├── Task 12: CareerRadarChart hexagonal SVG (depends: 1) [visual-engineering]
├── Task 13: CareerReport component (depends: 1,3,6,11) [deep]
├── Task 14: GrowthAdvice component (depends: 1,12) [deep]
├── Task 15: ReportFooter actions (depends: 6,13) [unspecified-high]
└── Task 16: CareerPlanningPage + route integration (depends: 5,11,13-15) [deep]

Wave FINAL (After ALL tasks — 4 parallel reviews):
├── Task F1: Plan compliance audit (oracle)
├── Task F2: Code quality review (unspecified-high)
├── Task F3: Real manual QA (unspecified-high + playwright)
└── Task F4: Scope fidelity check (deep)
-> Present results -> Get explicit user okay
```

### Dependency Matrix

| Task | Depends On | Blocks | Wave |
|------|-----------|--------|------|
| 1 | - | 7,8,9,10,11,12,13 | 1 |
| 2 | - | 7,8,9 | 1 |
| 3 | 1 | 13 | 1 |
| 4 | - | 7,8,9 | 1 |
| 5 | 1 | 16 | 1 |
| 6 | 1,3 | 7,8,9,10,11,13,15 | 1 |
| 7 | 1,2,4,6 | 11 | 2 |
| 8 | 1,2,4,6 | 11 | 2 |
| 9 | 1,2,4,6 | 11 | 2 |
| 10 | 1,6 | 11 | 2 |
| 11 | 1,6,7-10(partial) | 13,16 | 2 |
| 12 | 1 | 14 | 3 |
| 13 | 1,3,6,11 | 15,16 | 3 |
| 14 | 1,12 | 16 | 3 |
| 15 | 6,13 | 16 | 3 |
| 16 | 5,11,13-15 | F1-F4 | 3 |
| F1-F4 | 16 | - | FINAL |

### Agent Dispatch Summary

- **Wave 1**: 6 tasks — T1 `quick`, T2 `quick`, T3 `unspecified-high`, T4 `visual-engineering`, T5 `visual-engineering`, T6 `quick`
- **Wave 2**: 5 tasks — T7-T10 `deep`, T11 `ultrabrain`
- **Wave 3**: 5 tasks — T12 `visual-engineering`, T13-T14 `deep`, T15 `unspecified-high`, T16 `deep`
- **FINAL**: 4 tasks — F1 `oracle`, F2 `unspecified-high`, F3 `unspecified-high`, F4 `deep`

---

## TODOs

- [x] 1. 类型定义 — `types/careerAssessment.ts`

  **What to do**:
  - 创建 `types/careerAssessment.ts`，定义职业规划评估所需的全部 TypeScript 类型
  - 定义霍兰德类型枚举 `HollandType`: R(现实型)/I(研究型)/A(艺术型)/S(社会型)/E(企业型)/C(常规型)，含中英文标签和描述
  - 定义 `HollandAssessmentResult`: `{ code: string (如 "AIE"), types: [HollandType, HollandType, HollandType], interpretations: string[] }`
  - 定义 `CareerValue` 枚举/常量类型: 收入待遇/环境舒适/公平公正/平衡生活/工作稳定/持续挑战/成长发展/他人认可/人际和谐/管理权力/开拓创造/志趣满足/多样变化/独立自主/助人利他/人际拓展
  - 定义 `ValueAssessmentResult`: `{ selected: CareerValue[] (length 5, ranked), interpretations: string[] }`
  - 定义 `CompetencyCategory`: 战略思维类/执行落地类/影响带动类/人际关系类/自我管理类
  - 定义 `CompetencyItem`: `{ id: string, name: string, category: CompetencyCategory }`
  - 定义 `CompetencyAssessmentResult`: `{ selected: CompetencyItem[] (length 5, ranked), profile: string (如 "思考型"), interpretations: string[] }`
  - 定义 `BackgroundInfo`: `{ school: string, grade: string, major: string, industries: string[] (max 6), cities: string[], salaryRange: [number, number], skills: string, certifications: string }`
  - 定义 `AssessmentPhase` 枚举: `INTRO | HOLLAND | VALUES | COMPETENCY | BACKGROUND | REPORT | GROWTH`
  - 定义 `AssessmentState`: `{ phase: AssessmentPhase, hollandResult?: HollandAssessmentResult, valueResult?: ValueAssessmentResult, competencyResult?: CompetencyAssessmentResult, background?: BackgroundInfo }`
  - 定义 `CareerRecommendation`: `{ jobTitle: string, requirements: string, tasks: string, matchRationale: string, matchScore: number }`
  - 定义 `GrowthDimension` 枚举: `DRIVE_MATCH | KNOWLEDGE_MATCH | SKILL_MASTERY | CERT_READINESS | PRACTICE_MATCH | STRENGTH_FIT`
  - 定义 `RadarScore`: `{ dimension: GrowthDimension, score: number (0-10) }`
  - 定义 `GrowthAdvice`: `{ learning: string, research: string, practice: string, internship: string, longTermPath: string, radarScores: RadarScore[] }`
  - 在 `types.ts` 中 export career assessment types（或在 types.ts 中 import re-export）

  **Must NOT do**:
  - 不修改现有 AgentId 枚举
  - 不修改现有 UserProfile 接口（可扩展，不改原有字段）
  - 不引入外部类型库

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 纯类型定义文件，无逻辑实现，快速完成
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 2, 3, 4, 5, 6)
  - **Blocks**: Tasks 7, 8, 9, 10, 11, 12, 13
  - **Blocked By**: None

  **References**:
  - `types.ts:1-127` — 现有类型定义结构，含 AgentId 枚举、MindMapNode、UserProfile、ChatMessage 等，新类型需与此文件风格一致
  - `types/resume.ts` — 简历模块类型定义示例，展示了如何组织模块专属类型文件
  - `doc/更新生涯规划师0405.txt:16-53` — 所有评估步骤的数据结构来源，每项选择和输出格式都在这里定义
  - `doc/更新生涯规划师0405.txt:68-69` — 雷达图 6 维度定义：驱动力匹配/知识匹配/技能掌握/证书完备/实践匹配/优势契合
  - `doc/更新生涯规划师0405.txt:70-81` — 成长建议 5 项结构：学习/课题/实践/实习/长期路径

  **Acceptance Criteria**:
  - [ ] `types/careerAssessment.ts` 文件存在且 TypeScript 编译无错误
  - [ ] 所有枚举和接口覆盖设计文档中的全部数据结构
  - [ ] `tsc --noEmit` 无类型错误

  **QA Scenarios:**
  ```
  Scenario: TypeScript 编译验证
    Tool: Bash
    Preconditions: 项目依赖已安装
    Steps:
      1. 运行 `npx tsc --noEmit --pretty 2>&1 | Select-String "careerAssessment"`
      2. 确认输出为空（无错误）
    Expected Result: 无类型错误输出
    Failure Indicators: 出现 "error TS" 行
    Evidence: .sisyphus/evidence/task-1-tsc-compile.txt

  Scenario: 类型完整性检查
    Tool: Bash (grep)
    Preconditions: types/careerAssessment.ts 存在
    Steps:
      1. 检查文件包含 "HollandType", "CareerValue", "CompetencyCategory", "AssessmentPhase", "GrowthDimension", "CareerRecommendation"
      2. 每个类型都有对应的 export 语句
    Expected Result: 所有 6 个核心类型均存在且 exported
    Failure Indicators: 任一类型缺失或未导出
    Evidence: .sisyphus/evidence/task-1-type-check.txt
  ```

  **Commit**: YES (groups with Wave 1)
  - Message: `feat(career): add career assessment type definitions`
  - Files: `types/careerAssessment.ts`

---

- [x] 2. 评估常量数据 — `constants/careerData.ts`

  **What to do**:
  - 创建 `constants/careerData.ts`，定义职业规划评估所需的所有静态数据
  - **霍兰德 6 类型数据**: 每个类型含 `code`(R/I/A/S/E/C)、`name`(中文)、`scenario`(中秋花车巡游任务描述)、`traits`(兴趣特质描述)、`careers`(典型职业方向 3-5 个)
    - R 现实型: 技术搭建组 — 结构组装、设备调试、落地执行
    - I 研究型: 调研策划组 — 资料分析、方案撰写、流程优化
    - A 艺术型: 创意设计组 — 设计花车、图案、灯光装饰
    - S 社会型: 表演组织组 — 节目组织、观众引导、服务他人
    - E 企业型: 统筹指挥组 — 任务分配、进度把控、带队推进
    - C 常规型: 文案宣传组 — 文案撰写、信息整理、规则执行
  - **霍兰德组合解释模板**: 常见 3 字母组合的解释模板（用于 AI 填充或预设模板）
  - **16 项职业价值观**: 每项含 `id`、`name`(中文)、`description`(简短描述)。按设计文档列举: 收入待遇、环境舒适、公平公正、平衡生活、工作稳定、持续挑战、成长发展、他人认可、人际和谐、管理权力、开拓创造、志趣满足、多样变化、独立自主、助人利他、人际拓展
  - **28 项优势能力**: 按 5 大类组织，每项含 `id`、`name`、`category`
    - 战略思维类(5): 逻辑分析、学习能力、创新创造、前瞻规划、信息搜集
    - 执行落地类(6): 成就驱动、责任心强、细节把控、抗压抗挫、执行力强、统筹安排
    - 影响带动类(4): 沟通表达、演讲呈现、说服力、号召力、自信果断
    - 人际关系类(6): 团队协作、同理心、人际和谐、包容开放、乐于助人、信任建立
    - 自我管理类(5): 自律坚持、情绪稳定、目标导向、独立自主、责任感
  - **行业分类数据**: 按招聘网站常见行业分类整理（互联网/金融/教育/医疗/制造/咨询等 15-20 个行业）
  - **城市产业集群映射**: 主要城市与其产业集群的映射（如 深圳=互联网/硬件, 上海=金融/咨询, 杭州=电商/互联网）
  - **薪资参考数据**: 按院校层次和专业的薪资范围参考

  **Must NOT do**:
  - 不修改现有 `constants.ts` 文件
  - 不在常量中硬编码 AI prompt（prompt 放在 server/agents.js）
  - 数据量适度，行业/城市数据不需要穷尽全部

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: 纯数据文件，整理常量定义
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 3, 4, 5, 6)
  - **Blocks**: Tasks 7, 8, 9
  - **Blocked By**: None

  **References**:
  - `doc/更新生涯规划师0405.txt:18` — 霍兰德中秋花车巡游 6 大任务组的名称和描述
  - `doc/更新生涯规划师0405.txt:25` — 16 项职业价值观完整列表
  - `doc/更新生涯规划师0405.txt:33-37` — 5 类 28 项优势能力完整列表
  - `doc/更新生涯规划师0405.txt:45-53` — 行业/城市/薪资的交互要求
  - `constants.ts:1-184` — 现有常量文件结构，了解命名和导出风格

  **Acceptance Criteria**:
  - [ ] `constants/careerData.ts` 文件存在且编译无错误
  - [ ] 霍兰德 6 类型数据完整，每项含 code/name/scenario/traits/careers
  - [ ] 16 项职业价值观数据完整
  - [ ] 5 类 28 项优势能力数据完整
  - [ ] 行业/城市/薪资参考数据存在

  **QA Scenarios:**
  ```
  Scenario: 数据完整性验证
    Tool: Bash (grep)
    Preconditions: constants/careerData.ts 存在
    Steps:
      1. 使用 grep 检查文件包含 "export const hollandTypes" 和 hollandTypes 数组长度为 6
      2. 检查包含 "export const careerValues" 且长度为 16
      3. 检查包含 "export const competencyItems" 且长度为 28
      4. 检查包含 "export const industries", "export const cityIndustryMap", "export const salaryReference"
    Expected Result: 所有关键数据集存在且长度正确
    Failure Indicators: 数据集缺失或长度不对
    Evidence: .sisyphus/evidence/task-2-data-check.txt

  Scenario: TypeScript 编译
    Tool: Bash
    Steps:
      1. `npx tsc --noEmit` 无错误
    Expected Result: 编译通过
    Evidence: .sisyphus/evidence/task-2-tsc.txt
  ```

  **Commit**: YES (groups with Wave 1)
  - Message: `feat(career): add career assessment constants and reference data`
  - Files: `constants/careerData.ts`

---

- [x] 3. 后端 Agent Prompt + API 端点

  **What to do**:
  - 更新 `server/agents.js` 中 `career_planner` 的系统 prompt，使其支持新的 4 步评估模式
    - 新 prompt 需指导 AI 根据 AssessmentPhase 返回对应格式的内容
    - 霍兰德结果解释（单字母 + 3 字母组合解释）
    - 价值观解读
    - 能力画像分析 + 类型分类（思考型/执行型/人际型/领导型）
    - 报告生成：5 个匹配职业方向（含岗位名/要求/任务/匹配依据）
    - 成长建议生成：5 项建议 + 6 维雷达分数计算逻辑
  - 创建 `server/careerAssessment.js`，新增专用 API 端点
    - `POST /api/career/holland-interpret` — 接收 3 个 HollandType，返回 AI 生成的代码解释
    - `POST /api/career/values-interpret` — 接收 5 个 CareerValue，返回每条价值观特质解读
    - `POST /api/career/competency-interpret` — 接收 5 个 CompetencyItem，返回能力特质解读 + 综合优势画像
    - `POST /api/career/generate-report` — 接收完整 AssessmentState，生成 5 个职业方向推荐
    - `POST /api/career/generate-growth` — 接收推荐岗位 + 用户数据，生成雷达分数 + 5 项成长建议
    - `POST /api/career/recommend-industries` — 接收学校+专业，返回推荐的行业列表
    - `POST /api/career/recommend-cities` — 接收专业+行业，返回推荐的产业集群城市
    - `POST /api/career/salary-benchmark` — 接收学校+专业，返回薪资参考范围
  - 在 `server/server.js` 中注册新路由
  - 复用现有的 `streamDeepSeek()` 和 session 管理机制

  **Must NOT do**:
  - 不修改现有 `/api/chat` 端点
  - 不修改现有 session 管理核心逻辑
  - 不删除原有 career_planner agent prompt（在其基础上扩展）

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: 后端 API 设计 + AI prompt 工程需要深入理解业务逻辑
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES (但在 Wave 1 内延后启动，等 Task 1 完成后立即开始)
  - **Parallel Group**: Wave 1 (与 T1/T2/T4/T5 并行启动，但 T3 本身等 T1 完成后才启动)
  - **Blocks**: Tasks 6, 13
  - **Blocked By**: Task 1 (需要类型定义)
  - **Wave 1 内启动链**: T1 → T3 (T2/T4/T5 与 T1 真正并行)

  **References**:
  - `server/agents.js:1-311` — 现有 agent prompt 结构，需在其中更新 career_planner prompt
  - `server/api.js:139-252` — `streamDeepSeek()` 函数，新的 API 端点需复用此函数调用 DeepSeek
  - `server/api.js:33-50` — session 管理机制 (getSession/getDefaultMemory)
  - `server/server.js:96-111` — 路由注册模式
  - `doc/更新生涯规划师0405.txt:59-82` — 报告和成长建议的完整输出规范

  **Acceptance Criteria**:
  - [ ] `server/careerAssessment.js` 文件存在
  - [ ] `server/server.js` 注册了所有新路由
  - [ ] `server/agents.js` 中 career_planner prompt 已更新
  - [ ] 所有 API 端点可通过 curl 测试（返回 200 或正确的流式响应）

  **QA Scenarios:**
  ```
  Scenario: API 端点注册验证
    Tool: Bash (curl)
    Preconditions: 后端服务已启动 (node server/server.js)
    Steps:
      1. `curl -X POST http://localhost:3001/api/career/holland-interpret -H "Content-Type: application/json" -d "{\"types\":[\"A\",\"I\",\"E\"]}" -s -o /dev/null -w "%{http_code}"`
      2. 确认返回 200 或 4xx（非 404）
    Expected Result: 端点存在（非 404）
    Failure Indicators: 返回 404
    Evidence: .sisyphus/evidence/task-3-api-check.txt

  Scenario: 报告生成端点功能
    Tool: Bash (curl)
    Preconditions: 后端运行中，DEEPSEEK_API_KEY 有效
    Steps:
      1. 向 `/api/career/generate-report` 发送包含 AssessmentState 的请求
      2. 验证返回包含 5 个 CareerRecommendation 结构
    Expected Result: 返回 JSON 含 jobTitle/requirements/tasks/matchRationale
    Failure Indicators: 返回错误或结构不符
    Evidence: .sisyphus/evidence/task-3-report-gen.txt
  ```

  **Commit**: YES (groups with Wave 1)
  - Message: `feat(career): add career assessment API endpoints and agent prompt`
  - Files: `server/careerAssessment.js`, `server/agents.js`, `server/server.js`

---

- [x] 4. SortSelect 可排序多选组件

  **What to do**:
  - 创建 `components/career/SortSelect.tsx`，实现"选择 + 排序"通用交互组件
  - 功能：
    - 展示一组可选项（卡片/标签样式），点击选中/取消
    - 支持最大选择数量限制 (`maxSelect` prop)
    - 已选项显示序号标记（①②③④⑤）
    - 已选项可通过上下箭头调整排序
    - 已选项高亮显示，未选项灰显
    - 达到最大选择数后，未选项变为 disabled 状态
  - Props:
    - `items: { id: string, name: string, description?: string, category?: string }[]`
    - `selected: string[]` (已选 id 列表，有序)
    - `onSelectionChange: (selected: string[]) => void`
    - `maxSelect: number`
    - `groupByCategory?: boolean` (是否按分类展示)
    - `disabled?: boolean`
  - 样式：
    - 深色主题，与项目整体风格一致 (bg-white dark:bg-zinc-900)
    - 选中项: 蓝紫色边框 + 序号标记 + 浅色背景
    - 未选中项: 默认边框，hover 时轻微高亮
    - 已达上限: 未选项降低透明度 + cursor-not-allowed
    - 过渡动画: `transition-all duration-200`
  - 参考现有 `TemplateSelector.tsx` 的卡片选择样式

  **Must NOT do**:
  - 不引入拖拽库（使用点击 + 箭头排序）
  - 不过度抽象为完全通用组件 — 只需满足职业规划模块需求

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: 交互式 UI 组件，需要良好的视觉设计和动效
  - **Skills**: [`/frontend-ui-ux`]
    - `/frontend-ui-ux`: 需要精心设计卡片选择交互的视觉体验

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 2, 3, 5, 6)
  - **Blocks**: Tasks 7, 8, 9
  - **Blocked By**: None

  **References**:
  - `components/TemplateSelector.tsx` — 现有卡片选择组件，参考其点击选中/hover/边框高亮样式模式
  - `components/shared/ProgressBar.tsx` — 共享组件的 props 接口风格
  - `tailwind.config.js:22-35` — 自定义动画 keyframes（fadeIn, slideUp）
  - `pages/CareerChatPage.tsx:111-316` — 整体深色 HUD 风格参考

  **Acceptance Criteria**:
  - [ ] `components/career/SortSelect.tsx` 文件存在
  - [ ] 组件可渲染一组卡片，点击可选中/取消
  - [ ] 选中后显示序号标记
  - [ ] 达到 maxSelect 后未选项变为 disabled
  - [ ] 可通过箭头调整已选项排序
  - [ ] TypeScript 编译无错误

  **QA Scenarios:**
  ```
  Scenario: SortSelect 基本交互
    Tool: Playwright
    Preconditions: 前端运行中，在测试页面渲染 SortSelect
    Steps:
      1. 渲染 SortSelect 传入 8 个 items, maxSelect=3
      2. 点击第 1 个 item → 验证显示 "①" 标记
      3. 点击第 3 个 item → 验证显示 "②" 标记
      4. 点击第 5 个 item → 验证显示 "③" 标记
      5. 验证其余 items 变为 disabled (opacity 降低)
      6. 点击第 1 个 item 取消选择 → 验证序号更新
    Expected Result: 选择/取消/排序/disabled 行为正确
    Failure Indicators: 序号不更新、disabled 不生效、点击无响应
    Evidence: .sisyphus/evidence/task-4-sort-select.png

  Scenario: 排序调整
    Tool: Playwright
    Steps:
      1. 选中 3 个 items
      2. 点击第 2 个已选项的"下移"箭头
      3. 验证排序从 [①A, ②B, ③C] 变为 [①A, ②C, ③B]
    Expected Result: 排序正确调整
    Evidence: .sisyphus/evidence/task-4-sort-reorder.png
  ```

  **Commit**: YES (groups with Wave 1)
  - Message: `feat(career): add SortSelect component for ranked multi-selection`
  - Files: `components/career/SortSelect.tsx`

---

- [x] 5. ProgressPanel 进度面板 + 三圈定位图

  **What to do**:
  - 创建 `components/career/ProgressPanel.tsx`，实现右侧 1/5 进度面板
  - 功能：
    - 可折叠/展开的侧边面板（默认展开，点击按钮可收起只留图标）
    - 展开时上方显示三圈定位图（职业兴趣 ∩ 职业价值观 ∩ 职业胜任力）
    - 下方显示 4 步进度条，每步显示完成状态
    - 三圈图实时反映用户当前完成的评估维度
    - 三圈类似金字塔结构，三圈相交点为职业定位点（当所有维度完成后高亮）
  - 三圈图实现：
    - 基于 `CareerChatPage.tsx` 中现有的 `CareerModelView` SVG 三圈图进行适配
    - 将三个圈改为: 职业兴趣(霍兰德结果) / 职业驱动力(价值观结果) / 职业胜任力(能力+背景)
    - 每完成一步，对应的圈从灰色变为有颜色（渐变填充）
    - 三圈全部完成时，中心交点高亮并显示"定位完成"
  - 进度条：
    - 4 个步骤: 职业兴趣 → 职业驱动力 → 优势能力 → 专业背景
    - 每步显示: 图标 + 名称 + ✓/进行中/未开始 状态
    - 当前步骤脉冲动画提示
  - Props:
    - `assessmentState: AssessmentState`
    - `collapsed: boolean`
    - `onToggleCollapse: () => void`

  **Must NOT do**:
  - 不引入图表库
  - 不修改原 CareerChatPage.tsx 中的 CareerModelView（复制后改造）

  **Recommended Agent Profile**:
  - **Category**: `visual-engineering`
    - Reason: SVG 可视化 + 动画效果 + 进度 UI，纯视觉工程
  - **Skills**: [`/frontend-ui-ux`]
    - `/frontend-ui-ux`: 三圈图可视化设计需要精细的视觉打磨

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1, 2, 3, 4, 6)
  - **Blocks**: Task 16
  - **Blocked By**: Task 1 (需要 AssessmentState 类型)

  **References**:
  - `pages/CareerChatPage.tsx:111-316` — **关键参考**: 现有 `CareerModelView` 三圈 SVG 实现，含渐变填充、扫描动画、HUD 风格。复用此 SVG 结构并改造三个圈的语义
  - `components/shared/ProgressBar.tsx` — 进度条组件，参考其颜色/尺寸/动画 props
  - `components/ResumeWizard.tsx:132-201` — 步骤指示器模式（step indicator + progress bar）
  - `doc/更新生涯规划师0405.txt:9-10` — 右侧面板布局和三圈图的详细描述

  **Acceptance Criteria**:
  - [ ] `components/career/ProgressPanel.tsx` 文件存在
  - [ ] 面板可折叠/展开
  - [ ] 三圈 SVG 正确渲染，3 个圈分别代表兴趣/价值观/胜任力
  - [ ] 未完成的圈显示灰色，完成后变为有颜色
  - [ ] 进度条显示 4 步状态
  - [ ] TypeScript 编译无错误

  **QA Scenarios:**
  ```
  Scenario: ProgressPanel 渲染与折叠
    Tool: Playwright
    Steps:
      1. 渲染 ProgressPanel（assessmentState.phase = HOLLAND）
      2. 验证三圈图可见，兴趣圈有颜色，其余灰色
      3. 点击折叠按钮 → 验证面板收起只留图标
      4. 点击展开 → 验证面板恢复
    Expected Result: 折叠/展开正常，三圈状态反映评估进度
    Failure Indicators: 面板不折叠、三圈颜色不更新
    Evidence: .sisyphus/evidence/task-5-progress-panel.png

  Scenario: 完成状态三圈图
    Tool: Playwright
    Steps:
      1. 渲染 ProgressPanel（全部 4 步完成状态）
      2. 验证三个圈全部有颜色
      3. 验证中心交点高亮
      4. 验证进度条全部显示 ✓
    Expected Result: 全完成状态正确展示
    Evidence: .sisyphus/evidence/task-5-complete-state.png
  ```

  **Commit**: YES (groups with Wave 1)
  - Message: `feat(career): add ProgressPanel with three-circle career positioning diagram`
  - Files: `components/career/ProgressPanel.tsx`

---

- [x] 6. CareerAssessmentService 服务层

  **What to do**:
  - 创建 `services/careerAssessmentService.ts`，封装所有职业评估相关的 API 调用
  - 功能：
    - `interpretHolland(types: HollandType[]): Promise<HollandAssessmentResult>` — 调用后端解读霍兰德结果
    - `interpretValues(values: CareerValue[]): Promise<ValueAssessmentResult>` — 调用后端解读价值观
    - `interpretCompetency(items: CompetencyItem[]): Promise<CompetencyAssessmentResult>` — 调用后端解读能力
    - `generateReport(state: AssessmentState): Promise<CareerRecommendation[]>` — 生成 5 个职业推荐
    - `generateGrowth(job: CareerRecommendation, state: AssessmentState, practiceInfo: string): Promise<GrowthAdvice>` — 生成成长建议
    - `getIndustryRecommendations(school: string, major: string): Promise<string[]>` — 获取 AI 推荐行业
    - `getCityRecommendations(major: string, industries: string[]): Promise<string[]>` — 获取推荐城市
    - `getSalaryBenchmark(school: string, major: string): Promise<{min: number, max: number, peerAvg: number}>` — 获取薪资参考
    - `saveAssessmentState(state: AssessmentState): void` — 保存到 localStorage（使用现有 saveAgentState 模式）
    - `loadAssessmentState(): AssessmentState | null` — 从 localStorage 恢复
    - `migrateToResume(state: AssessmentState): object` — 将评估数据转换为简历模块可用的格式
  - 所有 API 调用支持流式响应（可选），使用现有的 fetch 模式
  - 错误处理：网络错误重试（最多 3 次，指数退避）、超时处理（30s）、降级策略（失败时返回错误信息 + UI 显示重试按钮，不静默失败）

  **Must NOT do**:
  - 不修改现有 llmService.ts 的函数签名
  - 不修改 saveAgentState/loadAgentState 的实现

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: API 调用封装层，模式明确
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: PARTIAL (Wave 1 内最晚启动，等 T1+T3 完成后才开始)
  - **Parallel Group**: Wave 1 (启动链末端: T1 → T3 → T6)
  - **Blocks**: Tasks 7, 8, 9, 10, 11, 13, 15
  - **Blocked By**: Task 1 (类型), Task 3 (API 端点)
  - **Wave 1 内启动链**: T1 → T3 → T6 (T2/T4/T5 与此链并行)

  **References**:
  - `services/llmService.ts:282-366` — `sendMessageToBackend()` 函数，参考其 fetch 模式、错误处理、流式回调
  - `services/llmService.ts:38-54` — `saveAgentState()`/`loadAgentState()` 模式
  - `hooks/useResumeData.ts` — localStorage 持久化 + debounce save 模式
  - `server/careerAssessment.js` — Task 3 创建的 API 端点，service 层需对接这些端点

  **Acceptance Criteria**:
  - [ ] `services/careerAssessmentService.ts` 文件存在
  - [ ] 所有 API 调用函数已实现
  - [ ] localStorage 持久化函数已实现
  - [ ] `migrateToResume()` 可将评估数据转为简历格式
  - [ ] TypeScript 编译无错误

  **QA Scenarios:**
  ```
  Scenario: Service 层 API 调用
    Tool: Bash (curl + node)
    Preconditions: 后端运行中
    Steps:
      1. 在 node REPL 中 import careerAssessmentService
      2. 调用 `interpretHolland(['A','I','E'])` 
      3. 验证返回 HollandAssessmentResult 结构
    Expected Result: API 调用成功，返回结构化数据
    Failure Indicators: 网络错误或返回格式不符
    Evidence: .sisyphus/evidence/task-6-service-test.txt

  Scenario: localStorage 持久化
    Tool: Playwright
    Steps:
      1. 调用 saveAssessmentState({ phase: 'HOLLAND', hollandResult: {...} })
      2. 刷新页面
      3. 调用 loadAssessmentState()
      4. 验证数据完整恢复
    Expected Result: 数据持久化并恢复成功
    Evidence: .sisyphus/evidence/task-6-persistence.png
  ```

  **Commit**: YES (groups with Wave 1)
  - Message: `feat(career): add career assessment service layer`
  - Files: `services/careerAssessmentService.ts`

---

- [x] 7. HollandAssessment 霍兰德职业兴趣测评组件

  **What to do**:
  - 创建 `components/career/HollandAssessment.tsx`
  - 实现中秋花车巡游场景的霍兰德 6 类型选择
  - UI 流程：
    1. 显示引导语："了解自己的职业兴趣，能帮你看清适合的方向..."（按设计文档原文）
    2. 展示中秋花车巡游场景描述
    3. 展示 6 大任务组卡片（使用 SortSelect 组件，maxSelect=3）
    4. 用户选择 3 个后，调用 `careerAssessmentService.interpretHolland()` 获取 AI 解读
    5. 显示 AI 生成的解读内容：
       - 三大职业倾向代码（如 A→I→E）
       - 每个字母的单独解释（兴趣特质 + 典型职业方向）
       - 三字母组合的整体解释
    6. 显示"继续下一步"按钮
  - 使用 `ChatPanel` 的对话样式展示引导语和 AI 回复（或使用自定义气泡样式）
  - 引导语按设计文档原文呈现

  **Must NOT do**:
  - 不修改 ChatPanel 组件
  - 不在组件内直接调用 fetch（通过 service 层）

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 复杂交互组件，包含多步骤 UI + AI 调用 + 结果展示
  - **Skills**: [`/frontend-ui-ux`]
    - `/frontend-ui-ux`: 卡片选择交互设计

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 8, 9, 10)
  - **Parallel Group**: Wave 2
  - **Blocks**: Task 11
  - **Blocked By**: Tasks 1, 2, 4, 6

  **References**:
  - `doc/更新生涯规划师0405.txt:16-19` — **关键**: 霍兰德模块完整需求，含引导语、场景描述、6 任务组、交互规则、输出格式
  - `components/career/SortSelect.tsx` — Task 4 创建的选择组件，直接复用
  - `constants/careerData.ts` — Task 2 创建的霍兰德类型数据
  - `services/careerAssessmentService.ts` — Task 6 创建的 API 调用函数
  - `types/careerAssessment.ts` — Task 1 创建的类型定义
  - `components/ChatPanel.tsx` — 对话气泡样式参考（不修改，只参考 markdown 渲染模式）

  **Acceptance Criteria**:
  - [ ] `components/career/HollandAssessment.tsx` 文件存在
  - [ ] 引导语正确显示（按设计文档原文）
  - [ ] 6 大任务组卡片可展示和选择
  - [ ] 限制最多选 3 个，选择后调用 AI 解读
  - [ ] AI 解读显示 3 字母代码 + 单字母解释 + 组合解释
  - [ ] "继续下一步"按钮可用
  - [ ] TypeScript 编译无错误

  **QA Scenarios:**
  ```
  Scenario: 霍兰德测评完整流程
    Tool: Playwright
    Preconditions: 前后端运行中，进入霍兰德测评步骤
    Steps:
      1. 验证引导语显示"了解自己的职业兴趣"
      2. 验证 6 个任务组卡片可见（创意设计组/调研策划组/技术搭建组/表演组织组/统筹指挥组/文案宣传组）
      3. 点击"创意设计组" → 验证显示 "①" 标记
      4. 点击"调研策划组" → 验证显示 "②" 标记
      5. 点击"统筹指挥组" → 验证显示 "③" 标记
      6. 验证其余 3 个卡片变为 disabled
      7. 等待 AI 解读加载
      8. 验证显示 "A→I→E" 代码
      9. 验证包含每个字母的解释和组合解释
      10. 点击"继续下一步"
    Expected Result: 完整选择 → AI 解读 → 下一步 流程畅通
    Failure Indicators: 卡片不可点击、AI 不返回解读、代码不显示
    Evidence: .sisyphus/evidence/task-7-holland-flow.png

  Scenario: 取消重选
    Tool: Playwright
    Steps:
      1. 选择 2 个卡片
      2. 取消第 1 个选择 → 验证序号更新
      3. 重新选择其他卡片
    Expected Result: 取消/重选交互正确
    Evidence: .sisyphus/evidence/task-7-holland-reselect.png
  ```

  **Commit**: YES (groups with Wave 2)
  - Message: `feat(career): implement Holland vocational interest assessment`
  - Files: `components/career/HollandAssessment.tsx`

---

- [x] 8. ValueAssessment 职业价值观选择组件

  **What to do**:
  - 创建 `components/career/ValueAssessment.tsx`
  - UI 流程：
    1. 显示呈上启下引导语："职业兴趣决定你喜欢做什么，职业价值观决定你做什么更有动力..."（按设计文档原文）
    2. 引入场景："假设你入职新公司，选出最在意、最不能妥协的 5 项"
    3. 展示 16 项职业价值观卡片（使用 SortSelect 组件，maxSelect=5，按列表展示）
    4. 每项价值观显示名称 + 简短描述
    5. 用户选择 5 项并排序后，调用 `careerAssessmentService.interpretValues()` 获取 AI 解读
    6. 显示前 5 项核心职业价值观及每条特质解读
    7. 显示"继续下一步"按钮
  - 引导语需先对霍兰德结果做简要反馈（引用上一步结果），再引出价值观探索

  **Must NOT do**:
  - 不在引导语中硬编码 AI prompt
  - 不修改 SortSelect 组件

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: 复杂交互组件，含引导语 + 16 项选择 + AI 解读
  - **Skills**: [`/frontend-ui-ux`]

  **Parallelization**:
  - **Can Run In Parallel**: YES (with Tasks 7, 9, 10)
  - **Parallel Group**: Wave 2
  - **Blocks**: Task 11
  - **Blocked By**: Tasks 1, 2, 4, 6

  **References**:
  - `doc/更新生涯规划师0405.txt:22-27` — **关键**: 价值观模块完整需求，含引导语、16 项列表、交互规则、输出格式
  - `components/career/SortSelect.tsx` — 选择 + 排序组件
  - `constants/careerData.ts` — 16 项职业价值观数据
  - `services/careerAssessmentService.ts` — API 调用

  **Acceptance Criteria**:
  - [ ] `components/career/ValueAssessment.tsx` 文件存在
  - [ ] 引导语包含对霍兰德结果的反馈
  - [ ] 16 项价值观卡片正确展示（名称+描述）
  - [ ] 限选 5 项并支持排序
  - [ ] AI 解读显示每条价值观特质解读
  - [ ] TypeScript 编译无错误

  **QA Scenarios:**
  ```
  Scenario: 价值观选择完整流程
    Tool: Playwright
    Steps:
      1. 验证引导语显示"职业兴趣决定你喜欢做什么"
      2. 验证 16 项价值观卡片可见
      3. 依次选择 5 项
      4. 调整排序（将第 3 项上移到第 1）
      5. 等待 AI 解读
      6. 验证显示 5 项价值观及解读
    Expected Result: 完整流程畅通
    Evidence: .sisyphus/evidence/task-8-values-flow.png

  Scenario: 超出选择限制
    Tool: Playwright
    Steps:
      1. 选择 5 项
      2. 尝试选择第 6 项 → 验证被阻止
    Expected Result: 第 6 项不可选
    Evidence: .sisyphus/evidence/task-8-values-limit.png
  ```

  **Commit**: YES (groups with Wave 2)
  - Message: `feat(career): implement career values assessment`
  - Files: `components/career/ValueAssessment.tsx`

---

- [x] 9. CompetencyAssessment 优势能力盘点组件
- [x] 10. BackgroundForm 专业背景信息收集组件
- [x] 11. AssessmentEngine 评估流程引擎
- [x] 12. CareerRadarChart 六边形能力雷达图
- [x] 13. CareerReport 生涯规划定位报告组件
- [x] 14. GrowthAdvice 目标岗位成长建议组件
- [x] 15. ReportFooter 报告底部操作按钮
- [x] 16. CareerPlanningPage 主页面 + 路由集成
- [x] F1. **Plan Compliance Audit** — `oracle`
- [x] F2. **Code Quality Review** — `unspecified-high`
- [x] F3. **Real Manual QA** — `unspecified-high` (+ `playwright` skill)
- [x] F4. **Scope Fidelity Check** — `deep`
  For each task: read "What to do", read actual diff. Verify 1:1 — everything in spec was built, nothing beyond spec was built. Check "Must NOT do" compliance. Flag unaccounted changes.
  Output: `Tasks [N/N compliant] | Contamination [CLEAN/N issues] | Unaccounted [CLEAN/N files] | VERDICT`

---

## Commit Strategy

- **Wave 1**: `feat(career): add type definitions, constants, and backend for career assessment` - types/careerAssessment.ts, constants/careerData.ts, server/agents.js, server/careerAssessment.js
- **Wave 1**: `feat(career): add SortSelect, ProgressPanel, and AssessmentService` - components/career/SortSelect.tsx, components/career/ProgressPanel.tsx, services/careerAssessmentService.ts
- **Wave 2**: `feat(career): implement 4-step assessment flow components` - HollandAssessment, ValueAssessment, CompetencyAssessment, BackgroundForm, AssessmentEngine
- **Wave 3**: `feat(career): add report, radar chart, growth advice, and page integration` - CareerReport, CareerRadarChart, GrowthAdvice, ReportFooter, CareerPlanningPage
- **Final**: `feat(career): complete career planning module upgrade` - route integration, App.tsx

---

## Success Criteria

### Verification Commands
```bash
pnpm run dev  # Frontend starts without errors
node server/server.js  # Backend starts without errors
# Navigate to http://localhost:5173/ → career planning assessment flow loads
# Complete 4-step assessment → report generates with 5 job recommendations
# Select a job → radar chart + growth advice appears
# Save report as image works
# Jump to resume workshop preserves assessment data
```

### Final Checklist
- [ ] All "Must Have" present
- [ ] All "Must NOT Have" absent
- [ ] 4-step assessment flow complete and functional
- [ ] Report generates with 5 matched career directions
- [ ] Hexagonal radar chart renders with 6 dimensions
- [ ] Growth advice corresponds to radar chart gaps
- [ ] Footer actions all functional (save image, jump matrix, jump resume)
- [ ] No changes to other modules' core logic
