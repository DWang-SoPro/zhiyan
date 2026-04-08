import React, { useState, useEffect, useCallback } from 'react';
import { FileText, Wand2, ChevronRight, CheckCircle, Loader2, Sparkles, Download, RotateCcw, FileUp } from 'lucide-react';
import { 
  getConsecutiveAccepts, 
  resetConsecutiveAccepts, 
  incrementConsecutiveAccepts, 
  setResumeMode,
  getResumeMode 
} from '../services/llmService';
import { 
  ResumeMode, 
  OptimizationSuggestion, 
  ModificationLogEntry, 
  ResumeData,
  ResumeScore 
} from '../types/resume';
import { ModificationLog } from '../components/ModificationLog';
import { OptimizationSuggestionCard } from '../components/OptimizationSuggestionCard';
import { ScoreReport } from '../components/ScoreReport';
import { ResumePreview } from '../components/ResumePreview';
import { ModeToggle } from '../components/ModeToggle';
import { FileUpload } from '../components/shared/FileUpload';
import { exportResume } from '../services/exportService';
import { useLanguage } from '../hooks/useLanguage';
import { VersionHistory } from '../components/VersionHistory';
import { saveVersion } from '../services/versionService';

// Mock sample suggestions for development
const MOCK_SUGGESTIONS: OptimizationSuggestion[] = [
  {
    id: '1',
    priority: 'high',
    section: '工作经历',
    itemIndex: 0,
    original: '负责公司网站的前端开发工作',
    suggested: '主导公司核心产品前端架构重构，将页面加载速度提升40%，日活用户增长25%',
    reason: '使用数据量化成果，更能体现工作价值和影响力。避免笼统的描述，添加具体指标让经历更有说服力。',
  },
  {
    id: '2',
    priority: 'high',
    section: '项目经验',
    itemIndex: 1,
    original: '参与了一个电商平台的开发',
    suggested: '独立负责电商平台支付模块开发，支持日均10万笔交易，系统可用性达99.9%',
    reason: '使用 STAR 法则（情境-任务-行动-结果）描述项目经历，突出个人贡献和项目成果。',
  },
  {
    id: '3',
    priority: 'medium',
    section: '技能专长',
    itemIndex: 0,
    original: '熟悉 React、Vue、TypeScript',
    suggested: 'React (3年经验) · Vue.js (2年经验) · TypeScript (高级) · Node.js · GraphQL',
    reason: '添加熟练程度和工作年限，便于HR快速评估技能匹配度。使用分隔符提升可读性。',
  },
  {
    id: '4',
    priority: 'medium',
    section: '自我评价',
    itemIndex: 0,
    original: '我是一个有责任心的人，工作认真，善于学习新技术',
    suggested: '5年前端开发经验，具备完整的产品开发周期参与经验。擅长性能优化和架构设计，追求代码质量与用户体验的完美平衡。',
    reason: '避免空洞形容词，用具体经验和能力展现个人特质。与目标岗位需求紧密结合。',
  },
  {
    id: '5',
    priority: 'low',
    section: '教育背景',
    itemIndex: 0,
    original: '2018-2022 某某大学 计算机科学与技术专业',
    suggested: '某某大学 | 计算机科学与技术 | 本科 | GPA: 3.6/4.0 | 2018-2022',
    reason: '统一格式，添加GPA信息。如果GPA较高可以展示，否则可以省略或突出相关课程成绩。',
  },
];

// Mock initial resume data
const MOCK_RESUME_DATA: ResumeData = {
  meta: {
    templateId: 'classic',
    language: 'zh-CN',
    version: 1,
    targetPosition: '高级前端工程师',
    targetIndustry: '互联网',
  },
  personalInfo: {
    name: '张三',
    email: 'zhangsan@example.com',
    phone: '138-0000-0000',
    location: '北京',
    linkedin: 'linkedin.com/in/zhangsan',
    portfolio: 'zhangsan.dev',
  },
  summary: '5年前端开发经验，具备完整的产品开发周期参与经验。擅长性能优化和架构设计，追求代码质量与用户体验的完美平衡。',
  sections: [
    {
      id: 'experience',
      type: 'experience',
      title: '工作经历',
      items: [
        {
          id: 'exp1',
          title: '高级前端工程师',
          subtitle: '某某科技有限公司',
          dateRange: '2022.03 - 至今',
          location: '北京',
          bullets: [
            {
              id: 'b1',
              raw: '主导公司核心产品前端架构重构，将页面加载速度提升40%，日活用户增长25%',
            },
            {
              id: 'b2',
              raw: '负责技术团队代码审查和技术分享，提升团队整体代码质量',
            },
          ],
        },
        {
          id: 'exp2',
          title: '前端开发工程师',
          subtitle: '某某互联网公司',
          dateRange: '2020.07 - 2022.02',
          location: '上海',
          bullets: [
            {
              id: 'b3',
              raw: '参与公司电商平台开发，负责商品详情页和购物车模块',
            },
          ],
        },
      ],
    },
    {
      id: 'projects',
      type: 'projects',
      title: '项目经验',
      items: [
        {
          id: 'proj1',
          title: '电商平台支付系统',
          subtitle: '全栈开发',
          dateRange: '2021.06 - 2021.12',
          bullets: [
            {
              id: 'b4',
              raw: '独立负责电商平台支付模块开发，支持日均10万笔交易，系统可用性达99.9%',
            },
          ],
        },
      ],
    },
    {
      id: 'skills',
      type: 'skills',
      title: '技能专长',
      items: [
        {
          id: 'skill1',
          title: 'React (3年经验) · Vue.js (2年经验) · TypeScript (高级) · Node.js · GraphQL',
          bullets: [],
        },
      ],
    },
    {
      id: 'education',
      type: 'education',
      title: '教育背景',
      items: [
        {
          id: 'edu1',
          title: '某某大学',
          subtitle: '计算机科学与技术 | 本科 | GPA: 3.6/4.0',
          dateRange: '2016 - 2020',
          bullets: [],
        },
      ],
    },
  ],
};

// Mock initial scores
const MOCK_SCORES: ResumeScore = {
  ats: 72,
  content: 68,
  jobMatch: 75,
  structure: 85,
  language: 80,
  overall: 74,
};

// Progress step type
type ProgressStep = 'upload' | 'score' | 'optimizing' | 'summary';

const ResumeOptimizePage: React.FC = () => {
  const { language } = useLanguage();

  // Mode state
  const [mode, setMode] = useState<ResumeMode>(() => getResumeMode());
  
  // Progress step
  const [currentStep, setCurrentStep] = useState<ProgressStep>('upload');
  
  // File upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // Resume data state
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [scores, setScores] = useState<ResumeScore | null>(null);

  // Track dirty state for version history
  const [isDirty, setIsDirty] = useState(false);

  // Sync language with resumeData
  useEffect(() => {
    if (resumeData && resumeData.meta.language !== language) {
      setResumeData(prev => prev ? {
        ...prev,
        meta: {
          ...prev.meta,
          language
        }
      } : null);
    }
  }, [language, resumeData?.meta.language]);
  
  // Optimization state
  const [suggestions, setSuggestions] = useState<OptimizationSuggestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [modificationLog, setModificationLog] = useState<ModificationLogEntry[]>([]);
  const [highlightSection, setHighlightSection] = useState<string | null>(null);
  
  // Statistics
  const [stats, setStats] = useState({
    accepted: 0,
    edited: 0,
    skipped: 0,
  });
  
  // Smart recommendation toast
  const [showSmartRecommend, setShowSmartRecommend] = useState(false);
  
  // Export state
  const [isExporting, setIsExporting] = useState(false);

  // Check consecutive accepts
  useEffect(() => {
    if (currentStep === 'optimizing') {
      const consecutive = getConsecutiveAccepts();
      if (consecutive >= 3 && mode === 'copilot' && !showSmartRecommend) {
        setShowSmartRecommend(true);
      }
    }
  }, [currentIndex, mode, showSmartRecommend, currentStep]);

  // Handle file upload
  const handleFileUpload = async (file: File) => {
    setUploadedFile(file);
    setIsAnalyzing(true);
    
    try {
      // Upload & Parse File
      const formData = new FormData();
      formData.append('file', file);
      
      const uploadRes = await fetch('/api/resume/upload', {
        method: 'POST',
        body: formData
      });
      const uploadData = await uploadRes.json();
      
      if (!uploadRes.ok) {
        throw new Error(uploadData.error || '解析简历失败，请重试');
      }
      
      // TODO: In production, use real parsed data
      // For now, use mock data
      setTimeout(() => {
        setResumeData(MOCK_RESUME_DATA);
        setScores(MOCK_SCORES);
        setSuggestions(MOCK_SUGGESTIONS);
        setIsAnalyzing(false);
        setCurrentStep('score');
      }, 1500);
      
    } catch (error) {
      console.error('Upload error:', error);
      // Fallback to mock data for demo
      setTimeout(() => {
        setResumeData(MOCK_RESUME_DATA);
        setScores(MOCK_SCORES);
        setSuggestions(MOCK_SUGGESTIONS);
        setIsAnalyzing(false);
        setCurrentStep('score');
      }, 1500);
    }
  };

  // Start optimization
  const handleStartOptimization = () => {
    setCurrentStep('optimizing');
    setCurrentIndex(0);
    setStats({ accepted: 0, edited: 0, skipped: 0 });
    setModificationLog([]);
    setIsDirty(true);
  };

  // Update resume data
  const updateResumeData = useCallback((section: string, itemIndex: number, value: string) => {
    setResumeData(prev => {
      if (!prev) return prev;
      
      const newData = { ...prev };
      const sectionObj = newData.sections.find(s => s.title === section);
      
      if (sectionObj && sectionObj.items[itemIndex]) {
        const item = sectionObj.items[itemIndex];
        
        // Update based on section type
        if (section === '技能专长') {
          item.title = value;
        } else if (section === '自我评价') {
          newData.summary = value;
        } else if (item.bullets.length > 0) {
          item.bullets[0].raw = value;
        } else {
          item.title = value;
        }
      }
      
      return newData;
    });
    
    // Highlight section
    setHighlightSection(section);
    setTimeout(() => setHighlightSection(null), 2000);
  }, []);

  // Handle accept suggestion
  const handleAccept = useCallback((suggestion: OptimizationSuggestion) => {
    // Add to log
    const entry: ModificationLogEntry = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      section: suggestion.section,
      description: `${suggestion.section} 第${suggestion.itemIndex + 1}条 → 已采纳`,
      original: suggestion.original,
      modified: suggestion.suggested,
      undone: false,
    };
    
    setModificationLog(prev => [entry, ...prev]);
    
    // Update resume
    updateResumeData(suggestion.section, suggestion.itemIndex, suggestion.suggested);
    
    // Update stats
    setStats(prev => ({ ...prev, accepted: prev.accepted + 1 }));
    
    // Increment consecutive accepts
    incrementConsecutiveAccepts();
    
    // Move to next
    if (currentIndex < suggestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentStep('summary');
      // Auto-save version when optimization is complete
      if (resumeData) {
        saveVersion(resumeData, '优化完成自动保存');
      }
    }
  }, [currentIndex, suggestions.length, updateResumeData, resumeData]);

  // Handle edit suggestion
  const handleEdit = useCallback((suggestion: OptimizationSuggestion, customValue: string) => {
    // Add to log
    const entry: ModificationLogEntry = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      section: suggestion.section,
      description: `${suggestion.section} 第${suggestion.itemIndex + 1}条 → 手动修改`,
      original: suggestion.original,
      modified: customValue,
      undone: false,
    };
    
    setModificationLog(prev => [entry, ...prev]);
    
    // Update resume
    updateResumeData(suggestion.section, suggestion.itemIndex, customValue);
    
    // Update stats
    setStats(prev => ({ ...prev, edited: prev.edited + 1 }));
    
    // Reset consecutive accepts
    resetConsecutiveAccepts();
    
    // Move to next
    if (currentIndex < suggestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentStep('summary');
      // Auto-save version when optimization is complete
      if (resumeData) {
        saveVersion(resumeData, '优化完成自动保存');
      }
    }
  }, [currentIndex, suggestions.length, updateResumeData, resumeData]);

  // Handle skip suggestion
  const handleSkip = useCallback((suggestion: OptimizationSuggestion) => {
    // Update stats only
    setStats(prev => ({ ...prev, skipped: prev.skipped + 1 }));
    
    // Reset consecutive accepts
    resetConsecutiveAccepts();
    
    // Move to next
    if (currentIndex < suggestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentStep('summary');
      // Auto-save version when optimization is complete
      if (resumeData) {
        saveVersion(resumeData, '优化完成自动保存');
      }
    }
  }, [currentIndex, suggestions.length, resumeData]);

  // Handle undo
  const handleUndo = useCallback((id: string) => {
    const entry = modificationLog.find(e => e.id === id);
    if (entry && !entry.undone && entry.original) {
      // Revert to original
      updateResumeData(entry.section, 0, entry.original);
      
      // Mark as undone
      setModificationLog(prev =>
        prev.map(e => e.id === id ? { ...e, undone: true } : e)
      );
      
      // Adjust stats
      if (entry.description.includes('已采纳')) {
        setStats(prev => ({ ...prev, accepted: Math.max(0, prev.accepted - 1) }));
      } else if (entry.description.includes('手动修改')) {
        setStats(prev => ({ ...prev, edited: Math.max(0, prev.edited - 1) }));
      }
    }
  }, [modificationLog, updateResumeData]);

  // Handle mode change
  const handleModeChange = (newMode: ResumeMode) => {
    setMode(newMode);
    setResumeMode(newMode);
    
    if (newMode === 'autopilot' && currentStep === 'optimizing') {
      // Auto-execute remaining suggestions
      executeAutopilot();
    }
  };

  // Auto-execute suggestions in autopilot mode
  const executeAutopilot = async () => {
    const remainingSuggestions = suggestions.slice(currentIndex);
    
    for (let i = 0; i < remainingSuggestions.length; i++) {
      const suggestion = remainingSuggestions[i];
      
      // Add log entry
      const entry: ModificationLogEntry = {
        id: (Date.now() + i).toString(),
        timestamp: Date.now(),
        section: suggestion.section,
        description: `${suggestion.section} 第${suggestion.itemIndex + 1}条 → 自动优化`,
        original: suggestion.original,
        modified: suggestion.suggested,
        undone: false,
      };
      
      setModificationLog(prev => [entry, ...prev]);
      
      // Update resume data
      updateResumeData(suggestion.section, suggestion.itemIndex, suggestion.suggested);
      
      // Highlight section
      setHighlightSection(suggestion.section);
      
      // Update current index
      setCurrentIndex(currentIndex + i + 1);
      
      // Update stats
      setStats(prev => ({ ...prev, accepted: prev.accepted + 1 }));
      
      // Wait before next (visual pacing)
      await new Promise(resolve => setTimeout(resolve, 800));
      
      // Clear highlight
      setHighlightSection(null);
    }
    
    // Move to summary
    setCurrentStep('summary');
    // Auto-save version when autopilot is complete
    if (resumeData) {
      saveVersion(resumeData, '自动优化完成保存');
    }
  };

  // Accept smart recommendation
  const acceptSmartSwitch = () => {
    handleModeChange('autopilot');
    setShowSmartRecommend(false);
  };

  // Dismiss recommendation
  const dismissSmartSwitch = () => {
    setShowSmartRecommend(false);
    resetConsecutiveAccepts();
  };

  // Handle export
  const handleExport = async (format: 'pdf' | 'docx') => {
    if (!resumeData) return;
    
    setIsExporting(true);
    try {
      await exportResume(format, resumeData, resumeData.meta.templateId);
    } catch (error) {
      console.error('Export failed:', error);
      alert(`导出 ${format.toUpperCase()} 失败，请重试`);
    } finally {
      setIsExporting(false);
    }
  };

  // Handle restore from version history
  const handleRestoreVersion = useCallback((data: ResumeData) => {
    setResumeData(data);
    setIsDirty(true);
  }, []);

  // Reset and start over
  const handleReset = () => {
    setCurrentStep('upload');
    setUploadedFile(null);
    setResumeData(null);
    setScores(null);
    setSuggestions([]);
    setCurrentIndex(0);
    setModificationLog([]);
    setStats({ accepted: 0, edited: 0, skipped: 0 });
    setHighlightSection(null);
    setIsDirty(false);
    resetConsecutiveAccepts();
  };

  // Get suggestion counts by priority
  const getSuggestionCounts = () => {
    return {
      high: suggestions.filter(s => s.priority === 'high').length,
      medium: suggestions.filter(s => s.priority === 'medium').length,
      low: suggestions.filter(s => s.priority === 'low').length,
    };
  };

  // Render upload step
  const renderUploadStep = () => (
    <div className="flex flex-col items-center justify-center h-full p-6">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center shadow-lg">
            <Wand2 className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-foreground dark:text-white">
            AI 简历优化
          </h2>
          <p className="text-muted-foreground dark:text-neutral-400">
            上传简历，AI 将为你生成专业优化建议
          </p>
        </div>

        {/* Upload Area */}
        <FileUpload
          accept=".pdf,.docx"
          maxSize={10 * 1024 * 1024}
          onUpload={handleFileUpload}
          onError={(error) => console.error(error)}
        />

        {/* Loading State */}
        {isAnalyzing && (
          <div className="flex flex-col items-center gap-3 py-8">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
            <p className="text-sm text-zinc-500 dark:text-zinc-400">AI 正在分析简历...</p>
          </div>
        )}
      </div>
    </div>
  );

  // Render score step
  const renderScoreStep = () => {
    if (!scores) return null;
    
    return (
      <div className="flex flex-col h-full p-6 overflow-y-auto">
        <div className="max-w-4xl mx-auto w-full">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Score Report */}
            <ScoreReport
              scores={scores}
              suggestions={getSuggestionCounts()}
              onStartOptimization={handleStartOptimization}
            />
            
            {/* Preview */}
            <div className="bg-white dark:bg-[#18181b] rounded-2xl border border-zinc-200 dark:border-white/10 overflow-hidden h-[600px]">
              {resumeData && (
                <ResumePreview
                  data={resumeData}
                  templateId={resumeData.meta.templateId}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render optimizing step
  const renderOptimizingStep = () => {
    const currentSuggestion = suggestions[currentIndex];
    
    if (!currentSuggestion || !resumeData) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-center space-y-4">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
            <h3 className="text-xl font-semibold">所有建议已处理完毕</h3>
            <button
              onClick={() => setCurrentStep('summary')}
              className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium"
            >
              查看汇总
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="h-full flex">
        {/* Left: Optimization Panel */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <div className="px-6 py-4 border-b border-zinc-200 dark:border-white/10 flex items-center justify-between bg-white dark:bg-[#18181b]">
            <div className="flex items-center gap-4">
              <h3 className="font-semibold text-zinc-900 dark:text-white">逐条优化</h3>
              <span className="text-sm text-zinc-500 dark:text-zinc-400">
                进度: {currentIndex + 1} / {suggestions.length}
              </span>
            </div>
            <ModeToggle
              mode={mode}
              onChange={handleModeChange}
            />
          </div>

          {/* Progress Bar */}
          <div className="h-1 bg-zinc-200 dark:bg-white/10">
            <div
              className="h-full bg-blue-500 transition-all duration-300"
              style={{ width: `${((currentIndex) / suggestions.length) * 100}%` }}
            />
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-2xl mx-auto">
              {mode === 'copilot' ? (
                <OptimizationSuggestionCard
                  suggestion={currentSuggestion}
                  currentIndex={currentIndex}
                  totalCount={suggestions.length}
                  onAccept={handleAccept}
                  onEdit={handleEdit}
                  onSkip={handleSkip}
                  className="mb-6"
                />
              ) : (
                <div className="bg-purple-50 dark:bg-purple-500/10 border border-purple-200 dark:border-purple-500/20 rounded-2xl p-8 text-center">
                  <Loader2 className="w-12 h-12 animate-spin text-purple-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-purple-700 dark:text-purple-400 mb-2">
                    自驾模式运行中
                  </h3>
                  <p className="text-sm text-purple-600 dark:text-purple-400">
                    AI 正在自动应用优化建议，请稍候...
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Preview */}
        <div className="w-[500px] border-l border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090b]">
          <ResumePreview
            data={resumeData}
            templateId={resumeData.meta.templateId}
            highlightSection={highlightSection}
          />
        </div>
      </div>
    );
  };

  // Render summary step
  const renderSummaryStep = () => {
    if (!resumeData) return null;
    
    const total = stats.accepted + stats.edited + stats.skipped;
    const optimizedCount = stats.accepted + stats.edited;
    const optimizeRate = total > 0 ? Math.round((optimizedCount / total) * 100) : 0;
    
    return (
      <div className="h-full flex">
        {/* Left: Summary Panel */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
          <div className="p-8 max-w-3xl mx-auto w-full">
            {/* Header */}
            <div className="text-center mb-8">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg mb-4">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">
                优化完成！
              </h2>
              <p className="text-zinc-500 dark:text-zinc-400">
                你的简历已完成 {optimizedCount} 项优化，优化率 {optimizeRate}%
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-green-50 dark:bg-green-500/10 border border-green-200 dark:border-green-500/20 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
                  {stats.accepted}
                </div>
                <div className="text-sm text-green-600/80 dark:text-green-400/80">采纳建议</div>
              </div>
              <div className="bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/20 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                  {stats.edited}
                </div>
                <div className="text-sm text-blue-600/80 dark:text-blue-400/80">手动修改</div>
              </div>
              <div className="bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold text-zinc-600 dark:text-zinc-400 mb-1">
                  {stats.skipped}
                </div>
                <div className="text-sm text-zinc-500 dark:text-zinc-500">跳过</div>
              </div>
            </div>

            {/* Modification Log */}
            <div className="bg-white dark:bg-[#18181b] rounded-2xl border border-zinc-200 dark:border-white/10 p-6 mb-8">
              <h3 className="font-semibold text-zinc-900 dark:text-white mb-4">修改记录</h3>
              {modificationLog.length > 0 ? (
                <ModificationLog
                  entries={modificationLog}
                  onUndo={handleUndo}
                />
              ) : (
                <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-4">
                  暂无修改记录
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => handleExport('pdf')}
                disabled={isExporting}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-medium rounded-xl transition-all"
              >
                {isExporting ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Download className="w-5 h-5" />
                )}
                导出 PDF
              </button>
              <button
                onClick={() => handleExport('docx')}
                disabled={isExporting}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white font-medium rounded-xl transition-all"
              >
                <FileText className="w-5 h-5" />
                导出 DOCX
              </button>
              <button
                onClick={handleReset}
                className="flex items-center justify-center gap-2 px-4 py-3 bg-zinc-200 hover:bg-zinc-300 dark:bg-white/10 dark:hover:bg-white/20 text-zinc-700 dark:text-zinc-300 rounded-xl transition-all"
                title="重新开始"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>

            {/* Version History */}
            <div className="mt-8">
              <VersionHistory
                currentData={resumeData}
                onRestore={handleRestoreVersion}
                isDirty={isDirty}
              />
            </div>
          </div>
        </div>

        {/* Right: Preview */}
        <div className="w-[500px] border-l border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090b]">
          <ResumePreview
            data={resumeData}
            templateId={resumeData.meta.templateId}
          />
        </div>
      </div>
    );
  };

  return (
    <div className="h-full bg-zinc-50 dark:bg-[#09090b]">
      {/* Main Content */}
      {currentStep === 'upload' && renderUploadStep()}
      {currentStep === 'score' && renderScoreStep()}
      {currentStep === 'optimizing' && renderOptimizingStep()}
      {currentStep === 'summary' && renderSummaryStep()}

      {/* Smart mode recommendation toast */}
      {showSmartRecommend && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 bg-blue-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-4 z-50">
          <Sparkles className="w-5 h-5" />
          <span>你已连续接受 3 条建议，要切换到自驾模式自动完成剩余优化吗？</span>
          <div className="flex gap-2">
            <button
              onClick={acceptSmartSwitch}
              className="px-3 py-1 bg-white text-blue-500 rounded text-sm font-medium hover:bg-zinc-100 transition-colors"
            >
              接受
            </button>
            <button
              onClick={dismissSmartSwitch}
              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-sm transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeOptimizePage;
