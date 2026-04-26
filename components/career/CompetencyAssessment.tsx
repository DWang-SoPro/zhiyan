import React, { useMemo, useState } from 'react';
import { ArrowRight, Brain, Loader2, Sparkles, Trophy } from 'lucide-react';
import SortSelect from './SortSelect';
import { STRENGTH_ABILITIES } from '../../constants/careerData';
import * as careerAssessmentService from '../../services/careerAssessmentService';
import { CompetencyAssessmentResult, CompetencyItem } from '../../types/careerAssessment';

interface CompetencyAssessmentProps {
  onComplete: (result: CompetencyAssessmentResult) => void;
  onNext: () => void;
}

interface ParsedCompetencyInsight {
  item: CompetencyItem;
  traits: string[];
  scenes: string[];
}

const GUIDE_TEXT = '恭喜你完成职业价值观梳理！职业兴趣决定你喜欢做什么，职业价值观决定你做什么更有动力，而优势能力是你天生更擅长、更容易做成事的核心底气。认清自己的优势，能帮你在学习与求职中精准放大长处、避开短板，让你做事情更有能量、更易克服挑战、走得更顺更远。本次盘点为通用素养能力，不涉及专业技能，请按最真实、最自然、最有成就感的表现选择。';

const COMPETENCY_ITEMS: CompetencyItem[] = Object.values(STRENGTH_ABILITIES).flatMap((items) =>
  items.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category as CompetencyItem['category'],
  })),
);

export const CompetencyAssessment: React.FC<CompetencyAssessmentProps> = ({ onComplete, onNext }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [result, setResult] = useState<CompetencyAssessmentResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedItems = useMemo(
    () => selectedIds
      .map((id) => COMPETENCY_ITEMS.find((item) => item.id === id))
      .filter((item): item is CompetencyItem => Boolean(item)),
    [selectedIds],
  );

  const parsedInsights = useMemo(
    () => (result ? parseCompetencyInsights(result) : []),
    [result],
  );

  const overallInterpretation = useMemo(
    () => (result ? extractOverallInterpretation(result, parsedInsights) : []),
    [parsedInsights, result],
  );

  const isReady = selectedItems.length === 5;

  const handleSelectionChange = (nextSelected: string[]) => {
    setSelectedIds(nextSelected);
    setError(null);

    if (result && !isSameSelection(nextSelected, result.selected.map((item) => item.id))) {
      setResult(null);
    }
  };

  const handleInterpret = async () => {
    if (!isReady || isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const nextResult = await careerAssessmentService.interpretCompetency(selectedItems);
      setResult(nextResult);
      onComplete(nextResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'AI 解读生成失败，请稍后重试。');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-6xl space-y-6 text-zinc-900 dark:text-zinc-100">
      <div className="rounded-3xl border border-zinc-200 bg-gradient-to-br from-sky-50 via-white to-indigo-50 p-6 shadow-sm dark:border-white/10 dark:from-sky-500/10 dark:via-zinc-950 dark:to-indigo-500/10">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-lg shadow-sky-500/20">
            <Trophy className="h-6 w-6" />
          </div>
          <div className="space-y-3">
            <div>
              <p className="text-sm font-semibold text-sky-600 dark:text-sky-300">Wave 2 · Task 9</p>
              <h2 className="mt-1 text-2xl font-bold">优势能力盘点</h2>
            </div>
            <p className="text-sm leading-7 text-zinc-600 dark:text-zinc-300">{GUIDE_TEXT}</p>
          </div>
        </div>
      </div>

      <div className="rounded-3xl border border-zinc-200 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-zinc-950/80">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
              <Brain className="h-4 w-4 text-sky-500" />
              从 5 大类 28 项能力中选出最能代表你的前 5 项
            </div>
            <p className="mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
              请按最真实、最自然、最有成就感的表现进行选择，并用上下箭头完成从高到低排序。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
              5 大类
            </span>
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-white/10 dark:text-zinc-300">
              28 项能力
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${isReady ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300' : 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300'}`}>
              已选 {selectedItems.length} / 5
            </span>
          </div>
        </div>

        <div className="mt-6">
          <SortSelect
            items={COMPETENCY_ITEMS}
            selected={selectedIds}
            onSelectionChange={handleSelectionChange}
            maxSelect={5}
            groupByCategory={true}
            disabled={isLoading}
          />
        </div>

        <div className="mt-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {selectedItems.map((item, index) => (
              <span
                key={item.id}
                className="rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-700 dark:border-sky-400/20 dark:bg-sky-500/10 dark:text-sky-300"
              >
                TOP {index + 1} · {item.name}
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={handleInterpret}
            disabled={!isReady || isLoading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/20 transition-all duration-200 hover:translate-y-[-1px] hover:shadow-xl hover:shadow-sky-500/25 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                AI 解读生成中...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                {result ? '重新生成 AI 解读' : '生成 AI 解读'}
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:border-rose-400/20 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-6">
          <div className="rounded-3xl border border-zinc-200 bg-white/90 p-6 shadow-sm dark:border-white/10 dark:bg-zinc-950/80">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-sm font-semibold text-sky-600 dark:text-sky-300">AI 优势画像</p>
                <h3 className="mt-1 text-2xl font-bold">{result.profile}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                  你的前 5 项核心优势能力已经形成一组可迁移、可放大的优势组合，可作为后续职业方向判断的重要依据。
                </p>
              </div>

              <div className="rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 dark:border-sky-400/20 dark:bg-sky-500/10">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-sky-600 dark:text-sky-300">综合优势画像类型</p>
                <p className="mt-2 text-lg font-semibold text-sky-700 dark:text-sky-200">{result.profile}</p>
              </div>
            </div>

            {overallInterpretation.length > 0 && (
              <div className="mt-5 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-white/10 dark:bg-white/5">
                <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">综合组合洞察</p>
                <div className="mt-3 space-y-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
                  {overallInterpretation.map((line, index) => (
                    <p key={`${line}-${index}`}>{line}</p>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-3">
            {parsedInsights.map(({ item, traits, scenes }, index) => (
              <article
                key={item.id}
                className="rounded-3xl border border-zinc-200 bg-white/90 p-5 shadow-sm transition-transform duration-200 hover:-translate-y-1 dark:border-white/10 dark:bg-zinc-950/80"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-600 dark:text-sky-300">
                      Core Strength #{index + 1}
                    </p>
                    <h4 className="mt-2 text-xl font-bold text-zinc-900 dark:text-zinc-100">{item.name}</h4>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{item.category}</p>
                  </div>
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 text-sm font-bold text-white shadow-md shadow-sky-500/20">
                    {index + 1}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  <div className="rounded-2xl bg-zinc-50/90 p-4 dark:bg-white/5">
                    <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100">能力特质解读</p>
                    <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
                      {traits.map((trait, traitIndex) => (
                        <li key={`${item.id}-trait-${traitIndex}`} className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
                          <span>{trait}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-indigo-50/80 p-4 dark:bg-indigo-500/10">
                    <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">适合发挥的场景</p>
                    <ul className="mt-3 space-y-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
                      {scenes.map((scene, sceneIndex) => (
                        <li key={`${item.id}-scene-${sceneIndex}`} className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                          <span>{scene}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-2 rounded-2xl bg-zinc-900 px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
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

const parseCompetencyInsights = (result: CompetencyAssessmentResult): ParsedCompetencyInsight[] => {
  const lines = result.interpretations.map(cleanLine).filter(Boolean);
  const sectionMap = new Map<string, string[]>();
  const itemIds = new Set(result.selected.map((item) => item.id));
  let currentItemId: string | null = null;

  result.selected.forEach((item) => sectionMap.set(item.id, []));

  for (const line of lines) {
    const matchedItem = findMatchedItem(line, result.selected);

    if (matchedItem) {
      currentItemId = matchedItem.id;
      sectionMap.get(matchedItem.id)?.push(line);
      continue;
    }

    if (currentItemId && itemIds.has(currentItemId)) {
      sectionMap.get(currentItemId)?.push(line);
    }
  }

  return result.selected.map((item) => {
    const sectionLines = sectionMap.get(item.id) ?? [];
    const bodyLines = sectionLines
      .map((line) => removeAbilityHeading(line, item.name))
      .map(cleanLine)
      .filter(Boolean);

    const traits = bodyLines.filter((line) => !isSceneLine(line));
    const scenes = bodyLines.filter(isSceneLine).map(normalizeSceneLine);
    const fallbackLines = bodyLines.length > 0 ? bodyLines : [
      `${item.name}是你优势组合中的稳定支点，AI 更强调它与其他能力协同时的发挥空间。`,
    ];

    const nextTraits = dedupeText(traits.length > 0 ? traits : fallbackLines.slice(0, 2));
    const nextScenes = dedupeText(scenes.length > 0 ? scenes : fallbackLines.slice(1, 3));

    return {
      item,
      traits: nextTraits,
      scenes: nextScenes.length > 0 ? nextScenes : dedupeText(fallbackLines.slice(0, 1)),
    };
  });
};

const extractOverallInterpretation = (
  result: CompetencyAssessmentResult,
  insights: ParsedCompetencyInsight[],
): string[] => {
  const matchedLines = new Set<string>();

  insights.forEach((insight) => {
    insight.traits.forEach((line) => matchedLines.add(line));
    insight.scenes.forEach((line) => matchedLines.add(line));
  });

  return result.interpretations
    .map(cleanLine)
    .filter(Boolean)
    .filter((line) => !findMatchedItem(line, result.selected))
    .filter((line) => line !== result.profile)
    .filter((line) => !matchedLines.has(normalizeSceneLine(line)) && !matchedLines.has(line))
    .filter((line) => !/综合优势画像类型|画像类型|属于.*能力型人才/.test(line));
};

const findMatchedItem = (line: string, items: CompetencyItem[]) => {
  const normalized = cleanLine(line);
  return items.find((item) => {
    const escapedName = escapeRegExp(item.name);
    const headingPattern = new RegExp(`^(?:[0-9一二三四五六七八九十]+[、.．）)\\s-]*)?${escapedName}(?:[：:（(\\s-].*)?$`);
    return headingPattern.test(normalized) || normalized.includes(`${item.name}：`) || normalized.includes(`${item.name}:`);
  }) ?? null;
};

const removeAbilityHeading = (line: string, abilityName: string) => {
  const escapedName = escapeRegExp(abilityName);
  return line
    .replace(new RegExp(`^(?:[0-9一二三四五六七八九十]+[、.．）)\\s-]*)?${escapedName}`), '')
    .replace(/^[：:\-—\s]+/, '')
    .trim();
};

const cleanLine = (line: string) => line.replace(/^[\-*•·\s]+/, '').trim();

const isSceneLine = (line: string) => /场景|适合|适宜|发挥|适用|胜任|常见于|可在|尤其在/.test(line);

const normalizeSceneLine = (line: string) => line.replace(/^(适合发挥的场景|场景|适合的场景|适宜场景)[：:\s]*/, '').trim();

const dedupeText = (items: string[]) => Array.from(new Set(items.filter(Boolean)));

const isSameSelection = (left: string[], right: string[]) =>
  left.length === right.length && left.every((value, index) => value === right[index]);

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export default CompetencyAssessment;
