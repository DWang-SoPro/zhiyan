import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Sparkles,
} from 'lucide-react';
import HollandAssessment from './HollandAssessment';
import ValueAssessment from './ValueAssessment';
import CompetencyAssessment from './CompetencyAssessment';
import BackgroundForm from './BackgroundForm';
import ProgressPanel from './ProgressPanel';
import * as careerAssessmentService from '../../services/careerAssessmentService';
import {
  AssessmentPhase,
  AssessmentState,
  BackgroundInfo,
  CareerRecommendation,
  CareerPlanningReportData,
  CompetencyAssessmentResult,
  GrowthAdvice,
  HollandAssessmentResult,
  ValueAssessmentResult,
} from '../../types/careerAssessment';

interface AssessmentEngineProps {
  onViewReport: (payload: CareerPlanningReportData) => void;
  focusPhase?: 'holland' | 'values';
}

interface PersistOptions {
  step?: number;
  phase?: AssessmentPhase;
  hollandResult?: HollandAssessmentResult | null;
  valueResult?: ValueAssessmentResult | null;
  competencyResult?: CompetencyAssessmentResult | null;
  backgroundInfo?: BackgroundInfo | null;
}

interface AssessmentSnapshot {
  hollandResult: HollandAssessmentResult | null;
  valueResult: ValueAssessmentResult | null;
  competencyResult: CompetencyAssessmentResult | null;
  backgroundInfo: BackgroundInfo | null;
}

const STEP_PHASE_MAP: Record<number, AssessmentPhase> = {
  1: AssessmentPhase.HOLLAND,
  2: AssessmentPhase.VALUES,
  3: AssessmentPhase.COMPETENCY,
  4: AssessmentPhase.BACKGROUND,
};

const STEP_TITLES = {
  1: '霍兰德职业兴趣',
  2: '职业价值观',
  3: '优势能力盘点',
  4: '专业背景收集',
} as const;

const getInitialStep = (savedState: AssessmentState | null) => {
  if (savedState?.background) return 4;
  if (savedState?.competencyResult) return 4;
  if (savedState?.valueResult) return 3;
  if (savedState?.hollandResult) return 2;
  return 1;
};

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

const getFocusedStep = (focusPhase?: 'holland' | 'values') => {
  if (focusPhase === 'holland') return 1;
  if (focusPhase === 'values') return 2;
  return null;
};

export const AssessmentEngine: React.FC<AssessmentEngineProps> = ({ onViewReport, focusPhase }) => {
  const initialSavedStateRef = useRef<AssessmentState | null>(
    careerAssessmentService.loadAssessmentState(),
  );
  const initialSavedState = initialSavedStateRef.current;

  const [step, setStep] = useState<number>(() => getFocusedStep(focusPhase) ?? getInitialStep(initialSavedState));
  const [hollandResult, setHollandResult] = useState<HollandAssessmentResult | null>(
    initialSavedState?.hollandResult ?? null,
  );
  const [valueResult, setValueResult] = useState<ValueAssessmentResult | null>(
    initialSavedState?.valueResult ?? null,
  );
  const [competencyResult, setCompetencyResult] = useState<CompetencyAssessmentResult | null>(
    initialSavedState?.competencyResult ?? null,
  );
  const [backgroundInfo, setBackgroundInfo] = useState<BackgroundInfo | null>(
    initialSavedState?.background ?? null,
  );
  const [hasStarted, setHasStarted] = useState(() => Boolean(
    focusPhase
    ||
    initialSavedState?.hollandResult
    || initialSavedState?.valueResult
    || initialSavedState?.competencyResult
    || initialSavedState?.background,
  ));
  const [finalReport, setFinalReport] = useState<CareerRecommendation | null>(null);
  const [reportOptions, setReportOptions] = useState<CareerRecommendation[]>([]);
  const [growthAdvice, setGrowthAdvice] = useState<GrowthAdvice | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [panelCollapsed, setPanelCollapsed] = useState(() => !Boolean(
    focusPhase
    ||
    initialSavedState?.hollandResult
    || initialSavedState?.valueResult
    || initialSavedState?.competencyResult
    || initialSavedState?.background,
  ));

  const persistSnapshot = useCallback((snapshot: AssessmentSnapshot, phase: AssessmentPhase) => {
    const nextState: AssessmentState = { phase };

    if (snapshot.hollandResult) nextState.hollandResult = snapshot.hollandResult;
    if (snapshot.valueResult) nextState.valueResult = snapshot.valueResult;
    if (snapshot.competencyResult) nextState.competencyResult = snapshot.competencyResult;
    if (snapshot.backgroundInfo) nextState.background = snapshot.backgroundInfo;

    careerAssessmentService.saveAssessmentState(nextState);
  }, []);

  const persistState = useCallback((options: PersistOptions = {}) => {
    const nextStep = options.step ?? step;
    const nextState: AssessmentState = {
      phase: options.phase ?? STEP_PHASE_MAP[nextStep],
      hollandResult: options.hollandResult ?? hollandResult ?? undefined,
      valueResult: options.valueResult ?? valueResult ?? undefined,
      competencyResult: options.competencyResult ?? competencyResult ?? undefined,
      background: options.backgroundInfo ?? backgroundInfo ?? undefined,
    };

    careerAssessmentService.saveAssessmentState(nextState);
  }, [backgroundInfo, competencyResult, hollandResult, step, valueResult]);

  const progressState = useMemo<AssessmentState>(() => {
    const phase = !hasStarted
      ? AssessmentPhase.INTRO
      : finalReport
      ? AssessmentPhase.GROWTH
      : isLoading && backgroundInfo
        ? AssessmentPhase.REPORT
        : STEP_PHASE_MAP[step];

    return {
      phase,
      hollandResult: hollandResult ?? undefined,
      valueResult: valueResult ?? undefined,
      competencyResult: competencyResult ?? undefined,
      background: backgroundInfo ?? undefined,
    };
  }, [backgroundInfo, competencyResult, finalReport, hasStarted, hollandResult, isLoading, step, valueResult]);

  const handleStart = useCallback(() => {
    setHasStarted(true);
    setStep(1);
    setPanelCollapsed(false);
    setError(null);
    persistSnapshot({
      hollandResult: null,
      valueResult: null,
      competencyResult: null,
      backgroundInfo: null,
    }, AssessmentPhase.HOLLAND);
  }, [persistSnapshot]);

  const handleHollandComplete = useCallback((result: HollandAssessmentResult) => {
    setHollandResult(result);
    setValueResult(null);
    setCompetencyResult(null);
    setBackgroundInfo(null);
    setFinalReport(null);
    setReportOptions([]);
    setGrowthAdvice(null);
    setError(null);
    persistSnapshot({
      hollandResult: result,
      valueResult: null,
      competencyResult: null,
      backgroundInfo: null,
    }, AssessmentPhase.HOLLAND);
    setStep(1);
  }, [persistSnapshot]);

  const handleValueComplete = useCallback((result: ValueAssessmentResult) => {
    setValueResult(result);
    setCompetencyResult(null);
    setBackgroundInfo(null);
    setFinalReport(null);
    setReportOptions([]);
    setGrowthAdvice(null);
    setError(null);
    persistSnapshot({
      hollandResult,
      valueResult: result,
      competencyResult: null,
      backgroundInfo: null,
    }, AssessmentPhase.VALUES);
  }, [hollandResult, persistSnapshot]);

  const handleCompetencyComplete = useCallback((result: CompetencyAssessmentResult) => {
    setCompetencyResult(result);
    setBackgroundInfo(null);
    setFinalReport(null);
    setReportOptions([]);
    setGrowthAdvice(null);
    setError(null);
    persistSnapshot({
      hollandResult,
      valueResult,
      competencyResult: result,
      backgroundInfo: null,
    }, AssessmentPhase.COMPETENCY);
  }, [hollandResult, persistSnapshot, valueResult]);

  const handleStepNext = useCallback((nextStep: number) => {
    if (nextStep <= step) return;
    setStep(nextStep);
    setError(null);
    persistState({ step: nextStep, phase: STEP_PHASE_MAP[nextStep] });
  }, [persistState, step]);

  const handleBackgroundComplete = useCallback(async (result: BackgroundInfo) => {
    setBackgroundInfo(result);
    setFinalReport(null);
    setReportOptions([]);
    setGrowthAdvice(null);
    setError(null);
    persistState({ backgroundInfo: result, phase: AssessmentPhase.REPORT });

    if (!hollandResult || !valueResult || !competencyResult) {
      setError('缺少前序测评结果，请返回补全后再生成报告。');
      return;
    }

    const reportState: AssessmentState = {
      phase: AssessmentPhase.REPORT,
      hollandResult,
      valueResult,
      competencyResult,
      background: result,
    };

    setIsLoading(true);

    try {
      const reports = await careerAssessmentService.generateReport(reportState);
      const primaryReport = reports[0];

      if (!primaryReport) {
        throw new Error('AI 未返回有效的生涯规划报告，请稍后重试。');
      }

      const nextGrowthAdvice = await careerAssessmentService.generateGrowth(primaryReport, reportState);
      const nextReports = reports.slice(0, 5);

      const nextPayload: CareerPlanningReportData = {
        report: primaryReport,
        recommendations: nextReports,
        selectedReportIndex: 0,
        assessmentState: {
          phase: AssessmentPhase.GROWTH,
          hollandResult,
          valueResult,
          competencyResult,
          background: result,
        },
        growthAdvice: nextGrowthAdvice,
        growthAdviceByJob: {
          [primaryReport.jobTitle]: nextGrowthAdvice,
        },
        generatedAt: new Date().toISOString(),
      };

      setFinalReport(primaryReport);
      setReportOptions(nextReports);
      setGrowthAdvice(nextGrowthAdvice);
      persistState({ backgroundInfo: result, phase: AssessmentPhase.GROWTH });
      onViewReport(nextPayload);
    } catch (generationError) {
      setError(getErrorMessage(generationError, '报告生成失败，请稍后重试。'));
    } finally {
      setIsLoading(false);
    }
  }, [competencyResult, hollandResult, onViewReport, persistState, valueResult]);

  const canViewReport = Boolean(finalReport) && !isLoading;
  const completedCount = [hollandResult, valueResult, competencyResult, backgroundInfo].filter(Boolean).length;
  const reportPayload = useMemo<CareerPlanningReportData | null>(() => {
    if (!finalReport || !hollandResult || !valueResult || !competencyResult || !backgroundInfo) {
      return null;
    }

    return {
      report: finalReport,
      recommendations: reportOptions.length ? reportOptions : [finalReport],
      selectedReportIndex: 0,
      assessmentState: {
        phase: AssessmentPhase.GROWTH,
        hollandResult,
        valueResult,
        competencyResult,
        background: backgroundInfo,
      },
      growthAdvice: growthAdvice ?? undefined,
      growthAdviceByJob: finalReport && growthAdvice ? { [finalReport.jobTitle]: growthAdvice } : undefined,
      generatedAt: new Date().toISOString(),
    };
  }, [backgroundInfo, competencyResult, finalReport, growthAdvice, hollandResult, reportOptions, valueResult]);

  return (
    <div className="flex min-h-[720px] overflow-hidden rounded-2xl border border-zinc-200 bg-white/80 shadow-xl shadow-zinc-900/5 backdrop-blur dark:border-white/10 dark:bg-[#09090b]/90">
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="border-b border-zinc-200/80 bg-gradient-to-r from-white via-white to-emerald-50/60 px-5 py-5 dark:border-white/10 dark:from-[#09090b] dark:via-[#09090b] dark:to-emerald-500/10 md:px-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                AI 生涯规划
              </div>
              <div>
                <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
                  职业规划定位
                </h1>
                <p className="mt-2 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
                  用一套清晰的 4 步流程，把兴趣、价值观、能力和背景整理成可执行的职业方向。
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
                {hasStarted ? `当前步骤 ${step}/4 · ${STEP_TITLES[step as keyof typeof STEP_TITLES]}` : '约 20 分钟'}
              </span>
              <span className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-semibold text-zinc-600 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-zinc-300">
                已完成 {completedCount}/4
              </span>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            {canViewReport && reportPayload && (
              <button
                type="button"
                onClick={() => onViewReport(reportPayload)}
                className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
              >
                <FileText className="h-4 w-4" />
                查看报告
              </button>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5 md:px-6">
          {isLoading && (
            <div className="mb-5 rounded-3xl border border-blue-200 bg-blue-50/90 p-4 text-sm text-blue-700 dark:border-blue-400/20 dark:bg-blue-500/10 dark:text-blue-200">
              <div className="flex items-center gap-3">
                <Loader2 className="h-4 w-4 animate-spin" />
                AI 正在生成生涯规划报告，并继续为目标岗位生成成长建议...
              </div>
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-3xl border border-red-200 bg-red-50/90 p-4 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-200">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            </div>
          )}

          {!hasStarted && (
            <section className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-sky-50 p-6 shadow-sm dark:border-emerald-400/20 dark:from-emerald-500/10 dark:via-white/5 dark:to-sky-500/10">
              <div className="max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-black/20 dark:text-emerald-300 dark:ring-emerald-400/20">
                  <Sparkles className="h-3.5 w-3.5" />
                  开始定位
                </div>
                <h2 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-zinc-50">先用 20 分钟完成一次职业定位</h2>
                <p className="mt-3 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
                  你将依次完成职业兴趣、职业价值观、优势能力和专业背景 4 个模块。每一步都会自动保存进度，完成后生成职业方向、匹配依据和成长建议。
                </p>
                <div className="mt-5 grid gap-3 md:grid-cols-4">
                  {Object.entries(STEP_TITLES).map(([key, title]) => (
                    <div key={key} className="rounded-xl border border-white/70 bg-white/90 p-4 text-sm shadow-sm dark:border-white/10 dark:bg-black/20">
                      <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-300">Step {key}</p>
                      <p className="mt-2 font-semibold text-zinc-900 dark:text-zinc-100">{title}</p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleStart}
                  className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-500"
                >
                  开始测评
                </button>
              </div>
            </section>
          )}

          {hasStarted && step === 1 && (
            <HollandAssessment
              onComplete={handleHollandComplete}
              onNext={() => handleStepNext(2)}
            />
          )}

          {hasStarted && step === 2 && (
            <ValueAssessment
              onComplete={handleValueComplete}
              onNext={() => handleStepNext(3)}
            />
          )}

          {hasStarted && step === 3 && (
            <CompetencyAssessment
              onComplete={handleCompetencyComplete}
              onNext={() => handleStepNext(4)}
            />
          )}

          {hasStarted && step === 4 && (
          <div className="space-y-5">
            <BackgroundForm initialValue={backgroundInfo} onComplete={handleBackgroundComplete} />

            {finalReport && reportPayload && (
              <section className="rounded-[28px] border border-emerald-200 bg-emerald-50/60 p-5 shadow-sm dark:border-emerald-400/20 dark:bg-emerald-500/10">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200 dark:bg-black/20 dark:text-emerald-300 dark:ring-emerald-400/20">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      报告已生成
                    </div>
                    <h2 className="mt-3 text-xl font-bold text-zinc-900 dark:text-zinc-50">
                      首推岗位：{finalReport.jobTitle}
                    </h2>
                    <p className="mt-2 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
                      AI 已完成职业规划报告与目标岗位成长建议生成，你现在可以进入报告页查看完整内容。
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white px-4 py-3 text-center shadow-sm ring-1 ring-emerald-200 dark:bg-zinc-950 dark:ring-emerald-400/20">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-300">
                      匹配度
                    </p>
                    <p className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-300">
                      {finalReport.matchScore}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 lg:grid-cols-3">
                  <article className="rounded-2xl border border-white/70 bg-white/90 p-4 shadow-sm dark:border-white/10 dark:bg-black/20">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">岗位要求</p>
                    <p className="mt-2 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
                      {finalReport.requirements || '报告页查看完整岗位要求'}
                    </p>
                  </article>
                  <article className="rounded-2xl border border-white/70 bg-white/90 p-4 shadow-sm dark:border-white/10 dark:bg-black/20">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">核心任务</p>
                    <p className="mt-2 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
                      {finalReport.tasks || '报告页查看完整核心任务'}
                    </p>
                  </article>
                  <article className="rounded-2xl border border-white/70 bg-white/90 p-4 shadow-sm dark:border-white/10 dark:bg-black/20">
                    <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">匹配依据</p>
                    <p className="mt-2 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
                      {finalReport.matchRationale || '报告页查看完整匹配依据'}
                    </p>
                  </article>
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onViewReport(reportPayload)}
                    className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
                  >
                    <FileText className="h-4 w-4" />
                    查看报告
                  </button>
                </div>
              </section>
            )}
          </div>
          )}
        </div>
      </div>

      <div className="hidden lg:flex">
        <ProgressPanel
          assessmentState={progressState}
          collapsed={panelCollapsed}
          onToggleCollapse={() => setPanelCollapsed((prev) => !prev)}
        />
      </div>
    </div>
  );
};

export default AssessmentEngine;
