import React, { useState } from 'react';
import { ChatPanel } from '../components/ChatPanel';
import { TemplateSelector } from '../components/TemplateSelector';
import { TEMPLATE_REGISTRY } from '../components/templates';
import { ResumeData } from '../types/resume';
import { AgentId } from '../types';
import { ZoomIn, ZoomOut, RotateCcw, Download } from 'lucide-react';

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

const ResumePreview: React.FC<{ templateId: string; data: ResumeData }> = ({ templateId, data }) => {
  const [scale, setScale] = useState(0.85);
  const TemplateComponent = TEMPLATE_REGISTRY[templateId]?.component || TEMPLATE_REGISTRY['classic'].component;

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.1, 2.0));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.1, 0.4));
  const handleResetZoom = () => setScale(0.85);

  return (
    <div className="h-full bg-slate-100/50 dark:bg-[#1e1e20] flex flex-col border-l border-zinc-200 dark:border-white/5 relative overflow-hidden">
       {/* Header Toolbar */}
       <div className="h-12 bg-white dark:bg-[#27272a] border-b border-zinc-200 dark:border-black/50 flex items-center justify-between px-4 shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-3">
             <span className="text-xs font-mono font-medium text-zinc-600 dark:text-neutral-400">preview.pdf</span>
          </div>
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-1 mr-2 bg-slate-50 dark:bg-black/30 rounded-lg p-0.5 border border-slate-200 dark:border-white/5">
                <button onClick={handleZoomOut} className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors">
                    <ZoomOut size={14} />
                </button>
                <span className="text-[10px] w-8 text-center text-zinc-500 dark:text-neutral-500 font-mono">{Math.round(scale * 100)}%</span>
                <button onClick={handleZoomIn} className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors">
                    <ZoomIn size={14} />
                </button>
                <button onClick={handleResetZoom} className="p-1.5 text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-white/10 rounded transition-colors border-l border-slate-200 dark:border-white/5 ml-1">
                    <RotateCcw size={14} />
                </button>
             </div>
             <button className="text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white flex items-center gap-2 text-xs transition-colors hover:bg-slate-200 dark:hover:bg-white/5 px-3 py-1.5 rounded-lg border border-transparent hover:border-slate-200 dark:hover:border-white/5">
                <Download size={14} />
                <span className="hidden sm:inline">Export PDF</span>
             </button>
          </div>
       </div>
       
       <div className="flex-1 overflow-auto flex justify-center py-8 bg-slate-200/50 dark:bg-[#323639]">
          <div style={{ width: `${210 * scale}mm`, minHeight: `${297 * scale}mm` }}>
             <div className="bg-white text-black shadow-xl dark:shadow-2xl origin-top-left" style={{ transform: `scale(${scale})`, width: '210mm', minHeight: '297mm' }}>
                <TemplateComponent data={data} scale={1} />
             </div>
          </div>
       </div>
    </div>
  );
};

const ResumeGeneratePage: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState('classic');
  const [messages, setMessages] = useState<any[]>([]);

  const handleSendMessage = (text: string) => {
    setMessages(prev => [...prev, { id: Date.now().toString(), role: 'user', content: text, timestamp: Date.now() }]);
  };

  return (
    <ChatPanel
      messages={messages}
      activeAgentId={AgentId.RESUME_GENERATOR}
      onSendMessage={handleSendMessage}
      onSwitchAgent={() => {}}
      rightContent={
        <ResumePreview 
          templateId={selectedTemplate}
          data={MOCK_RESUME_DATA}
        />
      }
      leftTopContent={
        <TemplateSelector
          selected={selectedTemplate}
          onSelect={setSelectedTemplate}
          className="mb-4"
        />
      }
    />
  );
};

export default ResumeGeneratePage;
