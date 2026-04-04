
import React from 'react';
import { RadarDimensions } from '../types';

interface JobRadarProps {
  requirements: RadarDimensions;
  userMatch: RadarDimensions;
  weights: RadarDimensions;
}

const LABELS = [
  { key: 'experience', label: '经验' },
  { key: 'ability', label: '能力' },
  { key: 'education', label: '学历' },
  { key: 'personality', label: '性格' },
  { key: 'interest', label: '兴趣' }
];

export const JobRadar: React.FC<JobRadarProps> = ({ requirements, userMatch, weights }) => {
  const size = 160;
  const center = size / 2;
  const radius = (size - 40) / 2;

  // Helper: Calculate polygon points
  const getPoints = (data: RadarDimensions, scale = 1.0) => {
    return LABELS.map((item, i) => {
      const angle = (Math.PI * 2 * i) / LABELS.length - Math.PI / 2;
      const value = (data[item.key as keyof RadarDimensions] || 0) / 100;
      const r = radius * value * scale;
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
  };

  // Helper: Calculate label positions
  const labelPositions = LABELS.map((item, i) => {
    const angle = (Math.PI * 2 * i) / LABELS.length - Math.PI / 2;
    const r = radius + 15;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    return { x, y, label: item.label };
  });

  const reqPoints = getPoints(requirements);
  const userPoints = getPoints(userMatch);
  
  // Background Grids (5 levels)
  const grids = [1, 0.8, 0.6, 0.4, 0.2].map((scale, i) => {
      const points = LABELS.map((_, idx) => {
          const angle = (Math.PI * 2 * idx) / LABELS.length - Math.PI / 2;
          const r = radius * scale;
          const x = center + r * Math.cos(angle);
          const y = center + r * Math.sin(angle);
          return `${x},${y}`;
      }).join(' ');
      return <polygon key={i} points={points} fill="none" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1" className="text-zinc-400 dark:text-zinc-600" />;
  });

  // Axis Lines
  const axes = LABELS.map((_, i) => {
      const angle = (Math.PI * 2 * i) / LABELS.length - Math.PI / 2;
      const x = center + radius * Math.cos(angle);
      const y = center + radius * Math.sin(angle);
      return <line key={i} x1={center} y1={center} x2={x} y2={y} stroke="currentColor" strokeOpacity="0.1" className="text-zinc-400 dark:text-zinc-600" />;
  });

  return (
    <div className="flex gap-6 items-center w-full animate-in fade-in duration-500">
      {/* 1. Radar Chart */}
      <div className="relative shrink-0 w-[160px] h-[160px]">
        <svg width={size} height={size} className="overflow-visible">
          {/* Background Grid */}
          {grids}
          {axes}

          {/* Labels */}
          {labelPositions.map((pos, i) => (
             <text 
                key={i} x={pos.x} y={pos.y} 
                textAnchor="middle" dominantBaseline="middle" 
                className="fill-zinc-500 dark:fill-zinc-400 text-[10px] font-mono font-medium"
             >
                 {pos.label}
             </text>
          ))}

          {/* Job Requirement (Gray Outline) */}
          <polygon points={reqPoints} fill="none" stroke="#71717a" strokeWidth="1.5" strokeDasharray="4 2" className="opacity-60" />

          {/* User Match (Filled) */}
          <polygon points={userPoints} fill="rgba(16, 185, 129, 0.2)" stroke="#10b981" strokeWidth="2" />
          
          {/* Points */}
          {LABELS.map((item, i) => {
             const angle = (Math.PI * 2 * i) / LABELS.length - Math.PI / 2;
             const val = (userMatch[item.key as keyof RadarDimensions] || 0) / 100;
             const r = radius * val;
             const x = center + r * Math.cos(angle);
             const y = center + r * Math.sin(angle);
             return <circle key={i} cx={x} cy={y} r="2" fill="#10b981" />
          })}

        </svg>
      </div>

      {/* 2. Weight Analysis (Bars) */}
      <div className="flex-1 space-y-2 min-w-0">
          <div className="flex justify-between items-end mb-3 pb-2 border-b border-zinc-200 dark:border-white/5">
              <span className="text-xs font-bold text-zinc-900 dark:text-white">能力模型权重分析</span>
              <div className="flex gap-3 text-[10px]">
                  <span className="flex items-center gap-1 text-zinc-600 dark:text-zinc-400"><div className="w-2 h-2 bg-emerald-500/20 border border-emerald-500 rounded-full"></div> 我</span>
                  <span className="flex items-center gap-1 text-zinc-600 dark:text-zinc-400"><div className="w-2 h-2 border border-zinc-400 dark:border-zinc-500 border-dashed rounded-full"></div> 岗位</span>
              </div>
          </div>
          
          {LABELS.map((item) => {
              const weight = weights[item.key as keyof RadarDimensions] || 0;
              const weightPercent = Math.round(weight * 100);
              const userScore = userMatch[item.key as keyof RadarDimensions];
              const reqScore = requirements[item.key as keyof RadarDimensions];
              
              // Color logic: High weight & High score = Good; High weight & Low score = Warning
              const isCritical = weight > 0.25;
              const isGood = userScore >= reqScore;
              
              return (
                  <div key={item.key} className="flex flex-col gap-0.5">
                      <div className="flex justify-between items-center text-[10px]">
                          <span className={`font-mono ${isCritical ? 'text-zinc-900 dark:text-zinc-200 font-bold' : 'text-zinc-500 dark:text-zinc-400'}`}>
                              {item.label} 
                              {isCritical && <span className="ml-1 text-[9px] text-amber-600 dark:text-amber-500">⚠ 核心</span>}
                          </span>
                          <span className="font-mono text-zinc-500 dark:text-zinc-400">{weightPercent}% 权重</span>
                      </div>
                      <div className="h-1.5 w-full bg-zinc-200 dark:bg-white/5 rounded-full overflow-hidden flex relative">
                          {/* Weight Background (Opacity) - Fixed for Light Mode visibility */}
                          <div 
                              className="absolute left-0 top-0 bottom-0 bg-black/5 dark:bg-white/10" 
                              style={{ width: `${weightPercent}%` }}
                          />
                          {/* Score Bar */}
                          <div 
                              className={`h-full rounded-full transition-all duration-1000 ${isGood ? 'bg-emerald-500' : 'bg-amber-500'}`} 
                              style={{ width: `${userScore}%` }} 
                          />
                          {/* Requirement Marker */}
                          <div 
                              className="absolute top-0 bottom-0 w-[2px] bg-zinc-400 dark:bg-zinc-500 z-10" 
                              style={{ left: `${reqScore}%` }} 
                          />
                      </div>
                  </div>
              );
          })}
      </div>
    </div>
  );
};
