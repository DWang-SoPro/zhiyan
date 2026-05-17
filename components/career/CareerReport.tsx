import React, { useMemo, useState } from 'react';
import { Briefcase, CalendarClock, Compass, Sparkles, Target } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CareerRadarChart } from './CareerRadarChart';
import { GrowthAdvice } from './GrowthAdvice';
import { ReportFooter } from './ReportFooter';
import { generateGrowth } from '../../services/careerAssessmentService';
import {
  CareerPlanningReportData,
  CareerRecommendation,
  GrowthAdvice as GrowthAdviceData,
  GrowthDimension,
  RadarScore,
} from '../../types/careerAssessment';

interface CareerReportProps {
  data: CareerPlanningReportData;
  onRestart: () => void;
}

const DIMENSION_ORDER: GrowthDimension[] = [
  GrowthDimension.DRIVE_MATCH,
  GrowthDimension.KNOWLEDGE_MATCH,
  GrowthDimension.SKILL_MASTERY,
  GrowthDimension.CERT_READINESS,
  GrowthDimension.PRACTICE_MATCH,
  GrowthDimension.STRENGTH_FIT,
];

const DIMENSION_LABELS: Record<GrowthDimension, string> = {
  [GrowthDimension.DRIVE_MATCH]: '职业驱动力匹配度',
  [GrowthDimension.KNOWLEDGE_MATCH]: '专业知识匹配度',
  [GrowthDimension.SKILL_MASTERY]: '技能工具掌握度',
  [GrowthDimension.CERT_READINESS]: '证书资质完备度',
  [GrowthDimension.PRACTICE_MATCH]: '实践经历匹配度',
  [GrowthDimension.STRENGTH_FIT]: '优势能力契合度',
};

const CAREER_REPORT_STORAGE_KEY = 'ccai_career_planning_report';

const clampScore = (score: number) => Math.min(10, Math.max(0, score));

const isRadarScoreArray = (value: unknown): value is RadarScore[] =>
  Array.isArray(value) && value.every((item) => {
    if (!item || typeof item !== 'object') return false;
    const candidate = item as Partial<RadarScore>;
    return Boolean(
      candidate.dimension
      && Object.values(GrowthDimension).includes(candidate.dimension)
      && typeof candidate.score === 'number'
      && Number.isFinite(candidate.score),
    );
  });

const safeJoin = (value: unknown, separator = '、') =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).join(separator) : '';

const splitText = (value: string) => value
  .split(/[；;。！!？?\n、,，]/)
  .map((item) => item.trim())
  .filter(Boolean);

const fallbackGrowthAdvice = (matchScore: number, jobTitle: string): GrowthAdviceData => ({
  learning: `围绕 ${jobTitle} 的岗位要求建立系统学习清单，优先补齐核心知识与工具能力。`,
  research: `结合目标行业趋势做专题研究，持续沉淀对 ${jobTitle} 方向的理解与判断。`,
  practice: `把目标岗位核心任务拆成项目练习，用可验证成果提升竞争力。`,
  internship: `优先寻找与 ${jobTitle} 高匹配的实习、校内项目或导师课题机会。`,
  longTermPath: `先完成岗位入门与能力验证，再逐步拓展到更高阶的业务负责人与专业发展路径。`,
  radarScores: DIMENSION_ORDER.map((dimension, index) => ({
    dimension,
    score: clampScore(Math.round(matchScore / 12) + 2 + (index % 2)),
  })),
});

const getErrorMessage = (error: unknown, fallback: string) => (
  error instanceof Error ? error.message : fallback
);

const buildUserScores = (data: CareerPlanningReportData, report: CareerRecommendation): RadarScore[] => {
  const { assessmentState } = data;
  const valueCount = assessmentState.valueResult?.selected.length ?? 0;
  const competencyCount = assessmentState.competencyResult?.selected.length ?? 0;
  const industryCount = assessmentState.background?.industries.length ?? 0;
  const hasSkills = Boolean(assessmentState.background?.skills.trim());
  const hasCertifications = Boolean(assessmentState.background?.certifications.trim());

  return [
    {
      dimension: GrowthDimension.DRIVE_MATCH,
      score: clampScore(4 + valueCount),
    },
    {
      dimension: GrowthDimension.KNOWLEDGE_MATCH,
      score: clampScore((assessmentState.background?.major ? 5 : 3) + Math.min(industryCount, 3)),
    },
    {
      dimension: GrowthDimension.SKILL_MASTERY,
      score: clampScore(4 + competencyCount + (hasSkills ? 1 : 0)),
    },
    {
      dimension: GrowthDimension.CERT_READINESS,
      score: clampScore((hasCertifications ? 6 : 3) + Math.round(report.matchScore / 35)),
    },
    {
      dimension: GrowthDimension.PRACTICE_MATCH,
      score: clampScore((assessmentState.background?.school ? 4 : 3) + Math.min(industryCount, 2) + (hasSkills ? 1 : 0)),
    },
    {
      dimension: GrowthDimension.STRENGTH_FIT,
      score: clampScore(4 + competencyCount + Math.round(report.matchScore / 25)),
    },
  ];
};

export const CareerReport: React.FC<CareerReportProps> = ({ data, onRestart }) => {
  const navigate = useNavigate();
  const { assessmentState } = data;
  const recommendations = useMemo(
    () => (data.recommendations?.length ? data.recommendations : [data.report]).slice(0, 5),
    [data.recommendations, data.report],
  );
  const [selectedReportIndex, setSelectedReportIndex] = useState(() => Math.min(
    Math.max(data.selectedReportIndex ?? 0, 0),
    Math.max(recommendations.length - 1, 0),
  ));
  const [growthAdviceByJob, setGrowthAdviceByJob] = useState<Record<string, GrowthAdviceData>>(() => ({
    ...(data.growthAdviceByJob ?? {}),
    ...(data.growthAdvice && data.report.jobTitle ? { [data.report.jobTitle]: data.growthAdvice } : {}),
  }));
  const [loadingGrowthFor, setLoadingGrowthFor] = useState<string | null>(null);
  const [growthError, setGrowthError] = useState<string | null>(null);
  const report = recommendations[selectedReportIndex] ?? data.report;
  const storedGrowthAdvice = growthAdviceByJob[report.jobTitle];

  const normalizedStoredGrowthAdvice = useMemo(() => {
    if (!storedGrowthAdvice) return null;

    return {
      ...storedGrowthAdvice,
      learning: storedGrowthAdvice.learning || '',
      research: storedGrowthAdvice.research || '',
      practice: storedGrowthAdvice.practice || '',
      internship: storedGrowthAdvice.internship || '',
      longTermPath: storedGrowthAdvice.longTermPath || '',
      radarScores: isRadarScoreArray(storedGrowthAdvice.radarScores) ? storedGrowthAdvice.radarScores : [],
    };
  }, [storedGrowthAdvice]);

  const handleSelectReport = async (index: number) => {
    const nextReport = recommendations[index];
    if (!nextReport) return;

    setSelectedReportIndex(index);
    setGrowthError(null);

    const persistSelection = (nextGrowthAdviceByJob: Record<string, GrowthAdviceData>) => {
      if (typeof window === 'undefined') return;

      try {
        localStorage.setItem(CAREER_REPORT_STORAGE_KEY, JSON.stringify({
          ...data,
          selectedReportIndex: index,
          growthAdviceByJob: nextGrowthAdviceByJob,
          growthAdvice: nextGrowthAdviceByJob[nextReport.jobTitle] ?? data.growthAdvice,
        }));
      } catch (error) {
        console.error('[CareerReport] Failed to persist report selection:', error);
      }
    };

    if (growthAdviceByJob[nextReport.jobTitle]) {
      persistSelection(growthAdviceByJob);
      return;
    }

    setLoadingGrowthFor(nextReport.jobTitle);
    try {
      const nextAdvice = await generateGrowth(nextReport, {
        ...assessmentState,
        phase: assessmentState.phase,
      });
      setGrowthAdviceByJob((prev) => {
        const next = { ...prev, [nextReport.jobTitle]: nextAdvice };
        persistSelection(next);
        return next;
      });
    } catch (error) {
      setGrowthError(getErrorMessage(error, '该岗位成长建议生成失败，已展示临时建议。'));
    } finally {
      setLoadingGrowthFor(null);
    }
  };

  const growthAdvice = useMemo(
    () => {
      const fallback = fallbackGrowthAdvice(report.matchScore, report.jobTitle);

      if (!normalizedStoredGrowthAdvice) return fallback;

      return {
        learning: normalizedStoredGrowthAdvice.learning || fallback.learning,
        research: normalizedStoredGrowthAdvice.research || fallback.research,
        practice: normalizedStoredGrowthAdvice.practice || fallback.practice,
        internship: normalizedStoredGrowthAdvice.internship || fallback.internship,
        longTermPath: normalizedStoredGrowthAdvice.longTermPath || fallback.longTermPath,
        radarScores: normalizedStoredGrowthAdvice.radarScores.length ? normalizedStoredGrowthAdvice.radarScores : fallback.radarScores,
      };
    },
    [normalizedStoredGrowthAdvice, report.jobTitle, report.matchScore],
  );

  const userScores = useMemo(() => buildUserScores(data, report), [data, report]);
  const targetScores = useMemo(
    () => (growthAdvice.radarScores.length ? growthAdvice.radarScores : fallbackGrowthAdvice(report.matchScore, report.jobTitle).radarScores),
    [growthAdvice.radarScores, report.jobTitle, report.matchScore],
  );

  const personalAdvantages = useMemo(
    () => Array.from(new Set([
      ...splitText(report.matchRationale),
      ...(assessmentState.competencyResult?.selected.map((item) => item.name) ?? []),
    ])).slice(0, 5),
    [assessmentState.competencyResult?.selected, report.matchRationale],
  );

  const coreCompetencies = useMemo(
    () => Array.from(new Set([
      ...(assessmentState.competencyResult?.selected.map((item) => item.name) ?? []),
      ...splitText(assessmentState.background?.skills ?? ''),
    ])).slice(0, 6),
    [assessmentState.background?.skills, assessmentState.competencyResult?.selected],
  );

  const personalProfile = useMemo(() => {
    const holland = assessmentState.hollandResult?.code ? `兴趣代码 ${assessmentState.hollandResult.code}` : '兴趣倾向待补充';
    const values = assessmentState.valueResult?.selected.slice(0, 3).join('、') || '价值观待补充';
    const competency = assessmentState.competencyResult?.profile || '能力画像待补充';
    const background = [assessmentState.background?.school, assessmentState.background?.major].filter(Boolean).join(' · ');
    return `${background || '当前背景'}，${holland}，核心价值观偏向 ${values}，能力画像为 ${competency}。`;
  }, [assessmentState.background?.major, assessmentState.background?.school, assessmentState.competencyResult?.profile, assessmentState.hollandResult?.code, assessmentState.valueResult?.selected]);

  const radarSummary = useMemo(
    () => targetScores.map((item) => ({ label: DIMENSION_LABELS[item.dimension], score: Number(item.score.toFixed(1)) })),
    [targetScores],
  );

  const actionList = useMemo(
    () => [growthAdvice.learning, growthAdvice.research, growthAdvice.practice, growthAdvice.internship]
      .flatMap(splitText)
      .slice(0, 4),
    [growthAdvice.internship, growthAdvice.learning, growthAdvice.practice, growthAdvice.research],
  );

  return (
    <div className="h-full overflow-y-auto bg-zinc-50 px-4 py-5 dark:bg-[#09090b] md:px-6 md:py-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <section className="overflow-hidden rounded-[32px] border border-zinc-200 bg-white/95 shadow-2xl shadow-zinc-900/5 dark:border-white/10 dark:bg-[#09090b]/95">
          <div className="border-b border-zinc-200/80 bg-gradient-to-r from-white via-white to-emerald-50/70 px-6 py-6 dark:border-white/10 dark:from-[#09090b] dark:via-[#09090b] dark:to-emerald-500/10">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Wave 3 · Task 16 · Career Planning Page
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">职业规划报告</h1>
                  <p className="mt-2 text-sm leading-7 text-zinc-600 dark:text-zinc-300">已基于你的测评结果生成岗位匹配结论与成长路径建议，可继续导出或跳转到简历工坊。</p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl border border-emerald-200 bg-white px-5 py-4 shadow-sm dark:border-emerald-400/20 dark:bg-white/5">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-300">首推岗位</p>
                  <p className="mt-2 text-lg font-bold text-zinc-900 dark:text-zinc-100">{report.jobTitle}</p>
                </div>
                <div className="rounded-3xl border border-zinc-200 bg-white px-5 py-4 shadow-sm dark:border-white/10 dark:bg-white/5">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-zinc-500 dark:text-zinc-400">匹配度</p>
                  <p className="mt-2 text-lg font-bold text-zinc-900 dark:text-zinc-100">{report.matchScore}%</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-b border-zinc-100 px-6 py-5 dark:border-white/5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">5 个匹配职业方向</h2>
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">点击任一岗位可切换下方目标岗位分析。</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:ring-emerald-400/20">
                当前选择：{selectedReportIndex + 1}/{recommendations.length}
              </span>
            </div>
            <div className="grid gap-3 lg:grid-cols-5">
              {recommendations.map((item, index) => {
                const active = index === selectedReportIndex;
                return (
                  <button
                    key={`${item.jobTitle}-${index}`}
                    type="button"
                    onClick={() => void handleSelectReport(index)}
                    className={`rounded-2xl border p-4 text-left transition ${active
                      ? 'border-emerald-300 bg-emerald-50 shadow-sm dark:border-emerald-400/30 dark:bg-emerald-500/10'
                      : 'border-zinc-200 bg-white hover:border-emerald-200 hover:bg-emerald-50/50 dark:border-white/10 dark:bg-white/5 dark:hover:border-emerald-400/20 dark:hover:bg-emerald-500/5'
                    }`}
                  >
                    <p className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">方向 {index + 1}</p>
                    <p className="mt-2 line-clamp-2 text-sm font-bold text-zinc-900 dark:text-zinc-100">{item.jobTitle}</p>
                    <p className="mt-3 text-xs text-emerald-600 dark:text-emerald-300">匹配度 {item.matchScore}%</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-5 px-6 py-6 xl:grid-cols-[1.15fr_0.85fr]">
            <div className="space-y-5">
              <article className="rounded-[28px] border border-zinc-200 bg-white/90 p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
                <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  <Compass className="h-4 w-4 text-emerald-500" />
                  个人画像摘要
                </div>
                <p className="mt-3 text-sm leading-7 text-zinc-600 dark:text-zinc-300">{personalProfile}</p>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-black/20">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">个人优势</p>
                    <ul className="mt-3 space-y-2 text-sm text-zinc-700 dark:text-zinc-200">
                      {personalAdvantages.map((item) => <li key={item}>• {item}</li>)}
                    </ul>
                  </div>
                  <div className="rounded-2xl bg-zinc-50 p-4 dark:bg-black/20">
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">核心能力</p>
                    <ul className="mt-3 space-y-2 text-sm text-zinc-700 dark:text-zinc-200">
                      {coreCompetencies.map((item) => <li key={item}>• {item}</li>)}
                    </ul>
                  </div>
                </div>
              </article>

              <div className="grid gap-4 md:grid-cols-3">
                <article className="rounded-[28px] border border-zinc-200 bg-white/90 p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    <Briefcase className="h-4 w-4 text-sky-500" />
                    岗位要求
                  </div>
                  <p className="mt-3 text-sm leading-7 text-zinc-600 dark:text-zinc-300">{report.requirements || '待补充'}</p>
                </article>
                <article className="rounded-[28px] border border-zinc-200 bg-white/90 p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    <Target className="h-4 w-4 text-violet-500" />
                    核心任务
                  </div>
                  <p className="mt-3 text-sm leading-7 text-zinc-600 dark:text-zinc-300">{report.tasks || '待补充'}</p>
                </article>
                <article className="rounded-[28px] border border-zinc-200 bg-white/90 p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
                  <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    <CalendarClock className="h-4 w-4 text-amber-500" />
                    匹配依据
                  </div>
                  <p className="mt-3 text-sm leading-7 text-zinc-600 dark:text-zinc-300">{report.matchRationale || '待补充'}</p>
                </article>
              </div>
            </div>

            <aside className="rounded-[28px] border border-zinc-200 bg-white/90 p-5 shadow-sm dark:border-white/10 dark:bg-white/5">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <Sparkles className="h-4 w-4 text-emerald-500" />
                下一步行动建议
              </div>
              <ul className="mt-4 space-y-3 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
                {actionList.map((item) => (
                  <li key={item} className="rounded-2xl bg-zinc-50 px-4 py-3 dark:bg-black/20">{item}</li>
                ))}
              </ul>
              <div className="mt-5 rounded-2xl border border-dashed border-zinc-200 px-4 py-4 text-sm text-zinc-500 dark:border-white/10 dark:text-zinc-400">
                目标城市：{safeJoin(assessmentState.background?.cities) || '待补充'} · 目标行业：{safeJoin(assessmentState.background?.industries) || '待补充'}
              </div>
            </aside>
          </div>
        </section>

        <section className="rounded-[32px] border border-zinc-200 bg-white/95 p-6 shadow-xl shadow-zinc-900/5 dark:border-white/10 dark:bg-[#09090b]/95">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">能力匹配雷达</h2>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">对比当前状态与目标岗位要求，识别优先补强维度。</p>
            </div>
          </div>
          <div className="flex justify-center">
            <CareerRadarChart userScores={userScores} targetScores={targetScores} size={340} title="当前能力 vs 目标岗位" />
          </div>
          {(loadingGrowthFor || growthError) && (
            <p className="mt-4 text-center text-sm text-zinc-500 dark:text-zinc-400">
              {loadingGrowthFor ? `正在生成「${loadingGrowthFor}」的成长建议...` : growthError}
            </p>
          )}
        </section>

        <GrowthAdvice growthAdvice={growthAdvice} userScores={userScores} targetScores={targetScores} />

        <ReportFooter
          report={report}
          onRestart={onRestart}
          onNavigateToResume={() => navigate('/resume/generate')}
          onNavigateToJobs={() => navigate('/jobs')}
          onNavigateToHolland={() => navigate('/career', { state: { assessmentPhase: 'holland' } })}
          onNavigateToValues={() => navigate('/career', { state: { assessmentPhase: 'values' } })}
          personalProfile={personalProfile}
          personalAdvantages={personalAdvantages}
          coreCompetencies={coreCompetencies}
          radarSummary={radarSummary}
          hollandSummary={assessmentState.hollandResult?.interpretations}
          valueSummary={assessmentState.valueResult?.interpretations}
          growthAdvice={{
            learning: growthAdvice.learning,
            research: growthAdvice.research,
            practice: growthAdvice.practice,
            internship: growthAdvice.internship,
            actionList,
          }}
        />
      </div>
    </div>
  );
};

export default CareerReport;
