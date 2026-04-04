import React, { useState } from 'react';
import { RadarDimension } from '../../types/resume';

interface MatchRadarChartProps {
  data: RadarDimension[];
  size?: number;
  className?: string;
}

export const MatchRadarChart: React.FC<MatchRadarChartProps> = ({
  data,
  size = 300,
  className = ''
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (!data || data.length < 3) return null;

  const center = size / 2;
  const labelOffset = 35; // space for labels
  const radius = (size - labelOffset * 2) / 2;
  
  // Calculate points for a given dataset and value key
  const getPoints = (key: 'required' | 'actual', scale = 1.0) => {
    return data.map((item, i) => {
      const angle = (Math.PI * 2 * i) / data.length - Math.PI / 2;
      const value = (item[key] || 0) / 100;
      const r = radius * value * scale;
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
  };

  const reqPoints = getPoints('required');
  const actualPoints = getPoints('actual');

  // Background Grids (5 levels)
  const grids = [1, 0.8, 0.6, 0.4, 0.2].map((scale, i) => {
    const points = data.map((_, idx) => {
      const angle = (Math.PI * 2 * idx) / data.length - Math.PI / 2;
      const r = radius * scale;
      const x = center + r * Math.cos(angle);
      const y = center + r * Math.sin(angle);
      return `${x},${y}`;
    }).join(' ');
    
    return (
      <polygon 
        key={`grid-${i}`} 
        points={points} 
        fill="none" 
        stroke="currentColor" 
        strokeOpacity="0.1" 
        strokeWidth="1" 
        className="text-zinc-400 dark:text-zinc-600" 
      />
    );
  });

  // Axis Lines
  const axes = data.map((_, i) => {
    const angle = (Math.PI * 2 * i) / data.length - Math.PI / 2;
    const x = center + radius * Math.cos(angle);
    const y = center + radius * Math.sin(angle);
    return (
      <line 
        key={`axis-${i}`} 
        x1={center} y1={center} 
        x2={x} y2={y} 
        stroke="currentColor" 
        strokeOpacity="0.1" 
        className="text-zinc-400 dark:text-zinc-600" 
      />
    );
  });

  // Labels and interactive areas
  const labelData = data.map((item, i) => {
    const angle = (Math.PI * 2 * i) / data.length - Math.PI / 2;
    // Push labels a bit further out
    const r = radius + 20;
    const x = center + r * Math.cos(angle);
    const y = center + r * Math.sin(angle);
    
    // Calculate actual point coordinates for tooltips/dots
    const actualR = radius * (item.actual / 100);
    const actualX = center + actualR * Math.cos(angle);
    const actualY = center + actualR * Math.sin(angle);

    return { 
      x, y, 
      label: item.name, 
      actualX, actualY, 
      item,
      angle 
    };
  });

  return (
    <div className={`relative flex items-center justify-center animate-in fade-in duration-500 ${className}`} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="overflow-visible">
        {/* Background Grids & Axes */}
        {grids}
        {axes}

        {/* Labels */}
        {labelData.map((pos, i) => {
          // Adjust text anchor based on angle to prevent overlapping with chart
          let anchor: "middle" | "start" | "end" = "middle";
          // If not near the top or bottom, anchor left or right
          if (Math.abs(Math.cos(pos.angle)) > 0.1) {
            anchor = Math.cos(pos.angle) > 0 ? "start" : "end";
          }
          
          return (
            <text 
              key={`label-${i}`} 
              x={pos.x} 
              y={pos.y} 
              textAnchor={anchor} 
              dominantBaseline="middle" 
              className={`text-xs font-medium transition-colors cursor-pointer select-none ${
                hoveredIndex === i 
                  ? 'fill-zinc-900 dark:fill-zinc-100 font-bold' 
                  : 'fill-zinc-500 dark:fill-zinc-400'
              }`}
              onMouseEnter={() => setHoveredIndex(i)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {pos.label}
            </text>
          );
        })}

        {/* Required (Outer dashed, red/transparent gap) */}
        <polygon 
          points={reqPoints} 
          fill="rgba(239, 68, 68, 0.15)" 
          stroke="#ef4444" 
          strokeWidth="1.5" 
          strokeDasharray="4 4" 
          className="transition-all duration-300" 
        />

        {/* Actual (Inner solid + fill, green) */}
        {/* We use a higher opacity so it mostly covers the red where they overlap */}
        <polygon 
          points={actualPoints} 
          fill="rgba(16, 185, 129, 0.75)" 
          stroke="#10b981" 
          strokeWidth="2"
          className="transition-all duration-300"
        />
        
        {/* Points for Actual */}
        {labelData.map((pos, i) => (
          <circle 
            key={`point-${i}`} 
            cx={pos.actualX} 
            cy={pos.actualY} 
            r={hoveredIndex === i ? "4" : "3"} 
            fill="#10b981" 
            className="transition-all duration-200 cursor-pointer stroke-white dark:stroke-zinc-900 stroke-2"
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
          />
        ))}
        
        {/* Invisible hit areas for easier hovering on points */}
        {labelData.map((pos, i) => (
          <circle 
            key={`hit-${i}`} 
            cx={pos.actualX} 
            cy={pos.actualY} 
            r="15" 
            fill="transparent" 
            className="cursor-pointer"
            onMouseEnter={() => setHoveredIndex(i)}
            onMouseLeave={() => setHoveredIndex(null)}
          />
        ))}
      </svg>

      {/* Tooltip */}
      {hoveredIndex !== null && (
        <div 
          className="absolute z-10 p-2.5 min-w-[120px] text-xs rounded-lg shadow-xl bg-white/95 dark:bg-zinc-800/95 backdrop-blur-sm border border-zinc-200 dark:border-zinc-700 pointer-events-none animate-in fade-in zoom-in-95 duration-200"
          style={{
            left: `${size / 2}px`,
            top: `${size / 2}px`,
            transform: 'translate(-50%, -50%)' // Center the tooltip for better UX instead of following points which might overflow
          }}
        >
          <div className="font-bold mb-2 pb-2 text-zinc-900 dark:text-white border-b border-zinc-100 dark:border-zinc-700">
            {data[hoveredIndex].name}
          </div>
          <div className="flex flex-col gap-1.5 whitespace-nowrap">
            <div className="flex justify-between items-center gap-4">
              <span className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                <span className="w-2 h-2 rounded-full bg-red-500/50 border border-red-500 border-dashed"></span>
                岗位要求
              </span>
              <span className="font-mono text-zinc-700 dark:text-zinc-300">{data[hoveredIndex].required}</span>
            </div>
            <div className="flex justify-between items-center gap-4">
              <span className="flex items-center gap-1.5 text-zinc-500 dark:text-zinc-400">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                实际匹配
              </span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400 font-bold">{data[hoveredIndex].actual}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
