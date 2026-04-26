import React, { useMemo } from 'react';
import { Briefcase, Compass, Download, FileText, HeartHandshake, RotateCcw } from 'lucide-react';
import { CareerRecommendation } from '../../types/careerAssessment';
import { ResumeData } from '../../types/resume';

const CAREER_STORAGE_KEY = 'ccai_career_assessment';
const RESUME_DRAFT_STORAGE_KEY = 'resume-draft';
const RESUME_SEED_STORAGE_KEY = 'career-report-resume-seed';

export interface ResumeSeedPayload {
  targetJob: string;
  personalProfile: string;
  personalAdvantages: string[];
  coreCompetencies: string[];
  reportMarkdown: string;
  recommendation: CareerRecommendation;
}

interface RadarDimensionSummary {
  label: string;
  score: number;
}

interface GrowthAdviceSummary {
  learning?: string;
  research?: string;
  practice?: string;
  internship?: string;
  actionList?: string[];
}

interface ReportFooterProps {
  report: CareerRecommendation;
  onRestart: () => void;
  onNavigateToResume: (payload?: ResumeSeedPayload) => void;
  onNavigateToJobs?: () => void;
  personalProfile?: string;
  personalAdvantages?: string[];
  coreCompetencies?: string[];
  radarSummary?: RadarDimensionSummary[];
  growthAdvice?: GrowthAdviceSummary;
  hollandSummary?: string[];
  valueSummary?: string[];
}

const DEFAULT_RADAR_LABELS = [
  '职业驱动力匹配度',
  '专业知识匹配度',
  '技能工具掌握度',
  '证书资质完备度',
  '实践经历匹配度',
  '优势能力契合度',
];

const splitToPoints = (text: string) => text
  .split(/[；;。\n]/)
  .map((item) => item.trim())
  .filter(Boolean);

const ensureActionItems = (items: string[], report: CareerRecommendation) => {
  if (items.length >= 4) return items;

  const fallbacks = [
    `围绕“${report.jobTitle}”补齐岗位要求中的关键知识点。`,
    `把“${report.tasks || '目标岗位核心任务'}”拆成可执行的小项目逐项练习。`,
    '整理阶段性成果，沉淀为可展示的项目经历或作品集内容。',
    '根据目标行业招聘信息，持续迭代能力清单与求职材料。',
  ];

  return [...items, ...fallbacks].filter(Boolean).slice(0, 4);
};

const buildResumeDraft = (
  payload: ResumeSeedPayload,
  recommendation: CareerRecommendation,
): ResumeData => {
  const now = Date.now();

  return {
    meta: {
      templateId: 'career-assessment',
      language: 'zh-CN',
      version: 1,
      targetPosition: recommendation.jobTitle,
    },
    personalInfo: {
      name: '',
      email: '',
      phone: '',
      location: '',
    },
    summary: `${payload.personalProfile}${payload.personalAdvantages.length ? ` 个人优势：${payload.personalAdvantages.join('、')}。` : ''}`.trim(),
    sections: [
      {
        id: `skills-${now}`,
        type: 'skills',
        title: '核心能力',
        items: payload.coreCompetencies.length
          ? [
              {
                id: `skills-item-${now}`,
                title: '职业规划提炼能力',
                bullets: payload.coreCompetencies.map((item, index) => ({
                  id: `skills-bullet-${now}-${index}`,
                  raw: item,
                })),
              },
            ]
          : [],
      },
      {
        id: `goal-${now}`,
        type: 'projects',
        title: '目标岗位方向',
        items: [
          {
            id: `goal-item-${now}`,
            title: recommendation.jobTitle,
            subtitle: `匹配度 ${recommendation.matchScore}%`,
            bullets: [recommendation.requirements, recommendation.tasks, recommendation.matchRationale]
              .filter(Boolean)
              .map((item, index) => ({
                id: `goal-bullet-${now}-${index}`,
                raw: item,
              })),
          },
        ],
      },
    ],
  };
};

export const ReportFooter: React.FC<ReportFooterProps> = ({
  report,
  onRestart,
  onNavigateToResume,
  onNavigateToJobs,
  personalProfile,
  personalAdvantages,
  coreCompetencies,
  radarSummary,
  growthAdvice,
  hollandSummary,
  valueSummary,
}) => {
  const advantages = useMemo(
    () => personalAdvantages?.filter(Boolean).length
      ? personalAdvantages.filter(Boolean)
      : splitToPoints(report.matchRationale).slice(0, 3),
    [personalAdvantages, report.matchRationale],
  );

  const competencies = useMemo(
    () => coreCompetencies?.filter(Boolean).length
      ? coreCompetencies.filter(Boolean)
      : [...splitToPoints(report.requirements), ...splitToPoints(report.tasks)].slice(0, 5),
    [coreCompetencies, report.requirements, report.tasks],
  );

  const profile = useMemo(
    () => personalProfile?.trim() || report.matchRationale || `你与“${report.jobTitle}”方向具备较强匹配潜力。`,
    [personalProfile, report.jobTitle, report.matchRationale],
  );

  const radar = useMemo(
    () => radarSummary?.length
      ? radarSummary
      : DEFAULT_RADAR_LABELS.map((label, index) => ({
          label,
          score: Math.max(5, Math.min(9, Math.round(report.matchScore / 12) + (index % 2))),
        })),
    [radarSummary, report.matchScore],
  );

  const growthItems = useMemo(
    () => [
      growthAdvice?.learning || `优先围绕 ${report.jobTitle} 的关键知识要求制定系统学习计划。`,
      growthAdvice?.research || `结合岗位议题做专题研究，强化你在 ${report.jobTitle} 方向的问题分析能力。`,
      growthAdvice?.practice || `把岗位核心任务拆成作品或项目，持续积累可验证的实践成果。`,
      growthAdvice?.internship || `优先寻找与 ${report.jobTitle} 高度相关的实习或校园项目机会。`,
    ].filter(Boolean),
    [growthAdvice, report.jobTitle],
  );

  const actionList = useMemo(
    () => ensureActionItems(growthAdvice?.actionList?.filter(Boolean) || [], report),
    [growthAdvice, report],
  );

  const markdown = useMemo(() => {
    const radarLines = radar.map((item) => `- ${item.label}：${item.score}/10`).join('\n');
    const advantageLines = (advantages.length ? advantages : ['岗位匹配理由待补充']).map((item) => `- ${item}`).join('\n');
    const competencyLines = (competencies.length ? competencies : ['核心能力待补充']).map((item) => `- ${item}`).join('\n');
    const growthLines = growthItems.map((item, index) => `${index + 1}. ${item}`).join('\n');
    const actionLines = actionList.map((item) => `- ${item}`).join('\n');

    return [
      '# 职业规划报告',
      '',
      '## 个人画像',
      `- 目标岗位：${report.jobTitle}`,
      `- 核心画像：${profile}`,
      '- 个人优势：',
      advantageLines,
      '- 核心能力：',
      competencyLines,
      '',
      '## 目标岗位匹配',
      `- 目标岗位：${report.jobTitle}`,
      `- 匹配度：${report.matchScore}%`,
      `- 岗位要求：${report.requirements || '待补充'}`,
      `- 核心任务：${report.tasks || '待补充'}`,
      `- 匹配依据：${report.matchRationale || '待补充'}`,
      '',
      '## 能力提升雷达图',
      radarLines,
      '',
      '## 目标岗位成长建议',
      growthLines,
      '',
      '### 行动清单',
      actionLines,
      '',
    ].join('\n');
  }, [actionList, advantages, competencies, growthItems, profile, radar, report]);

  const resumePayload = useMemo<ResumeSeedPayload>(() => ({
    targetJob: report.jobTitle,
    personalProfile: profile,
    personalAdvantages: advantages,
    coreCompetencies: competencies,
    reportMarkdown: markdown,
    recommendation: report,
  }), [advantages, competencies, markdown, profile, report]);

  const handleRestart = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(CAREER_STORAGE_KEY);
      localStorage.removeItem(RESUME_SEED_STORAGE_KEY);
    }

    onRestart();
  };

  const downloadMarkdown = (content: string, filePrefix: string) => {
    if (typeof window === 'undefined') return;

    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const fileName = `${filePrefix}-${new Date().toISOString().slice(0, 10)}.md`;

    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportMarkdown = () => {
    downloadMarkdown(markdown, report.jobTitle || 'career-report');
  };

  const handleExportHolland = () => {
    const content = [
      '# 完整霍兰德解读',
      '',
      ...(hollandSummary?.length ? hollandSummary.map((item) => `- ${item}`) : [`- ${profile}`]),
      '',
    ].join('\n');
    downloadMarkdown(content, 'holland-assessment');
  };

  const handleExportValues = () => {
    const content = [
      '# 完整职业价值观解读',
      '',
      ...(valueSummary?.length ? valueSummary.map((item) => `- ${item}`) : advantages.map((item) => `- ${item}`)),
      '',
    ].join('\n');
    downloadMarkdown(content, 'career-values');
  };

  const handleNavigateToResume = () => {
    if (typeof window !== 'undefined') {
      localStorage.setItem(RESUME_SEED_STORAGE_KEY, JSON.stringify(resumePayload));
      localStorage.setItem(RESUME_DRAFT_STORAGE_KEY, JSON.stringify(buildResumeDraft(resumePayload, report)));
    }

    onNavigateToResume(resumePayload);
  };

  return (
    <div className="rounded-[28px] border border-zinc-200 bg-white/95 p-5 shadow-xl shadow-zinc-900/5 backdrop-blur dark:border-white/10 dark:bg-[#09090b]/95">
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm font-semibold text-zinc-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-zinc-100 dark:hover:border-white/20"
        >
          <RotateCcw className="h-4 w-4" />
          重新测评
        </button>

        <button
          type="button"
          onClick={handleExportMarkdown}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-100 dark:border-emerald-400/20 dark:bg-emerald-500/10 dark:text-emerald-200"
        >
          <Download className="h-4 w-4" />
          导出报告
        </button>

        <button
          type="button"
          onClick={handleExportHolland}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm font-semibold text-sky-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-300 hover:bg-sky-100 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-200"
        >
          <Compass className="h-4 w-4" />
          完整霍兰德
        </button>

        <button
          type="button"
          onClick={handleExportValues}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-rose-300 hover:bg-rose-100 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-200"
        >
          <HeartHandshake className="h-4 w-4" />
          完整价值观
        </button>

        <button
          type="button"
          onClick={handleNavigateToResume}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
        >
          <FileText className="h-4 w-4" />
          一键生成简历
        </button>

        <button
          type="button"
          onClick={onNavigateToJobs}
          disabled={!onNavigateToJobs}
          className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3 text-sm font-semibold text-violet-700 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-violet-400/20 dark:bg-violet-500/10 dark:text-violet-200"
        >
          <Briefcase className="h-4 w-4" />
          机会矩阵
        </button>
      </div>
    </div>
  );
};

export default ReportFooter;
