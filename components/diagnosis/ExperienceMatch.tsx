import React from 'react';
import { ExperienceMatchItem } from '../../types/resume';
import { ProgressBar } from '../shared/ProgressBar';

interface ExperienceMatchProps {
  matches: ExperienceMatchItem[];
}

export const ExperienceMatch: React.FC<ExperienceMatchProps> = ({ matches }) => {
  // 默认按 matchScore 降序排列
  const sortedMatches = [...matches].sort((a, b) => b.matchScore - a.matchScore);

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'green';
    if (score >= 40) return 'yellow';
    return 'red';
  };

  if (!matches || matches.length === 0) {
    return null;
  }

  return (
    <div className="w-full flex flex-col gap-4">
      {sortedMatches.map((match, index) => {
        const isZero = match.matchScore === 0;
        
        return (
          <div
            key={index}
            className={`p-5 rounded-2xl border transition-all ${
              isZero
                ? 'border-rose-500/30 dark:border-rose-500/30 bg-rose-50/50 dark:bg-rose-500/5'
                : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm'
            }`}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-5">
              {/* 左侧：岗位要求 */}
              <div className="flex flex-col gap-2">
                <div className="text-xs font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
                  岗位要求
                </div>
                <div
                  className={`text-sm leading-relaxed ${
                    isZero
                      ? 'text-rose-700 dark:text-rose-400 font-medium'
                      : 'text-zinc-800 dark:text-zinc-200'
                  }`}
                >
                  {match.requirement}
                </div>
              </div>

              {/* 右侧：用户经历 */}
              <div className="flex flex-col gap-2">
                <div className="text-xs font-semibold tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
                  相关经历
                </div>
                {match.experiences && match.experiences.length > 0 ? (
                  <ul className="flex flex-col gap-2">
                    {match.experiences.map((exp: string, expIdx: number) => (
                      <li 
                        key={expIdx} 
                        className="text-sm text-zinc-700 dark:text-zinc-300 relative pl-4 before:content-[''] before:absolute before:left-0 before:top-2 before:w-1.5 before:h-1.5 before:bg-zinc-300 dark:before:bg-zinc-600 before:rounded-full"
                      >
                        {exp}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="text-sm text-zinc-400 dark:text-zinc-500 italic flex items-center h-full">
                    未找到相关经历
                  </div>
                )}
              </div>
            </div>

            {/* 下方：进度条与建议 */}
            <div className={`mt-5 pt-5 border-t ${isZero ? 'border-rose-200/50 dark:border-rose-900/50' : 'border-zinc-100 dark:border-zinc-800/80'} flex flex-col gap-4`}>
              <ProgressBar
                value={match.matchScore}
                color={getScoreColor(match.matchScore)}
                label="匹配度"
                size="md"
              />
              
              {match.suggestion && (
                <div className={`text-sm p-3.5 rounded-xl ${
                  isZero 
                    ? 'bg-rose-100/50 dark:bg-rose-900/20 text-rose-800 dark:text-rose-300' 
                    : 'bg-zinc-50 dark:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400'
                }`}>
                  <span className="font-semibold mr-2">改进建议:</span>
                  {match.suggestion}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
