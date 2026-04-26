import React from 'react';
import {
  BookOpen,
  Briefcase,
  FlaskConical,
  Route,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  GrowthAdvice as GrowthAdviceData,
  GrowthDimension,
  RadarScore,
} from '../../types/careerAssessment';

interface GrowthAdviceProps {
  growthAdvice: GrowthAdviceData;
  userScores: RadarScore[];
  targetScores: RadarScore[];
}

type AdviceCard = {
  key: 'learning' | 'research' | 'practiceInternship' | 'longTermPath';
  title: string;
  description: string;
  actions: string[];
  icon: React.ElementType;
  accent: string;
  badge?: string;
  extra?: string;
};

const DIMENSION_ORDER: GrowthDimension[] = [
  GrowthDimension.DRIVE_MATCH,
  GrowthDimension.KNOWLEDGE_MATCH,
  GrowthDimension.SKILL_MASTERY,
  GrowthDimension.CERT_READINESS,
  GrowthDimension.PRACTICE_MATCH,
  GrowthDimension.STRENGTH_FIT,
];

const DIMENSION_LABELS: Record<GrowthDimension, string> = {
  [GrowthDimension.DRIVE_MATCH]: '驱动力',
  [GrowthDimension.KNOWLEDGE_MATCH]: '专业知识',
  [GrowthDimension.SKILL_MASTERY]: '技能工具',
  [GrowthDimension.CERT_READINESS]: '证书资质',
  [GrowthDimension.PRACTICE_MATCH]: '实践经历',
  [GrowthDimension.STRENGTH_FIT]: '优势能力',
};

const CARD_ACCENTS = {
  learning: 'from-emerald-500/15 via-emerald-500/5 to-transparent border-emerald-200/70 dark:border-emerald-500/20',
  research: 'from-sky-500/15 via-sky-500/5 to-transparent border-sky-200/70 dark:border-sky-500/20',
  practiceInternship: 'from-violet-500/15 via-violet-500/5 to-transparent border-violet-200/70 dark:border-violet-500/20',
  longTermPath: 'from-amber-500/15 via-amber-500/5 to-transparent border-amber-200/70 dark:border-amber-500/20',
} as const;

const clampScore = (score: number) => Math.min(10, Math.max(0, Number.isFinite(score) ? score : 0));

const normalizeScores = (scores: RadarScore[], fallbackScores: RadarScore[] = []): RadarScore[] => {
  const scoreMap = new Map<GrowthDimension, number>();

  [...fallbackScores, ...scores].forEach((item) => {
    scoreMap.set(item.dimension, clampScore(item.score));
  });

  return DIMENSION_ORDER.map((dimension) => ({
    dimension,
    score: scoreMap.get(dimension) ?? 0,
  }));
};

const getLargestGapDimension = (userScores: RadarScore[], targetScores: RadarScore[]) => {
  return DIMENSION_ORDER.reduce<{ dimension: GrowthDimension; gap: number }>(
    (largest, dimension) => {
      const user = userScores.find((item) => item.dimension === dimension)?.score ?? 0;
      const target = targetScores.find((item) => item.dimension === dimension)?.score ?? 0;
      const gap = target - user;

      if (gap > largest.gap) {
        return { dimension, gap };
      }

      return largest;
    },
    {
      dimension: GrowthDimension.KNOWLEDGE_MATCH,
      gap: Number.NEGATIVE_INFINITY,
    },
  );
};

const splitSentences = (text: string) => {
  return text
    .split(/[；;。\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const compactPhrase = (text: string) => text.replace(/^[\d一二三四五六七八九十.、\-\s]+/, '').trim();

const deriveActionItems = (text: string, fallbackPrefix: string): string[] => {
  const rawItems = text
    .split(/[；;。\n，,]/)
    .map(compactPhrase)
    .filter((item) => item.length >= 3);

  const uniqueItems = Array.from(new Set(rawItems));

  if (uniqueItems.length > 0) {
    return uniqueItems.slice(0, 4).map((item) => {
      if (/^(学习|掌握|参与|补充|优先|积累|夯实|强化|寻找|跟进|准备|建立|规划)/.test(item)) {
        return item;
      }

      return `${fallbackPrefix}${item}`;
    });
  }

  return [`${fallbackPrefix}${text.trim()}`];
};

const getPolygonPoints = (scores: RadarScore[], radius: number, center: number) => {
  return scores
    .map((item, index) => {
      const angle = -Math.PI / 2 + (Math.PI * 2 * index) / DIMENSION_ORDER.length;
      const scaledRadius = (clampScore(item.score) / 10) * radius;
      const x = center + Math.cos(angle) * scaledRadius;
      const y = center + Math.sin(angle) * scaledRadius;
      return `${x},${y}`;
    })
    .join(' ');
};

const getAxisPoint = (index: number, radius: number, center: number) => {
  const angle = -Math.PI / 2 + (Math.PI * 2 * index) / DIMENSION_ORDER.length;
  return {
    x: center + Math.cos(angle) * radius,
    y: center + Math.sin(angle) * radius,
  };
};

const SimpleCareerRadarChart: React.FC<{
  userScores: RadarScore[];
  targetScores: RadarScore[];
}> = ({ userScores, targetScores }) => {
  const size = 320;
  const center = size / 2;
  const radius = 106;
  const rings = [2, 4, 6, 8, 10];

  return (
    <div className="rounded-[28px] border border-zinc-200 bg-white/90 p-5 shadow-sm dark:border-white/10 dark:bg-white/5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-white">能力差距雷达图</h3>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">对比你当前状态与目标岗位胜任要求，快速定位优先补强方向。</p>
        </div>
        <div className="flex flex-wrap gap-3 text-xs font-medium">
          <LegendDot label="当前得分" color="bg-emerald-500" />
          <LegendDot label="目标岗位要求" color="bg-sky-500" />
        </div>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
        <div className="mx-auto w-full max-w-[360px]">
          <svg viewBox={`0 0 ${size} ${size}`} className="h-auto w-full overflow-visible">
            {rings.map((ring) => (
              <polygon
                key={ring}
                points={getPolygonPoints(
                  DIMENSION_ORDER.map((dimension) => ({ dimension, score: ring })),
                  radius,
                  center,
                )}
                fill="none"
                stroke="currentColor"
                className="text-zinc-200 dark:text-white/10"
                strokeWidth="1"
              />
            ))}

            {DIMENSION_ORDER.map((_, index) => {
              const point = getAxisPoint(index, radius, center);
              return (
                <line
                  key={`axis-${index}`}
                  x1={center}
                  y1={center}
                  x2={point.x}
                  y2={point.y}
                  stroke="currentColor"
                  className="text-zinc-200 dark:text-white/10"
                  strokeWidth="1"
                />
              );
            })}

            <polygon
              points={getPolygonPoints(targetScores, radius, center)}
              fill="rgba(14,165,233,0.14)"
              stroke="#0ea5e9"
              strokeWidth="2.5"
            />
            <polygon
              points={getPolygonPoints(userScores, radius, center)}
              fill="rgba(16,185,129,0.16)"
              stroke="#10b981"
              strokeWidth="2.5"
            />

            {DIMENSION_ORDER.map((dimension, index) => {
              const labelPoint = getAxisPoint(index, radius + 26, center);
              return (
                <text
                  key={dimension}
                  x={labelPoint.x}
                  y={labelPoint.y}
                  textAnchor={labelPoint.x > center + 6 ? 'start' : labelPoint.x < center - 6 ? 'end' : 'middle'}
                  dominantBaseline={labelPoint.y > center + 10 ? 'hanging' : labelPoint.y < center - 10 ? 'auto' : 'middle'}
                  className="fill-zinc-600 text-[11px] font-medium dark:fill-zinc-300"
                >
                  {DIMENSION_LABELS[dimension]}
                </text>
              );
            })}
          </svg>
        </div>

        <div className="grid flex-1 gap-3 sm:grid-cols-2">
          {DIMENSION_ORDER.map((dimension) => {
            const user = userScores.find((item) => item.dimension === dimension)?.score ?? 0;
            const target = targetScores.find((item) => item.dimension === dimension)?.score ?? 0;
            const gap = Math.max(0, target - user);

            return (
              <div
                key={dimension}
                className="rounded-2xl border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-white/10 dark:bg-white/5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-zinc-900 dark:text-white">{DIMENSION_LABELS[dimension]}</p>
                    <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">当前 {user.toFixed(1)} / 目标 {target.toFixed(1)}</p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2 py-1 text-[11px] font-semibold text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    差距 {gap.toFixed(1)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const LegendDot: React.FC<{ label: string; color: string }> = ({ label, color }) => (
  <span className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-300">
    <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
    {label}
  </span>
);

export const GrowthAdvice: React.FC<GrowthAdviceProps> = ({
  growthAdvice,
  userScores,
  targetScores,
}) => {
  const normalizedTargetScores = normalizeScores(targetScores, growthAdvice.radarScores);
  const normalizedUserScores = normalizeScores(userScores);
  const largestGap = getLargestGapDimension(normalizedUserScores, normalizedTargetScores);

  const cards: AdviceCard[] = [
    {
      key: 'learning',
      title: '学习提升建议',
      description: growthAdvice.learning,
      actions: deriveActionItems(growthAdvice.learning, '优先补强'),
      icon: BookOpen,
      accent: CARD_ACCENTS.learning,
      badge: `优先补强：${DIMENSION_LABELS[largestGap.dimension]}`,
    },
    {
      key: 'research',
      title: '研究 / 课题建议',
      description: growthAdvice.research,
      actions: deriveActionItems(growthAdvice.research, '围绕'),
      icon: FlaskConical,
      accent: CARD_ACCENTS.research,
    },
    {
      key: 'practiceInternship',
      title: '实践 / 实习建议',
      description: growthAdvice.practice,
      extra: growthAdvice.internship,
      actions: [
        ...deriveActionItems(growthAdvice.practice, '参与'),
        ...deriveActionItems(growthAdvice.internship, '优先寻找'),
      ].slice(0, 4),
      icon: Briefcase,
      accent: CARD_ACCENTS.practiceInternship,
    },
    {
      key: 'longTermPath',
      title: '长期发展路径建议',
      description: growthAdvice.longTermPath,
      actions: deriveActionItems(growthAdvice.longTermPath, '规划'),
      icon: Route,
      accent: CARD_ACCENTS.longTermPath,
    },
  ];

  return (
    <section className="relative overflow-hidden rounded-[32px] border border-zinc-200 bg-white/95 p-5 shadow-xl shadow-zinc-900/5 backdrop-blur-sm dark:border-white/10 dark:bg-[#09090b]/95 sm:p-6 lg:p-7">
      <div className="pointer-events-none absolute -left-10 top-8 h-32 w-32 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-0 h-40 w-40 rounded-full bg-sky-400/10 blur-3xl" />

      <div className="relative z-10 space-y-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Wave 3 · Task 14 · 成长建议
            </div>
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-white">目标岗位成长建议</h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-zinc-600 dark:text-zinc-300">
              基于你的当前能力得分与目标岗位要求，生成阶段性提升建议，帮助你明确近期补强重点和中长期发展路径。
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-2xl border border-amber-200 bg-amber-50/80 px-3 py-2 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
            <Target className="h-4 w-4" />
            当前最大能力差距：<span className="font-semibold">{DIMENSION_LABELS[largestGap.dimension]}</span>
          </div>
        </div>

        <SimpleCareerRadarChart
          userScores={normalizedUserScores}
          targetScores={normalizedTargetScores}
        />

        <div className="grid gap-4 xl:grid-cols-2">
          {cards.map((card) => {
            const Icon = card.icon;

            return (
              <article
                key={card.key}
                className={`rounded-[28px] border bg-gradient-to-br p-5 shadow-sm ${card.accent} dark:bg-white/5`}
              >
                <div className="mb-4 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <div className="rounded-2xl bg-white/90 p-3 text-zinc-700 shadow-sm dark:bg-white/10 dark:text-zinc-100">
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">{card.title}</h3>
                      {card.badge ? (
                        <span className="mt-2 inline-flex rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-zinc-700 shadow-sm dark:bg-white/10 dark:text-zinc-200">
                          {card.badge}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                <p className="text-sm leading-7 text-zinc-700 dark:text-zinc-200">{card.description}</p>
                {card.extra ? (
                  <p className="mt-3 rounded-2xl border border-white/70 bg-white/70 p-3 text-sm leading-7 text-zinc-700 dark:border-white/10 dark:bg-white/5 dark:text-zinc-200">
                    <span className="font-semibold">补充方向：</span>
                    {card.extra}
                  </p>
                ) : null}

                <div className="mt-4 rounded-2xl border border-zinc-200/80 bg-white/75 p-4 dark:border-white/10 dark:bg-[#0f172a]/30">
                  <p className="mb-3 text-sm font-semibold text-zinc-900 dark:text-white">可执行行动清单</p>
                  <ul className="space-y-2">
                    {card.actions.map((action, index) => (
                      <li key={`${card.key}-${index}`} className="flex items-start gap-2.5 text-sm leading-6 text-zinc-700 dark:text-zinc-200">
                        <span className="mt-1 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[11px] font-semibold text-white dark:bg-white dark:text-zinc-900">
                          {index + 1}
                        </span>
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default GrowthAdvice;
