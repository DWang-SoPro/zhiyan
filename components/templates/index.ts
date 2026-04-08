import { ComponentType } from 'react';
import { TemplateProps } from './TemplateBase';
import ClassicTemplate from './ClassicTemplate';
import ModernTemplate from './ModernTemplate';
import TwoColumnTemplate from './TwoColumnTemplate';
import AcademicTemplate from './AcademicTemplate';

export type TemplateId = 'classic' | 'modern' | 'twocolumn' | 'academic';

export interface TemplateRegistryEntry {
  id: TemplateId;
  name: string;
  description: string;
  component: ComponentType<TemplateProps>;
  thumbnail?: string;
  recommendedFor?: string[];
}

export const TEMPLATE_REGISTRY: Record<TemplateId, TemplateRegistryEntry> = {
  classic: {
    id: 'classic',
    name: '经典专业',
    description: '传统单栏布局，适合 conservative 行业',
    component: ClassicTemplate,
  },
  modern: {
    id: 'modern',
    name: '现代简约',
    description: '清新现代风格，适合 tech 和 startup',
    component: ModernTemplate,
  },
  twocolumn: {
    id: 'twocolumn',
    name: '双栏创意',
    description: '左侧技能右侧经历，适合创意岗位',
    component: TwoColumnTemplate,
  },
  academic: {
    id: 'academic',
    name: '学术研究',
    description: '学术 CV 格式，适合科研教育岗位',
    component: AcademicTemplate,
  },
};

export { ClassicTemplate, ModernTemplate, TwoColumnTemplate, AcademicTemplate };
export type { TemplateProps };