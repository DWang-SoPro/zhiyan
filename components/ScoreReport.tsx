import React from 'react';
import { ResumeScore } from '../types/resume';
import { ScoreCard } from './shared/ScoreCard';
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

  const getScoreIcon = (score: number) => {
    if (score >= 80) return <CheckCircle className="w-5 h-5 text-green-500" />;
    return <AlertCircle className="w-5 h-5 text-yellow-500" />;
  };

  return (
    <div className={`bg-white dark:bg-[#18181b] rounded-2xl border border-zinc-200 dark:border-white/10 p-6 ${className}`}>
      {/* Header */}
      <div className="text-center mb-8">
        <h3 className="text-lg font-semibold mb-4">简历评分报告</h3>
        
        {/* Overall Score */}
        <div className="flex items-center justify-center gap-4">
          <ScoreCard
            score={scores.overall}
            label="综合评分"
            color={getScoreColor(scores.overall)}
            size="lg"
          />
        </div>
        
        <ProgressBar
          value={scores.overall}
          color={getScoreColor(scores.overall)}
          size="lg"
          className="mt-4"
        />
      </div>

      {/* Dimension Scores */}
      <div className="space-y-4 mb-8">
        <h4 className="text-sm font-medium text-muted-foreground">各维度得分</h4>
        {dimensions.map((dim) => (
          <div key={dim.key} className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium">{dim.label}</span>
                <span className="text-sm text-muted-foreground">{dim.weight}%</span>
              </div>
              <ProgressBar
                value={scores[dim.key]}
                color={dim.color as any}
                size="sm"
              />
            </div>
            <div className="flex items-center gap-2 min-w-[80px]">
              {getScoreIcon(scores[dim.key])}
              <span className="font-semibold">{scores[dim.key]}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Suggestions Summary */}
      <div className="border-t border-zinc-200 dark:border-white/10 pt-6 mb-6">
        <h4 className="text-sm font-medium text-muted-foreground mb-4">优化建议</h4>
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center p-3 bg-red-500/10 rounded-lg">
            <div className="text-2xl font-bold text-red-500">{suggestions.high}</div>
            <div className="text-xs text-red-500/80">🔴 高优先级</div>
          </div>
          <div className="text-center p-3 bg-yellow-500/10 rounded-lg">
            <div className="text-2xl font-bold text-yellow-500">{suggestions.medium}</div>
            <div className="text-xs text-yellow-500/80">🟡 中优先级</div>
          </div>
          <div className="text-center p-3 bg-green-500/10 rounded-lg">
            <div className="text-2xl font-bold text-green-500">{suggestions.low}</div>
            <div className="text-xs text-green-500/80">🟢 低优先级</div>
          </div>
        </div>
      </div>

      {/* CTA Button */}
      {onStartOptimization && (
        <button
          onClick={onStartOptimization}
          className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white font-medium py-3 rounded-lg transition-colors"
        >
          开始逐条优化
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
