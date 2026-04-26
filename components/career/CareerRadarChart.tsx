import React, { useMemo, useId } from 'react';
import { GrowthDimension, RadarScore } from '../../types/careerAssessment';

interface CareerRadarChartProps {
  userScores: RadarScore[];
  targetScores?: RadarScore[];
  size?: number;
  title?: string;
}

interface DimensionMeta {
  dimension: GrowthDimension;
  label: string;
  labelLines: [string, string];
}

interface RadarPoint {
  x: number;
  y: number;
}

const DIMENSIONS: DimensionMeta[] = [
  {
    dimension: GrowthDimension.DRIVE_MATCH,
    label: '职业驱动力匹配度',
    labelLines: ['职业驱动力', '匹配度'],
  },
  {
    dimension: GrowthDimension.KNOWLEDGE_MATCH,
    label: '专业知识匹配度',
    labelLines: ['专业知识', '匹配度'],
  },
  {
    dimension: GrowthDimension.SKILL_MASTERY,
    label: '技能工具掌握度',
    labelLines: ['技能工具', '掌握度'],
  },
  {
    dimension: GrowthDimension.CERT_READINESS,
    label: '证书资质完备度',
    labelLines: ['证书资质', '完备度'],
  },
  {
    dimension: GrowthDimension.PRACTICE_MATCH,
    label: '实践经历匹配度',
    labelLines: ['实践经历', '匹配度'],
  },
  {
    dimension: GrowthDimension.STRENGTH_FIT,
    label: '优势能力契合度',
    labelLines: ['优势能力', '契合度'],
  },
];

const MAX_SCORE = 10;
const GRID_LEVELS = [0.2, 0.4, 0.6, 0.8, 1];
const GRID_STROKE = 'rgba(255,255,255,0.3)';
const USER_FILL = 'rgba(59, 130, 246, 0.3)';
const USER_STROKE = 'rgba(59, 130, 246, 0.8)';
const TARGET_FILL = 'rgba(16, 185, 129, 0.2)';
const TARGET_STROKE = 'rgba(16, 185, 129, 0.6)';

const clampScore = (score?: number) => {
  if (!Number.isFinite(score)) return 0;
  return Math.min(MAX_SCORE, Math.max(0, Number(score)));
};

const formatScore = (score: number) => {
  const safeScore = clampScore(score);
  return Number.isInteger(safeScore) ? `${safeScore}` : safeScore.toFixed(1);
};

const toPointString = (points: RadarPoint[]) => (
  points.map(({ x, y }) => `${x.toFixed(2)},${y.toFixed(2)}`).join(' ')
);

export const CareerRadarChart: React.FC<CareerRadarChartProps> = ({
  userScores,
  targetScores,
  size = 300,
  title,
}) => {
  const rawId = useId().replace(/:/g, '');
  const titleId = `${rawId}-career-radar-title`;
  const center = size / 2;
  const labelGutter = Math.max(54, size * 0.19);
  const radius = Math.max(42, (size - labelGutter * 2) / 2);
  const labelRadius = radius + Math.max(26, size * 0.09);
  const hasTargetScores = Boolean(targetScores?.length);

  const userScoreMap = useMemo(
    () => new Map(userScores.map(({ dimension, score }) => [dimension, clampScore(score)])),
    [userScores],
  );

  const targetScoreMap = useMemo(
    () => new Map((targetScores || []).map(({ dimension, score }) => [dimension, clampScore(score)])),
    [targetScores],
  );

  const getPoint = (index: number, valueRatio: number): RadarPoint => {
    const angle = (Math.PI * 2 * index) / DIMENSIONS.length - Math.PI / 2;
    const pointRadius = radius * valueRatio;

    return {
      x: center + pointRadius * Math.cos(angle),
      y: center + pointRadius * Math.sin(angle),
    };
  };

  const gridPolygons = GRID_LEVELS.map((level) => (
    DIMENSIONS.map((_, index) => getPoint(index, level))
  ));

  const axes = DIMENSIONS.map((dimension, index) => ({
    dimension: dimension.dimension,
    end: getPoint(index, 1),
  }));

  const userPoints = DIMENSIONS.map((item, index) => (
    getPoint(index, (userScoreMap.get(item.dimension) || 0) / MAX_SCORE)
  ));

  const targetPoints = DIMENSIONS.map((item, index) => (
    getPoint(index, (targetScoreMap.get(item.dimension) || 0) / MAX_SCORE)
  ));

  const labelPositions = DIMENSIONS.map((item, index) => {
    const angle = (Math.PI * 2 * index) / DIMENSIONS.length - Math.PI / 2;
    const x = center + labelRadius * Math.cos(angle);
    const y = center + labelRadius * Math.sin(angle);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const anchor = Math.abs(cos) < 0.25 ? 'middle' : cos > 0 ? 'start' : 'end';
    const yOffset = sin < -0.75 ? -2 : sin > 0.75 ? 8 : 3;

    return {
      ...item,
      x,
      y: y + yOffset,
      anchor: anchor as 'start' | 'middle' | 'end',
      userScore: userScoreMap.get(item.dimension) || 0,
      targetScore: targetScoreMap.get(item.dimension),
    };
  });

  return (
    <figure className="w-fit rounded-3xl border border-zinc-200 bg-zinc-950 p-4 shadow-xl shadow-zinc-900/10 dark:border-white/10 dark:bg-zinc-950/90">
      {title && (
        <figcaption
          id={titleId}
          className="mb-3 text-center text-sm font-semibold tracking-tight text-zinc-50"
        >
          {title}
        </figcaption>
      )}

      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-labelledby={title ? titleId : undefined}
        className="overflow-visible"
      >
        {!title && <title>六维成长能力雷达图</title>}

        <g aria-hidden="true">
          {GRID_LEVELS.map((level) => (
            <circle
              key={`circle-grid-${level}`}
              cx={center}
              cy={center}
              r={radius * level}
              fill="none"
              stroke={GRID_STROKE}
              strokeWidth="1"
            />
          ))}

          {gridPolygons.map((points, index) => (
            <polygon
              key={`hex-grid-${index}`}
              points={toPointString(points)}
              fill="none"
              stroke={GRID_STROKE}
              strokeWidth="1"
              strokeLinejoin="round"
            />
          ))}

          {axes.map(({ dimension, end }) => (
            <line
              key={`axis-${dimension}`}
              x1={center}
              y1={center}
              x2={end.x}
              y2={end.y}
              stroke={GRID_STROKE}
              strokeWidth="1"
            />
          ))}
        </g>

        {hasTargetScores && (
          <polygon
            points={toPointString(targetPoints)}
            fill={TARGET_FILL}
            stroke={TARGET_STROKE}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        )}

        <polygon
          points={toPointString(userPoints)}
          fill={USER_FILL}
          stroke={USER_STROKE}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />

        {hasTargetScores && targetPoints.map((point, index) => (
          <circle
            key={`target-point-${DIMENSIONS[index].dimension}`}
            cx={point.x}
            cy={point.y}
            r="2.5"
            fill={TARGET_STROKE}
          />
        ))}

        {userPoints.map((point, index) => (
          <circle
            key={`user-point-${DIMENSIONS[index].dimension}`}
            cx={point.x}
            cy={point.y}
            r="3"
            fill={USER_STROKE}
            stroke="rgba(255,255,255,0.88)"
            strokeWidth="1.5"
          />
        ))}

        {labelPositions.map((item) => (
          <text
            key={`label-${item.dimension}`}
            x={item.x}
            y={item.y}
            textAnchor={item.anchor}
            dominantBaseline="middle"
            className="select-none fill-zinc-100 text-[11px] font-semibold"
          >
            <title>{item.label}</title>
            <tspan x={item.x} dy="0">{item.labelLines[0]}</tspan>
            <tspan x={item.x} dy="13">{item.labelLines[1]}</tspan>
            <tspan x={item.x} dy="14" className="fill-blue-200 text-[10px] font-medium">
              当前 {formatScore(item.userScore)}
            </tspan>
            {hasTargetScores && (
              <tspan x={item.x} dy="12" className="fill-emerald-200 text-[10px] font-medium">
                目标 {formatScore(item.targetScore || 0)}
              </tspan>
            )}
          </text>
        ))}

        <g transform={`translate(${center - 68} ${size - 18})`} aria-hidden="true">
          <circle cx="0" cy="0" r="4" fill={USER_STROKE} />
          <text x="9" y="0" dominantBaseline="middle" className="fill-zinc-200 text-[10px] font-medium">
            当前位置
          </text>
          {hasTargetScores && (
            <>
              <circle cx="78" cy="0" r="4" fill={TARGET_STROKE} />
              <text x="87" y="0" dominantBaseline="middle" className="fill-zinc-200 text-[10px] font-medium">
                目标岗位
              </text>
            </>
          )}
        </g>
      </svg>
    </figure>
  );
};

export default CareerRadarChart;
