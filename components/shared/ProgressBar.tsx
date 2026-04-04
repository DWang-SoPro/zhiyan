import React from 'react';

interface ProgressBarProps {
  value: number; // 0-100
  label?: string;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  className?: string;
}

const colorMap = {
  blue: 'bg-blue-500 dark:bg-blue-400',
  green: 'bg-emerald-500 dark:bg-emerald-400',
  yellow: 'bg-amber-500 dark:bg-amber-400',
  red: 'bg-rose-500 dark:bg-rose-400',
  purple: 'bg-purple-500 dark:bg-purple-400',
};

const sizeMap = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  label,
  color = 'blue',
  size = 'md',
  animated = false,
  className = '',
}) => {
  const safeValue = Math.min(100, Math.max(0, value));

  return (
    <div className={`w-full flex flex-col gap-2 ${className}`}>
      {label && (
        <div className="flex justify-between items-center text-sm font-medium">
          <span className="text-zinc-800 dark:text-zinc-200">{label}</span>
          <span className="text-zinc-500 dark:text-zinc-400 font-mono text-xs">{safeValue}%</span>
        </div>
      )}
      
      <div className={`w-full bg-zinc-100 dark:bg-surface border border-zinc-200/50 dark:border-white/5 rounded-full overflow-hidden ${sizeMap[size]}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${colorMap[color]} ${
            animated ? 'animate-[pulse_2s_cubic-bezier(0.4,0,0.6,1)_infinite]' : ''
          }`}
          style={{ width: `${safeValue}%` }}
          role="progressbar"
          aria-valuenow={safeValue}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      
      {!label && (
        <div className="text-right">
           <span className="text-zinc-500 dark:text-zinc-400 font-mono text-xs">{safeValue}%</span>
        </div>
      )}
    </div>
  );
};
