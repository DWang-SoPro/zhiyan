import React from 'react';
import { ResumeData } from '../../types/resume';

export interface TemplateProps {
  data: ResumeData;
  scale?: number;
  highlightSection?: string | null;
  primaryColor?: string;
  language?: 'zh-CN' | 'en-US';
}

export const A4Container: React.FC<{
  children: React.ReactNode;
  scale?: number;
  className?: string;
}> = ({ children, scale = 1, className }) => (
  <div
    className={`bg-white text-black shadow-lg origin-top ${className}`}
    style={{
      width: '210mm',
      minHeight: '297mm',
      maxHeight: '297mm',
      overflow: 'hidden',
      transform: `scale(${scale})`,
      padding: '20mm',
    }}
  >
    {children}
  </div>
);
