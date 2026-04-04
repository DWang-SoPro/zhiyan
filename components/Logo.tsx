
import React from 'react';

export const Logo = ({ className = "w-8 h-8", inverted = false }: { className?: string, inverted?: boolean }) => {
  return (
    <svg 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg" 
      className={className}
    >
      {/* 
         设计理念：抽象的“锤子与镰刀”
         1. 镰刀 (Sickle): 演化为一个圆滑的弧线或半圆，代表收割、成果与包容。
         2. 锤子 (Hammer): 演化为有力的垂直/对角线条，代表建设、工具与力量。
         风格：极简几何，黑白配色。
         Updated: Uses 'currentColor' for stroke to adapt to text color context.
      */}
      
      {/* 镰刀部分：左侧的半圆弧，象征 C (Career) */}
      <path 
        d="M 70 20 A 35 35 0 1 0 70 80" 
        stroke="currentColor" 
        strokeWidth="12" 
        strokeLinecap="round"
      />
      
      {/* 锤子部分：穿过弧线的有力直线，象征 T (Tool/Tech) */}
      <path 
        d="M 40 40 L 85 85" 
        stroke="currentColor" 
        strokeWidth="12" 
        strokeLinecap="round"
      />
      
      {/* 锤头 */}
      <path 
        d="M 75 75 L 90 60" 
        stroke="currentColor" 
        strokeWidth="12" 
        strokeLinecap="round"
      />
    </svg>
  );
};
