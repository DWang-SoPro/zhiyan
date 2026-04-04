import React from 'react';
import { Check } from 'lucide-react';
import { TEMPLATE_REGISTRY, TemplateRegistryEntry } from './templates';
import { ResumeData } from '../types/resume';

const MOCK_RESUME_DATA: ResumeData = {
  meta: {
    templateId: 'classic',
    language: 'zh-CN',
    version: 1,
  },
  personalInfo: {
    name: '张三',
    email: 'zhangsan@example.com',
    phone: '13800138000',
    location: '北京市',
  },
  summary: '资深前端开发工程师，拥有5年大型互联网项目经验。精通React、Vue等主流前端框架。',
  sections: [
    {
      id: 'exp1',
      type: 'experience',
      title: '工作经历',
      items: [
        {
          id: 'job1',
          title: '前端开发专家',
          subtitle: '某知名互联网公司',
          dateRange: '2020.07 - 至今',
          bullets: [
            { id: 'b1', raw: '负责核心业务线前端架构设计与开发，带领5人团队完成多个重大项目交付。' },
            { id: 'b2', raw: '主导前端性能优化，将首屏加载时间从3秒缩短至1秒，提升用户体验。' },
          ]
        }
      ]
    },
    {
      id: 'edu1',
      type: 'education',
      title: '教育经历',
      items: [
        {
          id: 'sch1',
          title: '计算机科学与技术',
          subtitle: '北京大学 | 本科',
          dateRange: '2016.09 - 2020.06',
          bullets: []
        }
      ]
    }
  ]
};

interface TemplateSelectorProps {
  selected: string;
  onSelect: (templateId: string) => void;
  className?: string;
}

export const TemplateSelector: React.FC<TemplateSelectorProps> = ({
  selected,
  onSelect,
  className = '',
}) => {
  const templates = Object.values(TEMPLATE_REGISTRY);
  
  return (
    <div className={className}>
      <h3 className="text-lg font-semibold mb-4 text-zinc-900 dark:text-zinc-100">选择模板</h3>
      <div className="grid grid-cols-2 gap-4">
        {templates.map((template) => (
          <TemplateCard
            key={template.id}
            template={template}
            isSelected={selected === template.id}
            onClick={() => onSelect(template.id)}
          />
        ))}
      </div>
    </div>
  );
};

// TemplateCard sub-component
const TemplateCard: React.FC<{
  template: TemplateRegistryEntry;
  isSelected: boolean;
  onClick: () => void;
}> = ({ template, isSelected, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`
        relative rounded-xl border-2 p-4 transition-all text-left flex flex-col
        ${isSelected 
          ? 'border-blue-500 bg-blue-500/10' 
          : 'border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-zinc-700'
        }
      `}
    >
      {/* Checkmark for selected state */}
      {isSelected && (
        <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center z-10">
          <Check className="w-4 h-4 text-white" />
        </div>
      )}
      
      {/* Template thumbnail - use actual component with scale */}
      <div className="h-40 bg-white dark:bg-zinc-900 rounded-lg overflow-hidden mb-3 relative w-full border border-zinc-100 dark:border-zinc-800 pointer-events-none">
        <div 
          className="absolute origin-top-left"
          style={{ 
            transform: 'scale(0.25)', 
            width: '210mm',
            height: '297mm'
          }}
        >
          <template.component 
            data={MOCK_RESUME_DATA} 
            scale={1}
          />
        </div>
      </div>
      
      <h4 className="font-medium text-sm text-zinc-900 dark:text-zinc-100">{template.name}</h4>
      <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">{template.description}</p>
    </button>
  );
};
