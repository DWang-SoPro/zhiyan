import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowRight, HeartHandshake, Loader2, Sparkles, Star } from 'lucide-react';
import { WORK_VALUES } from '../../constants/careerData';
import SortSelect from './SortSelect';
import { interpretValues, loadAssessmentState } from '../../services/careerAssessmentService';
import { CareerValue, ValueAssessmentResult } from '../../types/careerAssessment';

interface ValueAssessmentProps {
  onComplete: (result: ValueAssessmentResult) => void;
  onNext: () => void;
}

const VALUE_LOOKUP = new Map(WORK_VALUES.map((item) => [item.id, item]));

const cleanInterpretationText = (text: string): string => text
  .replace(/```[\s\S]*?```/g, '')
  .replace(/^#+\s*/gm, '')
  .replace(/^[-*_]{3,}\s*$/gm, '')
  .replace(/^(你好|您好)[，,！!。.\s].*$/gm, '')
  .replace(/我们为用户提供.*$/gm, '')
  .replace(/内部提示词|提示词|用户提供/gi, '')
  .replace(/^\d+[.、)）]\s*/gm, '')
  .replace(/\s{2,}/g, ' ')
  .trim();

const buildFormalValueInterpretation = (
  item: (typeof WORK_VALUES)[number],
  rank: number,
  rawLines: string[],
) => {
  const related = rawLines
    .map(cleanInterpretationText)
    .find((line) => line.includes(item.name) && line.length > item.name.length + 6);

  if (related && !/^[-—\s]*$/.test(related)) return related;

  return [
    `简短说明：${item.description}。`,
    `排序解读：你把“${item.name}”放在第 ${rank} 位，说明它是你评估机会时的重要判断标准。`,
    `职业影响：选择岗位时，应重点观察工作内容、团队机制和发展路径是否能支持这一价值观。`,
    `可执行建议：面试或筛选机会时，主动询问与“${item.name}”相关的真实工作场景、评价方式和资源支持。`,
  ].join('\n');
};

export const ValueAssessment: React.FC<ValueAssessmentProps> = ({ onComplete, onNext }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [result, setResult] = useState<ValueAssessmentResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hollandResult = useMemo(() => loadAssessmentState()?.hollandResult, []);

  const selectedValues = useMemo(
    () => selectedIds
      .map((id) => VALUE_LOOKUP.get(id)?.name)
      .filter((value): value is CareerValue => Boolean(value)),
    [selectedIds],
  );

  const selectedItems = useMemo(
    () => selectedValues
      .map((value) => WORK_VALUES.find((item) => item.name === value))
      .filter((item): item is (typeof WORK_VALUES)[number] => Boolean(item)),
    [selectedValues],
  );

  const canInterpret = selectedValues.length === 5 && !isLoading;

  useEffect(() => {
    setResult(null);
    setError(null);
  }, [selectedIds]);

  const handleInterpret = async () => {
    if (!canInterpret) return;

    setIsLoading(true);
    setError(null);

    try {
      const nextResult = await interpretValues(selectedValues);
      setResult(nextResult);
      onComplete(nextResult);
    } catch (interpretError) {
      setError(interpretError instanceof Error ? interpretError.message : '价值观解读生成失败，请稍后重试。');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-zinc-200 bg-gradient-to-br from-white via-amber-50/40 to-orange-50/70 p-6 shadow-xl shadow-amber-100/30 dark:border-white/10 dark:from-zinc-950 dark:via-amber-500/5 dark:to-orange-500/10 dark:shadow-black/20">
      <div className="pointer-events-none absolute -right-16 top-0 h-40 w-40 rounded-full bg-amber-300/20 blur-3xl dark:bg-amber-400/10" />
      <div className="pointer-events-none absolute -left-16 bottom-0 h-40 w-40 rounded-full bg-orange-300/20 blur-3xl dark:bg-orange-400/10" />

      <div className="relative z-10 space-y-6">
        <header className="space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-white/80 px-3 py-1 text-xs font-medium text-amber-700 shadow-sm dark:border-amber-400/20 dark:bg-white/5 dark:text-amber-300">
            <HeartHandshake className="h-3.5 w-3.5" />
            Wave 2 · Task 8 · 职业价值观
          </div>

          <div className="space-y-3">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
              职业兴趣决定你喜欢做什么，职业价值观决定你做什么更有动力。
            </h2>
            <p className="max-w-4xl text-sm leading-7 text-zinc-600 dark:text-zinc-300">
              {hollandResult
                ? `结合你上一轮的霍兰德结果 ${hollandResult.code}，你已经看见自己更容易被什么类型的工作吸引。接下来我们继续往前一步：价值观会告诉你，在真正进入工作现场时，什么最能支撑你持续投入、主动克服挑战，并决定你未来的职业幸福感与长期成就。`
                : '你已经完成了职业兴趣探索，知道自己更容易被什么类型的工作吸引。接下来我们继续往前一步：价值观会告诉你，在真正进入工作现场时，什么最能支撑你持续投入、主动克服挑战，并决定你未来的职业幸福感与长期成就。'}
            </p>
            <div className="rounded-2xl border border-amber-200/70 bg-white/80 p-4 text-sm leading-7 text-zinc-700 shadow-sm dark:border-amber-400/20 dark:bg-white/5 dark:text-zinc-200">
              假设你即将入职一家新公司，请从下面 16 项职业价值观中，选出你最在意、最不能妥协的 5 项，并按重要性排序。
            </div>
          </div>
        </header>

        <SortSelect
          items={WORK_VALUES}
          selected={selectedIds}
          onSelectionChange={setSelectedIds}
          maxSelect={5}
          disabled={isLoading}
        />

        <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200/80 bg-white/85 p-4 dark:border-white/10 dark:bg-white/5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              当前已锁定 {selectedValues.length}/5 项核心价值观
            </p>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              选满 5 项后即可生成 AI 解读；如需调整优先级，可继续拖动上移/下移按钮排序。
            </p>
          </div>

          <button
            type="button"
            onClick={handleInterpret}
            disabled={!canInterpret}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-amber-500/20 transition hover:from-amber-400 hover:to-orange-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {isLoading ? '正在生成解读...' : '生成 AI 解读'}
          </button>
        </div>

        {error && (
          <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && (
          <div className="space-y-5 rounded-3xl border border-amber-200/70 bg-white/90 p-5 shadow-lg shadow-amber-100/20 dark:border-amber-400/20 dark:bg-zinc-900/70 dark:shadow-black/10">
            <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                  <Star className="h-3.5 w-3.5" />
                  你的前 5 项核心职业价值观
                </div>
                <h3 className="mt-3 text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                  这些价值观，是你未来做选择时最重要的职业驱动力。
                </h3>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {selectedItems.map((item, index) => (
                <article
                  key={item.id}
                  className="rounded-2xl border border-zinc-200 bg-gradient-to-br from-white to-amber-50/50 p-4 shadow-sm dark:border-white/10 dark:from-zinc-900 dark:to-amber-500/5"
                >
                  <div className="flex items-start gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-500 text-sm font-semibold text-white shadow-md shadow-amber-500/20">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <h4 className="text-base font-semibold text-zinc-900 dark:text-zinc-50">{item.name}</h4>
                      <p className="mt-1 text-xs leading-6 text-zinc-500 dark:text-zinc-400">{item.description}</p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-xl bg-amber-50/80 p-3 text-sm leading-7 text-zinc-700 dark:bg-white/5 dark:text-zinc-200">
                    <div className="whitespace-pre-line">
                      {buildFormalValueInterpretation(item, index + 1, result.interpretations)}
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={onNext}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
              >
                继续下一步
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ValueAssessment;
