import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { HOLLAND_TYPES } from '../../constants/careerData';
import {
  HollandAssessmentResult,
  HollandType,
} from '../../types/careerAssessment';
import SortSelect, { SortSelectItem } from './SortSelect';
import * as careerAssessmentService from '../../services/careerAssessmentService';

interface HollandAssessmentProps {
  onComplete: (result: HollandAssessmentResult) => void;
  onNext: () => void;
}

const INTRO_TEXT =
  '了解自己的职业兴趣，能帮你看清适合的方向、少走弯路、未来学得开心、做得长久。清晰的兴趣定位会直接影响你专业发展、实习选择、求职方向，是生涯规划最关键的第一步。';

const SCENARIO_TITLE = '中秋花车巡游任务招募';
const SCENARIO_TEXT =
  '6 大任务组（不可重复，选前 3 项）：创意设计组｜艺术型 A：设计花车、图案、灯光装饰；调研策划组｜研究型 I：资料分析、方案撰写、流程优化；技术搭建组｜现实型 R：结构组装、设备调试、落地执行；演出服务组｜社会型 S：节目组织、观众引导、服务他人；统筹指挥组｜企业型 E：任务分配、进度把控、带队推进；文案宣传组｜常规型 C：文案撰写、信息整理、规则执行';

const GENERIC_ERROR_MESSAGE = 'AI 解读暂时不可用，已先使用本地职业兴趣说明，你可以继续下一步。';

const buildLocalHollandResult = (types: HollandType[]): HollandAssessmentResult => {
  const interpretations = types.map((type) => {
    const meta = hollandMeta.get(type);
    if (!meta) {
      return `${type} 型兴趣倾向已记录，后续报告会继续结合你的价值观、能力和背景进行综合判断。`;
    }

    const careers = meta.careers?.length ? `典型方向包括：${meta.careers.join('、')}。` : '';
    return `${meta.name}（${type}）：${meta.traits}${careers}`;
  });

  const labels = types
    .map((type) => {
      const meta = hollandMeta.get(type);
      return meta ? `${meta.name}（${type}）` : type;
    })
    .join('、');

  interpretations.push(
    `${types.join('')} 组合显示你当前更偏向${labels}的交叉方向。建议后续结合职业价值观、优势能力和专业背景，优先寻找既能解决实际问题、又需要分析判断与创意表达的任务场景。`,
  );

  return {
    code: types.join(''),
    types,
    interpretations,
  };
};

const hollandOptions: SortSelectItem[] = HOLLAND_TYPES.map((item) => {
  const [groupName, details = ''] = item.scenario.split(' — ');

  return {
    id: item.code,
    name: groupName,
    category: `${item.name} ${item.code}`,
    description: details,
  };
});

const hollandMeta = new Map(
  HOLLAND_TYPES.map((item) => [item.code, item]),
);

const getCombinedInterpretation = (result: HollandAssessmentResult | null) => {
  if (!result) return '';

  const remaining = result.interpretations.slice(result.types.length);
  if (remaining.length > 0) {
    return remaining.join('\n\n');
  }

  return '';
};

const MarkdownInsight = ({ content }: { content: string }) => (
  <div className="mt-3 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        p: ({ children }) => <p className="my-2 first:mt-0 last:mb-0">{children}</p>,
        strong: ({ children }) => (
          <strong className="font-semibold text-zinc-900 dark:text-zinc-50">{children}</strong>
        ),
        em: ({ children }) => <em className="italic text-zinc-700 dark:text-zinc-200">{children}</em>,
        ul: ({ children }) => <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>,
        ol: ({ children }) => <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>,
        li: ({ children }) => <li className="pl-1">{children}</li>,
        code: ({ children }) => (
          <code className="rounded-md border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 text-[12px] font-medium text-zinc-800 dark:border-white/10 dark:bg-white/10 dark:text-zinc-100">
            {children}
          </code>
        ),
        a: ({ children, href }) => (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-emerald-700 underline underline-offset-4 hover:text-emerald-800 dark:text-emerald-300 dark:hover:text-emerald-200"
          >
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  </div>
);

export const HollandAssessment: React.FC<HollandAssessmentProps> = ({
  onComplete,
  onNext,
}) => {
  const [selectedCodes, setSelectedCodes] = useState<string[]>([]);
  const [result, setResult] = useState<HollandAssessmentResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);
  const resolvedKeyRef = useRef('');

  const selectedTypes = useMemo(
    () => selectedCodes.map((code) => code as HollandType),
    [selectedCodes],
  );

  useEffect(() => {
    if (selectedTypes.length !== 3) {
      setResult(null);
      setError(null);
      setIsLoading(false);
      resolvedKeyRef.current = '';
      return;
    }

    const currentKey = selectedTypes.join('');
    if (resolvedKeyRef.current === currentKey && result?.code === currentKey) {
      return;
    }

    const currentRequestId = requestIdRef.current + 1;
    requestIdRef.current = currentRequestId;
    setIsLoading(true);
    setError(null);
    setResult(null);

    let isActive = true;

    careerAssessmentService.interpretHolland(selectedTypes)
      .then((nextResult) => {
        if (!isActive || requestIdRef.current !== currentRequestId) return;

        resolvedKeyRef.current = currentKey;
        setResult(nextResult);
        onComplete(nextResult);
      })
      .catch((err: unknown) => {
        if (!isActive || requestIdRef.current !== currentRequestId) return;

        const fallbackResult = buildLocalHollandResult(selectedTypes);
        resolvedKeyRef.current = currentKey;
        setIsLoading(false);
        setResult(fallbackResult);
        onComplete(fallbackResult);
        console.warn('Failed to interpret Holland result, using local fallback:', err);
        setError(GENERIC_ERROR_MESSAGE);
      })
      .finally(() => {
        if (isActive && requestIdRef.current === currentRequestId) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [onComplete, result?.code, selectedTypes]);

  const singleTypeInterpretations = useMemo(() => {
    if (!result) return [];

    return result.types.map((type, index) => ({
      code: type,
      label: hollandMeta.get(type)?.name || type,
      content: result.interpretations[index] || '暂无该字母维度解读，请稍后重试。',
    }));
  }, [result]);

  const combinedInterpretation = useMemo(
    () => getCombinedInterpretation(result),
    [result],
  );

  return (
    <section className="space-y-6 rounded-[28px] border border-zinc-200 bg-white/95 p-5 shadow-xl shadow-zinc-900/5 backdrop-blur dark:border-white/10 dark:bg-[#09090b]/95 md:p-6">
      <div className="space-y-4 rounded-3xl border border-rose-200/70 bg-gradient-to-br from-rose-50 via-white to-amber-50 p-5 dark:border-rose-400/20 dark:bg-gradient-to-br dark:from-rose-500/10 dark:via-transparent dark:to-amber-500/10">
        <div className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-3 py-1 text-xs font-semibold text-rose-600 shadow-sm dark:border-rose-400/20 dark:bg-white/5 dark:text-rose-200">
          <Sparkles className="h-3.5 w-3.5" />
          Holland 职业兴趣测评
        </div>
        <div className="space-y-3">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 md:text-2xl">
            先锁定你最有感觉的任务角色
          </h2>
          <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-300">
            {INTRO_TEXT}
          </p>
        </div>

        <div className="rounded-3xl border border-amber-200/70 bg-white/80 p-4 shadow-sm dark:border-amber-400/20 dark:bg-black/20">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-amber-600 dark:text-amber-300">
            {SCENARIO_TITLE}
          </p>
          <p className="mt-2 text-sm leading-7 text-zinc-600 dark:text-zinc-300">
            {SCENARIO_TEXT}
          </p>
          <p className="mt-3 text-sm font-medium text-zinc-700 dark:text-zinc-200">
            请选择最想做的 ①______ ②______ ③______（代码）
          </p>
        </div>
      </div>

      <SortSelect
        items={hollandOptions}
        selected={selectedCodes}
        onSelectionChange={setSelectedCodes}
        maxSelect={3}
        disabled={isLoading}
      />

      <div className="rounded-3xl border border-dashed border-zinc-200 bg-zinc-50/80 p-4 dark:border-white/10 dark:bg-white/5">
        <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
          <span className="font-medium text-zinc-700 dark:text-zinc-200">当前排序：</span>
          {selectedCodes.length > 0 ? (
            selectedCodes.map((code, index) => (
              <span
                key={`${code}-${index}`}
                className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-zinc-700 shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-200 dark:ring-white/10"
              >
                {index + 1}. {code} · {hollandMeta.get(code)?.name}
              </span>
            ))
          ) : (
            <span>请从 6 个任务组中选择你的 Top 3。</span>
          )}
        </div>
      </div>

      {isLoading && (
        <div className="rounded-3xl border border-blue-200 bg-blue-50/80 p-5 text-sm text-blue-700 dark:border-blue-400/20 dark:bg-blue-500/10 dark:text-blue-200">
          <div className="flex items-center gap-3">
            <Loader2 className="h-4 w-4 animate-spin" />
            AI 正在根据你的前三兴趣生成霍兰德解读...
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-3xl border border-red-200 bg-red-50/80 p-5 text-sm text-red-700 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>{error}</p>
          </div>
        </div>
      )}

      {result && !isLoading && (
        <div className="space-y-5 rounded-3xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-400/20 dark:bg-emerald-500/10">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600 dark:text-emerald-300">
                AI 解读结果
              </p>
              <h3 className="mt-2 text-xl font-bold text-zinc-900 dark:text-zinc-50">
                三大职业倾向代码：{result.types.join('→')}
              </h3>
            </div>
            <div className="inline-flex items-center justify-center rounded-2xl bg-white px-4 py-3 text-lg font-black tracking-[0.32em] text-emerald-600 shadow-sm ring-1 ring-emerald-200 dark:bg-zinc-950 dark:text-emerald-300 dark:ring-emerald-400/20">
              {result.code}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {singleTypeInterpretations.map((item) => (
              <article
                key={item.code}
                className="rounded-2xl border border-white/70 bg-white/90 p-4 shadow-sm dark:border-white/10 dark:bg-black/20"
              >
                <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {item.code} · {item.label}
                </p>
                <MarkdownInsight content={item.content} />
              </article>
            ))}
          </div>

          <article className="rounded-2xl border border-emerald-200/80 bg-white/90 p-5 shadow-sm dark:border-emerald-400/20 dark:bg-black/20">
            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
              {result.code} 组合解释
            </p>
            <MarkdownInsight content={combinedInterpretation || '暂无组合解读，请稍后重试。'} />
          </article>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
            >
              继续下一步
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};

export default HollandAssessment;
