import React from 'react';
import { ResumeScore } from '../types/resume';
import { ProgressBar } from './shared/ProgressBar';
import { AlertCircle, CheckCircle, ChevronRight } from 'lucide-react';

interface ScoreReportProps {
  scores: ResumeScore;
  suggestions?: {
    high: number;
    medium: number;
    low: number;
  };
  onStartOptimization?: () => void;
  className?: string;
}

export const ScoreReport: React.FC<ScoreReportProps> = ({
  scores,
  suggestions = { high: 0, medium: 0, low: 0 },
  onStartOptimization,
  className,
}) => {
  const dimensions = [
    { key: 'ats', label: 'ATS 兼容性', color: 'blue', weight: 25 },
    { key: 'content', label: '内容影响力', color: 'green', weight: 25 },
    { key: 'jobMatch', label: '岗位匹配度', color: 'purple', weight: 20 },
    { key: 'structure', label: '结构与排版', color: 'yellow', weight: 15 },
    { key: 'language', label: '语言质量', color: 'red', weight: 15 },
  ] as const;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'green';
    if (score >= 60) return 'yellow';
    return 'red';
  };

  const scoreColor = getScoreColor(scores.overall);

  const scoreCardStyles = {
    green: 'bg-emerald-50/50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-400',
    yellow: 'bg-amber-50/50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20 text-amber-600 dark:text-amber-400',
    red: 'bg-rose-50/50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400',
  };

  const getScoreIcon = (score: number) => {
    if (score >= 80) return <CheckCircle className="w-5 h-5 text-green-500" />;
    return <AlertCircle className="w-5 h-5 text-yellow-500" />;
  };

  return (
    <div className={`bg-white dark:bg-[#18181b] border-zinc-200 dark:border-white/10 p-4 md:p-5 ${className}`}>
      {/* Header */}
      <div className="mb-4 md:mb-5">
        <h3 className="text-base font-semibold mb-3">简历评分报告</h3>

        {/* Overall Score + CTA */}
        <div className="flex items-stretch gap-3">
          <div className={`flex-1 flex items-center justify-between px-5 py-3 rounded-xl border ${scoreCardStyles[scoreColor]}`}>
            <span className="text-sm font-medium opacity-90">综合评分</span>
            <div className="flex items-baseline">
              <span className="text-3xl font-bold font-mono tracking-tight">{scores.overall}</span>
              <span className="text-sm font-bold opacity-60 ml-0.5">%</span>
            </div>
          </div>

          {onStartOptimization && (
            <button
              onClick={onStartOptimization}
              className="shrink-0 flex items-center justify-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 px-4 rounded-xl transition-colors text-sm whitespace-nowrap"
            >
              开始逐条优化
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Dimension Scores */}
      <div className="space-y-2 md:space-y-3 mb-4 md:mb-5">
        <h4 className="text-xs font-medium text-muted-foreground">各维度得分</h4>
        {dimensions.map((dim) => (
          <div key={dim.key} className="flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-0.5">
                <span className="text-xs font-medium truncate">{dim.label}</span>
                <span className="text-xs text-muted-foreground ml-2">{dim.weight}%</span>
              </div>
              <ProgressBar
                value={scores[dim.key]}
                color={dim.color as any}
                size="sm"
              />
            </div>
            <div className="flex items-center gap-1.5 min-w-[60px] justify-end">
              {getScoreIcon(scores[dim.key])}
              <span className="text-sm font-semibold">{scores[dim.key]}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Suggestions Summary */}
      <div className="border-t border-zinc-200 dark:border-white/10 pt-4">
        <h4 className="text-xs font-medium text-muted-foreground mb-2">优化建议</h4>
        <div className="grid grid-cols-3 gap-2 md:gap-3">
          <div className="text-center py-2 px-1 bg-red-500/10 rounded-lg">
            <div className="text-lg font-bold text-red-500">{suggestions.high}</div>
            <div className="text-[10px] text-red-500/80">🔴 高优先级</div>
          </div>
          <div className="text-center py-2 px-1 bg-yellow-500/10 rounded-lg">
            <div className="text-lg font-bold text-yellow-500">{suggestions.medium}</div>
            <div className="text-[10px] text-yellow-500/80">🟡 中优先级</div>
          </div>
          <div className="text-center py-2 px-1 bg-green-500/10 rounded-lg">
            <div className="text-lg font-bold text-green-500">{suggestions.low}</div>
            <div className="text-[10px] text-green-500/80">🟢 低优先级</div>
          </div>
        </div>
      </div>
    </div>
  );
};
