import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { ChatPanel } from '../components/ChatPanel';
import { TemplateSelector } from '../components/TemplateSelector';
import { TEMPLATE_REGISTRY } from '../components/templates';
import { ResumeData } from '../types/resume';
import { ChatMessage } from '../types';
import { AgentId } from '../types';
import { ZoomIn, ZoomOut, RotateCcw, Download, FileText } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useResumeData } from '../hooks/useResumeData';
import { VersionHistory } from '../components/VersionHistory';
import { ResumeWizard, CompactProgress, CompletionBadge } from '../components/ResumeWizard';
import { createConversationEngine, ConversationEngine, ConversationMessage } from '../services/conversationEngine';
import { trackFeatureUse } from '../services/analyticsService';
import { exportResume } from '../services/exportService';
import { detectIndustry, getIndustryName, IndustryConfig } from '../config/industries';

// 简历预览组件
const ResumePreview: React.FC<{ 
  templateId: string; 
  data: ResumeData;
  highlightKey?: string;
  onExport?: (format: 'pdf' | 'docx') => void;
}> = ({ templateId, data, highlightKey, onExport }) => {
  const [scale, setScale] = useState(0.85);
  const TemplateComponent = TEMPLATE_REGISTRY[templateId as keyof typeof TEMPLATE_REGISTRY]?.component || TEMPLATE_REGISTRY['classic'].component;

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.1, 2.0));
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.1, 0.4));
  const handleResetZoom = () => setScale(0.85);

  return (
    <div className="h-full bg-slate-100/50 dark:bg-[#1e1e20] flex flex-col border-l border-zinc-200 dark:border-white/5 relative overflow-hidden">
       {/* Header Toolbar */}
       <div className="h-12 bg-white dark:bg-[#27272a] border-b border-zinc-200 dark:border-black/50 flex items-center justify-between px-4 shrink-0 shadow-sm z-10">
          <div className="flex items-center gap-3">
             <span className="text-xs font-mono font-medium text-zinc-600 dark:text-neutral-400">preview.pdf</span>
             {highlightKey && (
               <span 
                 key={highlightKey}
                 className="text-[10px] px-2 py-0.5 bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400 rounded-full animate-pulse"
               >
                 updated
               </span>
             )}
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
             <button 
               onClick={() => onExport?.('pdf')}
               className="text-zinc-500 hover:text-black dark:text-neutral-400 dark:hover:text-white flex items-center gap-2 text-xs transition-colors hover:bg-slate-200 dark:hover:bg-white/5 px-3 py-1.5 rounded-lg border border-transparent hover:border-slate-200 dark:hover:border-white/5"
             >
                <Download size={14} />
                <span className="hidden sm:inline">Export PDF</span>
             </button>
          </div>
       </div>
       
       <div className="flex-1 overflow-auto flex justify-center py-8 bg-slate-200/50 dark:bg-[#323639]">
          <div style={{ width: `${210 * scale}mm`, minHeight: `${297 * scale}mm` }}>
             <div className="bg-white text-black shadow-xl dark:shadow-2xl origin-top-left transition-all duration-300" style={{ transform: `scale(${scale})`, width: '210mm', minHeight: '297mm' }}>
                <TemplateComponent data={data} scale={1} language={data.meta.language} />
             </div>
          </div>
       </div>
    </div>
  );
};

const ResumeGeneratePage: React.FC = () => {
  const { language } = useLanguage();
  const { 
    data: resumeData, 
    setData, 
    updatePersonalInfo, 
    updateSection, 
    updateSummary,
    addSection,
    removeSection,
    resetData,
    updateLanguage,
    isDirty,
  } = useResumeData();
  
  const [selectedTemplate, setSelectedTemplate] = useState(resumeData.meta.templateId || 'classic');
  const [detectedIndustry, setDetectedIndustry] = useState<IndustryConfig | undefined>(undefined);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [highlightKey, setHighlightKey] = useState<string | undefined>(undefined);
  const [engine, setEngine] = useState<ConversationEngine | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [wizardSuggestions, setWizardSuggestions] = useState<string[]>([]);
  const [isEngineInitialized, setIsEngineInitialized] = useState(false);

  // 初始化对话引擎
  useEffect(() => {
    trackFeatureUse('generate');
    const newEngine = createConversationEngine(resumeData);
    setEngine(newEngine);
    
    // 延迟初始化对话，确保UI已渲染
    const timer = setTimeout(() => {
      const initMessages = newEngine.initialize();
      setMessages(initMessages);
      setIsEngineInitialized(true);
    }, 100);
    
    // 订阅引擎状态变化
    const unsubscribe = newEngine.subscribe((state) => {
      setWizardSuggestions(state.suggestions);
    });
    
    return () => {
      clearTimeout(timer);
      unsubscribe();
    };
  }, []); // 只在组件挂载时初始化一次

  // 监听语言变化，同步更新简历数据中的语言设置
  useEffect(() => {
    if (resumeData.meta.language !== language) {
      updateLanguage(language);
    }
  }, [language, resumeData.meta.language, updateLanguage]);

  // 行业自动检测：当目标职位变化时触发
  useEffect(() => {
    const targetPosition = resumeData.meta.targetPosition;
    if (targetPosition && targetPosition !== '') {
      const detected = detectIndustry(targetPosition);
      if (detected) {
        setDetectedIndustry(detected);
        // 只有当行业发生变化时才更新
        if (detected.id !== resumeData.meta.targetIndustry) {
          setData({
            ...resumeData,
            meta: { ...resumeData.meta, targetIndustry: detected.id }
          });
        }
      }
    }
  }, [resumeData, resumeData.meta.targetPosition, resumeData.meta.targetIndustry, setData]);

  // 监听简历数据变化，触发预览高亮动效
  useEffect(() => {
    if (isDirty) {
      setHighlightKey(Date.now().toString());
      // 清除高亮状态
      const timer = setTimeout(() => setHighlightKey(undefined), 1000);
      return () => clearTimeout(timer);
    }
  }, [resumeData, isDirty]);

  // 使用 useMemo 优化预览性能
  const previewData = useMemo(() => resumeData, [resumeData]);

  // 处理发送消息 - 集成对话引擎
  const handleSendMessage = useCallback((text: string) => {
    if (!engine) return;
    
    // 立即显示用户消息
    const userMessage: ConversationMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      type: 'user_input',
      timestamp: Date.now(),
    };
    setMessages(prev => [...prev, userMessage]);
    
    // 显示思考状态
    setIsTyping(true);
    
    // 使用 setTimeout 模拟 AI 处理延迟，提升用户体验
    setTimeout(() => {
      const responseMessages = engine.processInput(text);
      setMessages(prev => [...prev, ...responseMessages]);
      setIsTyping(false);
    }, 300 + Math.random() * 400);
  }, [engine]);

  // 处理恢复版本
  const handleRestoreVersion = useCallback((data: ResumeData) => {
    setData(data);
    setSelectedTemplate(data.meta.templateId || 'classic');
  }, [setData]);

  // 处理模板切换
  const handleTemplateChange = useCallback((templateId: string) => {
    setSelectedTemplate(templateId);
    // 同步更新 resumeData 中的模板设置
    setData({
      ...resumeData,
      meta: { ...resumeData.meta, templateId }
    });
  }, [resumeData, setData]);

  // 处理导出
  const handleExport = useCallback(async (format: 'pdf' | 'docx') => {
    if (!resumeData) return;
    
    try {
      await exportResume(format, resumeData, selectedTemplate);
    } catch (error) {
      console.error('Export failed:', error);
      alert(`导出 ${format.toUpperCase()} 失败，请重试`);
    }
  }, [resumeData, selectedTemplate]);

  // 将消息转换为 ChatPanel 需要的格式
  const chatMessages: ChatMessage[] = useMemo(() => {
    return messages.map(msg => ({
      id: msg.id,
      role: msg.role === 'user' ? 'user' : 'assistant',
      content: msg.content,
      timestamp: msg.timestamp,
      suggestions: msg.type === 'question' ? wizardSuggestions : undefined,
    }));
  }, [messages, wizardSuggestions]);

  // 简历操作 API - 为对话引擎预留
  const resumeOperations = useMemo(() => ({
    updatePersonalInfo,
    updateSection,
    updateSummary,
    addSection,
    removeSection,
    resetData,
    getCurrentData: () => resumeData,
  }), [updatePersonalInfo, updateSection, updateSummary, addSection, removeSection, resetData, resumeData]);

  return (
    <>
      <ChatPanel
        messages={chatMessages}
        activeAgentId={AgentId.RESUME_GENERATOR}
        onSendMessage={handleSendMessage}
        onSwitchAgent={() => {}}
        isTyping={isTyping}
        suggestions={wizardSuggestions}
        placeholder="输入消息，或选择上方快捷选项..."
        mode="copilot"
        onModeChange={(mode) => console.log('Mode changed:', mode)}
        rightContent={
          <div className="h-full flex flex-col">
            {/* ResumeWizard 悬浮面板 */}
            {engine && isEngineInitialized && (
              <div className="shrink-0 z-10">
                <ResumeWizard
                  engine={engine}
                  onMessage={(msgs) => {
                    setMessages(prev => [...prev, ...msgs]);
                  }}
                  onResumeUpdate={(data) => {
                    setData(data);
                  }}
                  className="m-4"
                />
              </div>
            )}
            <div className="flex-1 min-h-0">
              <ResumePreview 
                templateId={selectedTemplate}
                data={previewData}
                highlightKey={highlightKey}
                onExport={handleExport}
              />
            </div>
          </div>
        }
        leftTopContent={
          <div className="space-y-4">
            {/* 简历向导进度 */}
            {engine && (
              <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-white/10 p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-semibold">简历向导</span>
                  <CompletionBadge engine={engine} />
                </div>
                <CompactProgress engine={engine} />
              </div>
            )}
            <TemplateSelector
              selected={selectedTemplate}
              onSelect={handleTemplateChange}
              industryId={detectedIndustry?.id}
            />
            <VersionHistory
              currentData={resumeData}
              onRestore={handleRestoreVersion}
              isDirty={isDirty}
            />
          </div>
        }
      />
    </>
  );
};

export default ResumeGeneratePage;
