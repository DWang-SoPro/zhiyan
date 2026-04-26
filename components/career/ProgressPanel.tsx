import React, { useId } from 'react';
import {
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleDot,
  Compass,
  GraduationCap,
  Heart,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import { ProgressBar } from '../shared/ProgressBar';
import { AssessmentPhase, AssessmentState } from '../../types/careerAssessment';

interface ProgressPanelProps {
  assessmentState: AssessmentState;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

type StepStatus = 'completed' | 'current' | 'pending';

interface AssessmentStep {
  id: 'interest' | 'values' | 'competency' | 'background';
  name: string;
  shortName: string;
  phase: AssessmentPhase;
  icon: React.ElementType;
  accent: 'rose' | 'amber' | 'sky' | 'emerald';
  isCompleted: boolean;
}

interface ModelCircle {
  id: 'interest' | 'values' | 'competency';
  code: string;
  label: string;
  title: string;
  hint: string;
  cx: number;
  cy: number;
  radius: number;
  completed: boolean;
  active: boolean;
  color: string;
  softColor: string;
  gradientId: string;
  textClass: string;
}

const ACCENT_STYLES = {
  rose: {
    active: 'border-rose-200 bg-rose-50/70 text-rose-700 shadow-rose-500/10 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300',
    dot: 'bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.55)]',
    icon: 'text-rose-500 dark:text-rose-300',
    connector: 'bg-rose-500 dark:bg-rose-400',
  },
  amber: {
    active: 'border-amber-200 bg-amber-50/70 text-amber-700 shadow-amber-500/10 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300',
    dot: 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.55)]',
    icon: 'text-amber-500 dark:text-amber-300',
    connector: 'bg-amber-500 dark:bg-amber-400',
  },
  sky: {
    active: 'border-sky-200 bg-sky-50/70 text-sky-700 shadow-sky-500/10 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300',
    dot: 'bg-sky-500 shadow-[0_0_10px_rgba(14,165,233,0.55)]',
    icon: 'text-sky-500 dark:text-sky-300',
    connector: 'bg-sky-500 dark:bg-sky-400',
  },
  emerald: {
    active: 'border-emerald-200 bg-emerald-50/70 text-emerald-700 shadow-emerald-500/10 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300',
    dot: 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.55)]',
    icon: 'text-emerald-500 dark:text-emerald-300',
    connector: 'bg-emerald-500 dark:bg-emerald-400',
  },
} as const;

const PHASE_ORDER = [
  AssessmentPhase.INTRO,
  AssessmentPhase.HOLLAND,
  AssessmentPhase.VALUES,
  AssessmentPhase.COMPETENCY,
  AssessmentPhase.BACKGROUND,
  AssessmentPhase.REPORT,
  AssessmentPhase.GROWTH,
];

const getPhaseRank = (phase: AssessmentPhase) => PHASE_ORDER.indexOf(phase);

const getStepStatus = (
  step: AssessmentStep,
  firstIncompleteIndex: number,
  stepIndex: number,
  currentPhase: AssessmentPhase,
): StepStatus => {
  if (step.isCompleted) return 'completed';

  if (currentPhase === step.phase) return 'current';

  if (currentPhase === AssessmentPhase.INTRO && stepIndex === firstIncompleteIndex) return 'current';
  if (currentPhase === AssessmentPhase.REPORT || currentPhase === AssessmentPhase.GROWTH) {
    return stepIndex === firstIncompleteIndex ? 'current' : 'pending';
  }

  return 'pending';
};

export const ProgressPanel: React.FC<ProgressPanelProps> = ({
  assessmentState,
  collapsed,
  onToggleCollapse,
}) => {
  const svgId = useId().replace(/:/g, '');
  const hasInterest = Boolean(assessmentState.hollandResult);
  const hasValues = Boolean(assessmentState.valueResult);
  const hasCompetency = Boolean(assessmentState.competencyResult);
  const hasBackground = Boolean(assessmentState.background);

  const steps: AssessmentStep[] = [
    {
      id: 'interest',
      name: '职业兴趣',
      shortName: '兴趣',
      phase: AssessmentPhase.HOLLAND,
      icon: Compass,
      accent: 'rose',
      isCompleted: hasInterest,
    },
    {
      id: 'values',
      name: '职业驱动力',
      shortName: '驱动力',
      phase: AssessmentPhase.VALUES,
      icon: Heart,
      accent: 'amber',
      isCompleted: hasValues,
    },
    {
      id: 'competency',
      name: '优势能力',
      shortName: '能力',
      phase: AssessmentPhase.COMPETENCY,
      icon: Trophy,
      accent: 'sky',
      isCompleted: hasCompetency,
    },
    {
      id: 'background',
      name: '专业背景',
      shortName: '背景',
      phase: AssessmentPhase.BACKGROUND,
      icon: GraduationCap,
      accent: 'emerald',
      isCompleted: hasBackground,
    },
  ];

  const firstIncompleteIndex = steps.findIndex((step) => !step.isCompleted);
  const completedCount = steps.filter((step) => step.isCompleted).length;
  const progressValue = Math.round((completedCount / steps.length) * 100);
  const isComplete = completedCount === steps.length;
  const abilityCircleComplete = hasCompetency && hasBackground;

  const currentStepIndex = firstIncompleteIndex === -1 ? steps.length - 1 : firstIncompleteIndex;
  const currentStep = steps[currentStepIndex];

  const width = 300;
  const height = 286;
  const center = { x: 150, y: 154 };
  const radius = 68;
  const top = { x: 150, y: 86 };
  const left = { x: 88, y: 190 };
  const right = { x: 212, y: 190 };

  const circles: ModelCircle[] = [
    {
      id: 'interest',
      code: 'CORE_01',
      label: '兴趣倾向',
      title: '职业兴趣',
      hint: assessmentState.hollandResult?.code || 'Holland Pending',
      cx: top.x,
      cy: top.y,
      radius,
      completed: hasInterest,
      active: currentStep?.id === 'interest',
      color: '#f43f5e',
      softColor: '#fecdd3',
      gradientId: `${svgId}-grad-interest`,
      textClass: 'fill-rose-500',
    },
    {
      id: 'values',
      code: 'CORE_02',
      label: '职业价值观',
      title: '职业驱动力',
      hint: assessmentState.valueResult ? `${assessmentState.valueResult.selected.length} Values Locked` : 'Values Pending',
      cx: left.x,
      cy: left.y,
      radius,
      completed: hasValues,
      active: currentStep?.id === 'values',
      color: '#f59e0b',
      softColor: '#fde68a',
      gradientId: `${svgId}-grad-values`,
      textClass: 'fill-amber-500',
    },
    {
      id: 'competency',
      code: 'CORE_03',
      label: '能力+背景',
      title: '职业胜任力',
      hint: abilityCircleComplete ? 'Competency Locked' : hasCompetency ? 'Background Pending' : 'Ability Pending',
      cx: right.x,
      cy: right.y,
      radius,
      completed: abilityCircleComplete,
      active: currentStep?.id === 'competency' || currentStep?.id === 'background',
      color: '#10b981',
      softColor: '#a7f3d0',
      gradientId: `${svgId}-grad-competency`,
      textClass: 'fill-emerald-500',
    },
  ];

  if (collapsed) {
    return (
      <aside className="flex h-full w-16 shrink-0 items-start justify-center border-l border-zinc-200 bg-white/80 py-4 backdrop-blur-xl transition-all duration-300 dark:border-white/10 dark:bg-[#09090b]/90">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="group flex flex-col items-center gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-2.5 py-3 text-zinc-500 shadow-sm transition-all duration-300 hover:border-emerald-300 hover:text-emerald-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400 dark:hover:border-emerald-400/40 dark:hover:text-emerald-300"
          aria-label="展开职业规划进度面板"
          aria-expanded={false}
        >
          <CircleDot className="h-5 w-5 transition-transform duration-300 group-hover:scale-110" />
          <span className="writing-mode-vertical text-[10px] font-bold tracking-widest [writing-mode:vertical-rl]">
            进度
          </span>
          <span className="rounded-full bg-zinc-200 px-1.5 py-1 text-[10px] font-mono font-bold text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
            {completedCount}/4
          </span>
          <ChevronLeft className="h-4 w-4 opacity-60" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="relative flex h-full w-full min-w-[280px] shrink-0 flex-col overflow-hidden border-l border-zinc-200 bg-slate-50/95 shadow-2xl shadow-zinc-900/5 backdrop-blur-xl transition-all duration-300 dark:border-white/10 dark:bg-[#09090b]/95 lg:w-1/5 lg:max-w-[380px]">
      <div className="pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.07]" style={{ backgroundImage: 'linear-gradient(#71717a 1px, transparent 1px), linear-gradient(90deg, #71717a 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
      <div className="pointer-events-none absolute -right-24 top-10 h-48 w-48 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-24 bottom-10 h-48 w-48 rounded-full bg-rose-400/10 blur-3xl" />

      <div className="relative z-10 flex items-start justify-between gap-3 border-b border-zinc-200/70 px-5 py-4 dark:border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-white text-emerald-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-emerald-300">
              <Target className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-widest text-zinc-900 dark:text-white">
                职业定位面板
              </h2>
              <p className="mt-0.5 text-[10px] font-mono uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                3-Circle Positioning
              </p>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleCollapse}
          className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 transition-all duration-300 hover:border-zinc-300 hover:text-zinc-900 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400 dark:hover:border-white/20 dark:hover:text-white"
          aria-label="收起职业规划进度面板"
          aria-expanded={true}
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      <div className="relative z-10 flex-1 overflow-y-auto px-5 py-5">
        <section className="rounded-3xl border border-zinc-200 bg-white/70 p-4 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-black/30">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                定位罗盘
              </p>
              <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                三圈交汇模型
              </h3>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-mono font-bold ${isComplete ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-zinc-100 text-zinc-500 dark:bg-white/10 dark:text-zinc-400'}`}>
              {isComplete ? '定位完成' : '扫描中'}
            </span>
          </div>

          <div className="relative flex aspect-square max-h-[320px] w-full select-none items-center justify-center">
            <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="h-full w-full drop-shadow-2xl" role="img" aria-label="职业兴趣、职业驱动力、职业胜任力三圈定位图">
              <defs>
                <filter id={`${svgId}-glow`} x="-25%" y="-25%" width="150%" height="150%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
                {circles.map((circle) => (
                  <linearGradient key={circle.gradientId} id={circle.gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={circle.completed ? circle.color : '#d4d4d8'} stopOpacity={circle.completed ? '0.28' : '0.18'} />
                    <stop offset="100%" stopColor={circle.completed ? circle.color : '#71717a'} stopOpacity={circle.completed ? '0.05' : '0.03'} />
                  </linearGradient>
                ))}
              </defs>

              <circle cx={center.x} cy={center.y} r="124" fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="4 4" className="text-zinc-500" />
              <line x1={center.x} y1="24" x2={center.x} y2="264" stroke="currentColor" strokeOpacity="0.06" className="text-zinc-500" />
              <line x1="26" y1={center.y} x2="274" y2={center.y} stroke="currentColor" strokeOpacity="0.06" className="text-zinc-500" />
              <g className={`origin-center ${isComplete ? 'animate-[spin_20s_linear_infinite]' : 'animate-[spin_5s_linear_infinite]'} opacity-10`}>
                <circle cx={center.x} cy={center.y} r="116" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="18 34" className="text-zinc-500" />
              </g>

              <path d={`M${top.x} ${top.y} L${left.x} ${left.y} L${right.x} ${right.y} Z`} fill="none" stroke="currentColor" strokeWidth="0.75" className="text-zinc-300 dark:text-zinc-700" />

              {circles.map((circle) => (
                <g key={circle.id} className={`transition-all duration-700 ${circle.completed ? 'opacity-100' : 'opacity-55 grayscale'}`}>
                  <circle cx={circle.cx} cy={circle.cy} r={circle.radius} fill={`url(#${circle.gradientId})`} />
                  <circle cx={circle.cx} cy={circle.cy} r={circle.radius} stroke={circle.completed ? circle.color : '#71717a'} strokeWidth={circle.completed ? 2 : 1} fill="none" />
                  {circle.active && !circle.completed && (
                    <circle cx={circle.cx} cy={circle.cy} r={circle.radius - 13} stroke={circle.color} strokeWidth="1" fill="none" strokeDasharray="3 6" className="animate-ping opacity-25" />
                  )}
                  {circle.completed && (
                    <circle cx={circle.cx} cy={circle.cy} r={circle.radius + 6} stroke={circle.color} strokeWidth="1" fill="none" strokeDasharray="6 3" className="animate-[spin_18s_linear_infinite]" />
                  )}

                  <text x={circle.cx} y={circle.cy - 18} textAnchor="middle" className={`text-[10px] font-mono font-bold tracking-wider ${circle.completed ? circle.textClass : 'fill-zinc-500'}`}>
                    {circle.label}
                  </text>
                  <text x={circle.cx} y={circle.cy + 4} textAnchor="middle" className="fill-zinc-800 text-[13px] font-bold dark:fill-white">
                    {circle.title}
                  </text>
                  <text x={circle.cx} y={circle.cy + 19} textAnchor="middle" className="fill-zinc-500 text-[9px] dark:fill-zinc-400">
                    {circle.hint}
                  </text>
                </g>
              ))}

              {isComplete && (
                <g className="animate-in fade-in zoom-in duration-700">
                  <circle cx={center.x} cy={center.y + 8} r="30" fill="#f59e0b" opacity="0.18" filter={`url(#${svgId}-glow)`} />
                  <circle cx={center.x} cy={center.y + 8} r="30" stroke="#f59e0b" strokeWidth="2" fill="none" />
                  <line x1={center.x - 7} y1={center.y + 8} x2={center.x + 7} y2={center.y + 8} stroke="#f59e0b" strokeWidth="1.5" />
                  <line x1={center.x} y1={center.y + 1} x2={center.x} y2={center.y + 15} stroke="#f59e0b" strokeWidth="1.5" />
                  <text x={center.x} y={center.y + 49} textAnchor="middle" className="fill-amber-500 text-[10px] font-bold tracking-widest">
                    定位完成
                  </text>
                </g>
              )}
            </svg>
          </div>
        </section>

        <section className="mt-4 rounded-3xl border border-zinc-200 bg-white/70 p-4 shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-black/30">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
                Assessment Pipeline
              </p>
              <h3 className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                4 步进度条
              </h3>
            </div>
            <div className="text-right">
              <span className="font-mono text-2xl font-bold text-zinc-900 dark:text-white">{completedCount}</span>
              <span className="font-mono text-xs text-zinc-400 dark:text-zinc-500">/4</span>
            </div>
          </div>

          <ProgressBar
            value={progressValue}
            color={isComplete ? 'green' : 'blue'}
            size="sm"
            animated={!isComplete}
            className="mb-5"
          />

          <div className="space-y-3">
            {steps.map((step, index) => {
              const status = getStepStatus(step, firstIncompleteIndex, index, assessmentState.phase);
              const Icon = step.icon;
              const styles = ACCENT_STYLES[step.accent];
              const isPastByPhase = getPhaseRank(assessmentState.phase) > getPhaseRank(step.phase);
              const connectorDone = step.isCompleted || isPastByPhase;

              return (
                <div key={step.id} className="relative">
                  {index < steps.length - 1 && (
                    <div className={`absolute left-4 top-10 h-7 w-0.5 rounded-full transition-colors duration-300 ${connectorDone ? styles.connector : 'bg-zinc-200 dark:bg-white/10'}`} />
                  )}

                  <div className={`relative flex items-center gap-3 rounded-2xl border p-3 transition-all duration-300 ${status === 'completed' || status === 'current' ? styles.active : 'border-zinc-200 bg-zinc-50/70 text-zinc-500 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400'}`}>
                    <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-950 dark:ring-white/10">
                      {status === 'completed' ? (
                        <CheckCircle2 className={`h-4 w-4 ${styles.icon}`} />
                      ) : (
                        <Icon className={`h-4 w-4 ${status === 'current' ? styles.icon : 'text-zinc-400 dark:text-zinc-500'}`} />
                      )}
                      {status === 'current' && (
                        <span className={`absolute inset-0 rounded-full ${styles.dot} animate-ping opacity-20`} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {step.name}
                        </span>
                        <span className="shrink-0 rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-mono font-bold text-zinc-500 ring-1 ring-zinc-200 dark:bg-black/20 dark:text-zinc-400 dark:ring-white/10">
                          {status === 'completed' ? '✓' : status === 'current' ? '进行中' : '未开始'}
                        </span>
                      </div>
                      <p className="mt-1 flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                        {status === 'completed' ? <Sparkles className="h-3 w-3" /> : <BookOpen className="h-3 w-3" />}
                        <span>{step.shortName}数据{status === 'completed' ? '已写入定位模型' : status === 'current' ? '正在采集' : '等待采集'}</span>
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <div className="mt-4 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-3 text-xs leading-relaxed text-zinc-500 dark:border-white/10 dark:bg-white/5 dark:text-zinc-400">
          <div className="mb-1 flex items-center gap-2 font-semibold text-zinc-700 dark:text-zinc-200">
            <Brain className="h-3.5 w-3.5" />
            当前定位信号
          </div>
          {isComplete ? '兴趣、驱动力、胜任力三圈已交汇，可生成职业规划报告。' : `下一步聚焦「${currentStep?.name || '职业规划报告'}」，完成后定位圈会自动点亮。`}
        </div>
      </div>
    </aside>
  );
};

export default ProgressPanel;
