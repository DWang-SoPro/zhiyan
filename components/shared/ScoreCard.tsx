import React from 'react';

interface ScoreCardProps {
  score: number; // 0-100
  label: string;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple';
  icon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const colorMap = {
  blue: 'text-blue-500 dark:text-blue-400 bg-blue-50/50 dark:bg-blue-500/10 border-blue-200 dark:border-blue-500/20',
  green: 'text-emerald-500 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/20',
  yellow: 'text-amber-500 dark:text-amber-400 bg-amber-50/50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20',
  red: 'text-rose-500 dark:text-rose-400 bg-rose-50/50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/20',
  purple: 'text-purple-500 dark:text-purple-400 bg-purple-50/50 dark:bg-purple-500/10 border-purple-200 dark:border-purple-500/20',
};

const sizeMap = {
  sm: {
    container: 'p-3',
    score: 'text-2xl',
    label: 'text-xs',
    icon: 'w-6 h-6',
  },
  md: {
    container: 'p-4',
    score: 'text-4xl',
    label: 'text-sm',
    icon: 'w-8 h-8',
  },
  lg: {
    container: 'p-6',
    score: 'text-5xl',
    label: 'text-base',
    icon: 'w-10 h-10',
  },
};

export const ScoreCard: React.FC<ScoreCardProps> = ({
  score,
  label,
  color,
  icon,
  size = 'md',
  className = '',
}) => {
  const safeScore = Math.min(100, Math.max(0, score));
  
  // Determine color based on score if not explicitly provided
  const actualColor = color || (
    safeScore >= 80 ? 'green' :
    safeScore >= 60 ? 'yellow' :
    safeScore >= 40 ? 'blue' : 'red'
  );

  const styles = sizeMap[size];

  return (
    <div className={`flex flex-col items-center justify-center border rounded-2xl transition-all ${colorMap[actualColor]} ${styles.container} ${className}`}>
      {icon && (
        <div className={`flex items-center justify-center mb-2 opacity-80 ${styles.icon}`}>
          {icon}
        </div>
      )}
      <div className="relative">
        <span className={`font-bold tracking-tight font-mono ${styles.score}`}>
          {safeScore}
        </span>
        <span className="absolute top-1 -right-4 text-xs font-bold opacity-50">%</span>
      </div>
      <div className={`font-medium mt-1 opacity-90 ${styles.label}`}>
        {label}
      </div>
    </div>
  );
};
