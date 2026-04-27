# Career Planner Upgrade - Learnings & Decisions

## Project Conventions
- React 18 + TypeScript + Vite + TailwindCSS
- Dark theme primary, light theme secondary
- SVG for all visualizations (no chart libraries)
- Pure CSS transitions for animations
- Component naming: PascalCase, files in components/career/

## Key Decisions
- Assessment uses "form guide mode" not ChatPanel (structured selections)
- No step back once completed - user must restart
- AI failure: retry 3x with exponential backoff, 30s timeout
- Original CareerChatPage preserved as backup at /career-chat

## Architecture Patterns
- Service layer: services/careerAssessmentService.ts wraps all API calls
- State persistence: localStorage via saveAgentState pattern
- Type definitions: types/careerAssessment.ts (module-specific)
- Constants: constants/careerData.ts (static data)
- Components: components/career/*.tsx

## Reference Files
- types.ts: AgentId, UserProfile, ChatMessage, MindMapData
- types/resume.ts: ResumeMode, ResumeData patterns
- server/agents.js: Agent prompt structure
- server/api.js: streamDeepSeek, session management
- server/server.js: Route registration pattern
- components/ChatPanel.tsx: Mobile tabs, layout pattern
- components/TemplateSelector.tsx: Card selection UI pattern
- components/ResumeWizard.tsx: Step indicator pattern
- pages/CareerChatPage.tsx: CareerModelView SVG (three-circle diagram)
- components/diagnosis/MatchRadarChart.tsx: SVG radar chart pattern
- services/exportService.ts: html2canvas export pattern
- services/llmService.ts: fetch pattern, error handling

## Design Document Key Points
- 4 steps: Holland → Values → Competency → Background
- Holland: 6 types (R/I/A/S/E/C), choose 3, get 3-letter code
- Values: 16 items, choose 5 and rank
- Competency: 5 categories, 28 items, choose 5 and rank
- Background: school, grade, major, industries(max 6), cities, salary range, skills/certifications
- Report: 5 career recommendations with job title/requirements/tasks/match rationale
- Growth advice: 5 items + 6-dimension radar chart
- Footer: 5 actions (external tests, save image, jobs, resume workshop)

## Wave 1 Task 4 - SortSelect
- `components/career/SortSelect.tsx` implements a controlled selection + ordering component: parents own ordered `selected` ids and receive updates via `onSelectionChange`.
- Uses click-to-toggle with max-select locking; when limit is reached, unselected cards become disabled with reduced opacity and `cursor-not-allowed`.
- Ordering uses explicit up/down buttons on selected cards only; no drag-and-drop dependency introduced.
- Selection styling follows `TemplateSelector` patterns: rounded card, border highlight, subtle selected background, and `transition-all duration-200`.
