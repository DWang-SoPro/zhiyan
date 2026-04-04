import React from 'react';
import { SkillAnalysis, Skill } from '../../types/resume';
import { CheckCircle2, AlertTriangle, XCircle, Sparkles } from 'lucide-react';

interface SkillGapMatrixProps {
  skills: SkillAnalysis;
  className?: string;
}

export const SkillGapMatrix: React.FC<SkillGapMatrixProps> = ({ skills, className = '' }) => {
  const { matched = [], weak = [], missing = [] } = skills || {};
  
  const totalSkills = matched.length + weak.length + missing.length;
  if (totalSkills === 0) {
    return null;
  }

  return (
    <div className={`bg-white dark:bg-[#18181b] rounded-2xl border border-zinc-200 dark:border-white/10 overflow-hidden ${className}`}>
      {/* Header */}
      <div className="p-5 border-b border-zinc-100 dark:border-white/5 flex items-center justify-between bg-zinc-50/50 dark:bg-white/[0.02]">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-500" />
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">技能差距分析</h3>
        </div>
        <div className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          <span className="text-emerald-500">{matched.length}</span> / {totalSkills} 匹配
        </div>
      </div>

      <div className="p-5 space-y-8">
        {/* Matched Skills */}
        {matched.length > 0 && (
          <section className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <header className="flex items-center gap-2 mb-4">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                已匹配技能 <span className="text-zinc-400 font-normal">({matched.length})</span>
              </h4>
            </header>
            <div className="flex flex-wrap gap-2">
              {matched.map((skill, idx) => (
                <div 
                  key={`matched-${idx}`}
                  className="inline-flex items-center px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/50 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20 text-sm font-medium shadow-sm transition-all hover:shadow-md"
                >
                  {skill.name}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Weak Skills */}
        {weak.length > 0 && (
          <section className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-100">
            <header className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                表述不足需要强化 <span className="text-zinc-400 font-normal">({weak.length})</span>
              </h4>
            </header>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {weak.map((skill, idx) => (
                <div 
                  key={`weak-${idx}`}
                  className="flex flex-col p-3 rounded-xl bg-amber-50 dark:bg-amber-500/5 border border-amber-200/50 dark:border-amber-500/20 transition-all hover:bg-amber-100/50 dark:hover:bg-amber-500/10"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-flex px-2.5 py-1 rounded-md bg-amber-100/80 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400 text-xs font-semibold">
                      {skill.name}
                    </span>
                  </div>
                  {skill.suggestion && (
                    <p className="text-xs text-amber-700/80 dark:text-amber-400/80 leading-relaxed pl-1">
                      {skill.suggestion}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Missing Skills */}
        {missing.length > 0 && (
          <section className="animate-in fade-in slide-in-from-bottom-2 duration-500 delay-200">
            <header className="flex items-center gap-2 mb-4">
              <XCircle className="w-4 h-4 text-rose-500" />
              <h4 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                缺失核心技能 <span className="text-zinc-400 font-normal">({missing.length})</span>
              </h4>
            </header>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {missing.map((skill, idx) => (
                <div 
                  key={`missing-${idx}`}
                  className="flex flex-col p-3 rounded-xl bg-rose-50 dark:bg-rose-500/5 border border-rose-200/50 dark:border-rose-500/20 transition-all hover:bg-rose-100/50 dark:hover:bg-rose-500/10"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="inline-flex px-2.5 py-1 rounded-md bg-rose-100/80 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400 text-xs font-semibold">
                      {skill.name}
                    </span>
                  </div>
                  {skill.suggestion && (
                    <p className="text-xs text-rose-700/80 dark:text-rose-400/80 leading-relaxed pl-1">
                      {skill.suggestion}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
