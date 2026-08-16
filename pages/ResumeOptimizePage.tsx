import React, { useState, useEffect, useCallback, useRef } from 'react';
import { FileText, Wand2, CheckCircle, Loader2, Sparkles, Download, RotateCcw } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { 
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
import { DocumentPreview } from '../components/DocumentPreview';
import { OriginalPDFPreview } from '../components/OriginalPDFPreview';
import { OriginalDocxPreview } from '../components/OriginalDocxPreview';
import { FileUpload } from '../components/shared/FileUpload';
import { exportResume, generateModifiedDocx, generateModifiedPdf, downloadBlob } from '../services/exportService';
import { TEMPLATE_REGISTRY } from '../components/templates';
import { useLanguage } from '../hooks/useLanguage';
import {
  applySuggestionToResume,
  buildOptimizationSuggestionStubs,
  calculateResumeScore,
  convertParsedResumeToResumeData,
  resolveOptimizationSuggestion,
} from '../services/resumeInputService';

// Progress step type
type ProgressStep = 'upload' | 'score' | 'optimizing' | 'summary';

type OptimizeLocationState = {
  resumeData?: ResumeData;
  jdText?: string;
  rawReport?: string;
};

const isPdfFile = (file: File) =>
  file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');

const isDocxFile = (file: File) =>
  file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
  file.name.toLowerCase().endsWith('.docx');

const ResumeOptimizePage: React.FC = () => {
  const { language } = useLanguage();
  const location = useLocation();

  // Mode state
  const [mode, setMode] = useState<ResumeMode>(() => getResumeMode());

  // Progress step
  const [currentStep, setCurrentStep] = useState<ProgressStep>('upload');
  
  // File upload state
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [textPositions, setTextPositions] = useState<any[] | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  // Resume data state
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [scores, setScores] = useState<ResumeScore | null>(null);
  const [jobDescription, setJobDescription] = useState('');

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
  
  // Prevent concurrent autopilot runs
  const isAutopilotRunningRef = useRef(false);
  const initializedFromRouteStateRef = useRef(false);
  const resolvingSuggestionIdsRef = useRef<Set<string>>(new Set());

  // Export state
  const [isExporting, setIsExporting] = useState(false);

  // Modified-document preview state (original file + applied edits)
  const [currentDocumentBlob, setCurrentDocumentBlob] = useState<Blob | null>(null);
  const [isRefreshingDocument, setIsRefreshingDocument] = useState(false);
  const [documentRefreshError, setDocumentRefreshError] = useState<string | null>(null);

  // Refs keep the latest values available to the debounced document refresher
  // without forcing it to re-create on every state change.
  const uploadedFileRef = useRef<File | null>(null);
  const resumeDataRef = useRef<ResumeData | null>(null);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { uploadedFileRef.current = uploadedFile; }, [uploadedFile]);
  useEffect(() => { resumeDataRef.current = resumeData; }, [resumeData]);

  // Regenerate the modified original document (debounced) for real-time preview.
  const refreshModifiedDocument = useCallback(() => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    refreshTimerRef.current = setTimeout(async () => {
      const file = uploadedFileRef.current;
      const data = resumeDataRef.current;
      if (!file || !data) return;

      setIsRefreshingDocument(true);
      setDocumentRefreshError(null);
      try {
        const blob = isPdfFile(file)
          ? await generateModifiedPdf(file, data)
          : await generateModifiedDocx(file, data);
        setCurrentDocumentBlob(blob);
      } catch (err) {
        console.error('Failed to refresh modified document:', err);
        setDocumentRefreshError(err instanceof Error ? err.message : '刷新预览失败');
        setCurrentDocumentBlob(file);
      } finally {
        setIsRefreshingDocument(false);
      }
    }, 250);
  }, []);

  // Clean up the debounce timer on unmount.
  useEffect(() => () => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
  }, []);

  useEffect(() => {
    if (initializedFromRouteStateRef.current) return;
    initializedFromRouteStateRef.current = true;

    const state = location.state as OptimizeLocationState | null;
    if (!state?.resumeData) return;

    const incomingResumeData = {
      ...state.resumeData,
      meta: {
        ...state.resumeData.meta,
        language,
      },
    };
    const incomingJobDescription = state.jdText || '';

    setResumeData(incomingResumeData);
    setScores(calculateResumeScore(incomingResumeData, incomingJobDescription));
    setSuggestions(buildOptimizationSuggestionStubs(incomingResumeData));
    setJobDescription(incomingJobDescription);
    setCurrentStep('score');
  }, [language, location.state]);

  // Handle file upload
  const handleFileUpload = async (file: File) => {
    setUploadedFile(file);
    setIsAnalyzing(true);
    setUploadError(null);
    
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

      // Store text positions for PDF export overlay
      if (uploadData.parsed?.textPositions) {
        setTextPositions(uploadData.parsed.textPositions);
      }

      const parsedResume = convertParsedResumeToResumeData(uploadData.parsed, {
        language,
      });
      const nextSuggestions = buildOptimizationSuggestionStubs(parsedResume);

      setResumeData(parsedResume);
      setScores(calculateResumeScore(parsedResume, jobDescription));
      setSuggestions(nextSuggestions);
      setIsAnalyzing(false);
      setCurrentStep('score');
      setCurrentDocumentBlob(null);
      
    } catch (error) {
      console.error('Upload error:', error);
      setUploadError(error instanceof Error ? error.message : '解析简历失败，请重试');
      setResumeData(null);
      setScores(null);
      setSuggestions([]);
      setIsAnalyzing(false);
    }
  };

  // Start optimization
  const handleStartOptimization = () => {
    // Always start in copilot mode
    setMode('copilot');
    setResumeMode('copilot');
    setCurrentStep('optimizing');
    setCurrentIndex(0);
    setStats({ accepted: 0, edited: 0, skipped: 0 });
    setModificationLog([]);
  };

  useEffect(() => {
    if (currentStep !== 'optimizing' || mode !== 'copilot') return;
    const suggestion = suggestions[currentIndex];
    if (!suggestion || suggestion.rewriteStatus !== 'pending') return;
    if (resolvingSuggestionIdsRef.current.has(suggestion.id)) return;

    resolvingSuggestionIdsRef.current.add(suggestion.id);
    resolveOptimizationSuggestion(suggestion, undefined, resumeData ? {
      targetIndustry: resumeData.meta.targetIndustry,
      targetPosition: resumeData.meta.targetPosition,
      resumeData,
    } : undefined)
      .then((resolved) => {
        setSuggestions(prev => prev.map(item => item.id === resolved.id ? resolved : item));
      })
      .finally(() => {
        resolvingSuggestionIdsRef.current.delete(suggestion.id);
      });
  }, [currentIndex, currentStep, mode, suggestions, resumeData]);

  // Update resume data
  const updateResumeData = useCallback((suggestion: OptimizationSuggestion, value: string) => {
    setResumeData(prev => {
      if (!prev) return prev;
      return applySuggestionToResume(prev, suggestion, value);
    });
    
    // Highlight section
    setHighlightSection(suggestion.sectionId || suggestion.section);
    setTimeout(() => setHighlightSection(null), 2000);
  }, []);

  // Handle accept suggestion
  const handleAccept = useCallback((suggestion: OptimizationSuggestion) => {
    if (suggestion.rewriteStatus !== 'ready' || !suggestion.suggested.trim()) return;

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
    updateResumeData(suggestion, suggestion.suggested);
    refreshModifiedDocument();

    // Update stats
    setStats(prev => ({ ...prev, accepted: prev.accepted + 1 }));
    
    // Increment consecutive accepts
    incrementConsecutiveAccepts();

    // Move to next
    if (currentIndex < suggestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentStep('summary');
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
    updateResumeData(suggestion, customValue);
    refreshModifiedDocument();

    // Update stats
    setStats(prev => ({ ...prev, edited: prev.edited + 1 }));
    
    // Reset consecutive accepts
    resetConsecutiveAccepts();

    // Move to next
    if (currentIndex < suggestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      setCurrentStep('summary');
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
    }
  }, [currentIndex, suggestions.length, resumeData]);

  // Handle undo
  const handleUndo = useCallback((id: string) => {
    const entry = modificationLog.find(e => e.id === id);
    if (entry && !entry.undone && entry.original) {
      // Revert to original
      const matchingSuggestion = suggestions.find((suggestion) => (
        suggestion.section === entry.section && suggestion.suggested === entry.modified
      ));
      if (matchingSuggestion) {
        updateResumeData(matchingSuggestion, entry.original);
        refreshModifiedDocument();
      }
      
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

    if (newMode === 'autopilot' && currentStep === 'optimizing' && !isAutopilotRunningRef.current) {
      // Auto-execute remaining suggestions
      executeAutopilot();
    }
  };

  // Auto-execute suggestions in autopilot mode
  const executeAutopilot = async () => {
    if (isAutopilotRunningRef.current) return;
    isAutopilotRunningRef.current = true;

    try {
      // Capture starting index to avoid stale closure issues
      const startIndex = currentIndex;
      const remainingSuggestions = suggestions.slice(startIndex);

      const ctx = resumeData ? {
        targetIndustry: resumeData.meta.targetIndustry,
        targetPosition: resumeData.meta.targetPosition,
        resumeData,
      } : undefined;

      for (let i = 0; i < remainingSuggestions.length; i++) {
        let suggestion = remainingSuggestions[i];
        if (suggestion.rewriteStatus !== 'ready') {
          suggestion = await resolveOptimizationSuggestion(suggestion, undefined, ctx);
          setSuggestions(prev => prev.map(item => item.id === suggestion.id ? suggestion : item));
        }

        if (suggestion.rewriteStatus === 'error' || !suggestion.suggested.trim()) {
          const entry: ModificationLogEntry = {
            id: (Date.now() + i).toString(),
            timestamp: Date.now(),
            section: suggestion.section,
            description: `${suggestion.section} 第${suggestion.itemIndex + 1}条 → 自动跳过`,
            original: suggestion.original,
            modified: suggestion.errorMessage || 'AI 改写失败',
            undone: false,
          };
          setModificationLog(prev => [entry, ...prev]);
          setCurrentIndex(startIndex + i + 1);
          setStats(prev => ({ ...prev, skipped: prev.skipped + 1 }));
          continue;
        }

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
        updateResumeData(suggestion, suggestion.suggested);

        // Highlight section
        setHighlightSection(suggestion.section);

        // Update current index using functional update
        setCurrentIndex(startIndex + i + 1);

        // Update stats
        setStats(prev => ({ ...prev, accepted: prev.accepted + 1 }));

        // Wait before next (visual pacing)
        await new Promise(resolve => setTimeout(resolve, 800));

        // Clear highlight
        setHighlightSection(null);
      }

      // Refresh the modified document once after all autopilot edits.
      refreshModifiedDocument();

      // Move to summary
      setCurrentStep('summary');
    } finally {
      isAutopilotRunningRef.current = false;
    }
  };

  // Handle export
  const handleExport = async (format: 'pdf' | 'docx') => {
    if (!resumeData) return;

    setIsExporting(true);
    try {
      const baseName = (resumeData.personalInfo.name || 'resume').replace(/[\\/:*?"<>|]/g, '_');
      const originalIsPdf = uploadedFile ? isPdfFile(uploadedFile) : false;
      const originalIsDocx = uploadedFile ? isDocxFile(uploadedFile) : false;

      if (format === 'docx' && originalIsDocx && uploadedFile) {
        // Preserve the original DOCX layout by editing it in place.
        const blob = await generateModifiedDocx(uploadedFile, resumeData);
        downloadBlob(blob, `${baseName}_resume.docx`);
      } else if (format === 'pdf' && originalIsPdf && uploadedFile) {
        // Preserve the original PDF layout via server-side overlay.
        const blob = await generateModifiedPdf(uploadedFile, resumeData);
        downloadBlob(blob, `${baseName}_resume.pdf`);
      } else {
        // No matching original file — fall back to template export.
        await exportResume(format, resumeData, resumeData.meta.templateId);
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert(`导出 ${format.toUpperCase()} 失败，请重试`);
    } finally {
      setIsExporting(false);
    }
  };

  // Reset and start over
  const handleReset = () => {
    isAutopilotRunningRef.current = false;
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    setCurrentStep('upload');
    setUploadedFile(null);
    setResumeData(null);
    setScores(null);
    setSuggestions([]);
    setCurrentIndex(0);
    setModificationLog([]);
    setStats({ accepted: 0, edited: 0, skipped: 0 });
    setHighlightSection(null);
    setCurrentDocumentBlob(null);
    setDocumentRefreshError(null);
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

        {uploadError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-200">
            {uploadError}
          </div>
        )}
      </div>
    </div>
  );

  // Render score step
  const renderScoreStep = () => {
    if (!scores) return null;
    
    return (
      <div className="h-full flex flex-col overflow-hidden">
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-[3fr_5fr] min-h-0">
          {/* Score Report */}
          <ScoreReport
            scores={scores}
            suggestions={getSuggestionCounts()}
            onStartOptimization={handleStartOptimization}
            className="h-full overflow-y-auto rounded-none border-0 border-r"
          />

          {/* Preview */}
          <div className="h-full bg-white dark:bg-[#18181b] overflow-hidden">
            {uploadedFile ? (
              isPdfFile(uploadedFile) ? (
                <OriginalPDFPreview documentBlob={uploadedFile} fileName={uploadedFile.name} />
              ) : isDocxFile(uploadedFile) ? (
                <OriginalDocxPreview documentBlob={uploadedFile} fileName={uploadedFile.name} />
              ) : (
                <div className="flex h-full items-center justify-center p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                  正在解析文档预览...
                </div>
              )
            ) : resumeData ? (
              <ResumePreview
                data={resumeData}
                templateId={resumeData.meta.templateId}
              />
            ) : (
              <div className="flex h-full items-center justify-center p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                请先上传简历，右侧将显示你的真实简历内容。
              </div>
            )}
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
        <div className="w-[45%] flex flex-col min-w-0">
          {/* Header */}
          <div className="px-6 py-4 border-b border-zinc-200 dark:border-white/10 flex items-center justify-between bg-white dark:bg-[#18181b]">
            <div className="flex items-center gap-4">
              <h3 className="font-semibold text-zinc-900 dark:text-white">逐条优化</h3>
              <span className="text-sm text-zinc-500 dark:text-zinc-400">
                进度: {currentIndex + 1} / {suggestions.length}
              </span>
            </div>
            {mode === 'copilot' ? (
              <button
                onClick={() => handleModeChange('autopilot')}
                className="flex items-center gap-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <Sparkles size={16} />
                自动修改
              </button>
            ) : (
              <div className="flex items-center gap-2 px-4 py-2 bg-purple-100 dark:bg-purple-500/20 text-purple-700 dark:text-purple-400 text-sm font-medium rounded-lg">
                <Loader2 size={16} className="animate-spin" />
                自动修改中
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div className="h-1 bg-zinc-200 dark:bg-white/10">
            <div
              className="h-full bg-blue-500 transition-all duration-300"
              style={{ width: `${((currentIndex) / suggestions.length) * 100}%` }}
            />
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto scrollbar-hide p-6">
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
        <div className="w-[55%] border-l border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090b] flex flex-col">
          <div className="flex-1 overflow-hidden">
            {uploadedFile ? (
              <DocumentPreview
                data={resumeData}
                documentBlob={currentDocumentBlob ?? uploadedFile}
                fileName={uploadedFile?.name}
                highlightSection={highlightSection}
                defaultScale={0.85}
              />
            ) : (
              <ResumePreview
                data={resumeData}
                templateId={resumeData.meta.templateId}
                highlightSection={highlightSection}
                defaultScale={0.85}
              />
            )}
          </div>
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
        <div className="w-[45%] flex flex-col min-w-0 overflow-y-auto scrollbar-hide">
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
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 h-12 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-medium rounded-xl transition-all"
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
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 h-12 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white font-medium rounded-xl transition-all"
              >
                <FileText className="w-5 h-5" />
                导出 DOCX
              </button>
              <button
                onClick={handleReset}
                className="flex items-center justify-center gap-2 px-4 py-3 h-12 bg-zinc-200 hover:bg-zinc-300 dark:bg-white/10 dark:hover:bg-white/20 text-zinc-700 dark:text-zinc-300 rounded-xl transition-all"
                title="重新开始"
              >
                <RotateCcw className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Preview */}
        <div className="w-[55%] border-l border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#09090b] flex flex-col">
          <div className="flex-1 overflow-hidden">
            {uploadedFile ? (
              <DocumentPreview
                data={resumeData}
                documentBlob={currentDocumentBlob ?? uploadedFile}
                fileName={uploadedFile?.name}
                defaultScale={0.85}
              />
            ) : (
              <ResumePreview
                data={resumeData}
                templateId={resumeData.meta.templateId}
                defaultScale={0.85}
              />
            )}
          </div>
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

      {/* Hidden export source — always renders the latest resume data for PDF export capture */}
      {resumeData && (() => {
        const ExportTemplate = TEMPLATE_REGISTRY[resumeData.meta.templateId as keyof typeof TEMPLATE_REGISTRY]?.component
          || TEMPLATE_REGISTRY.classic.component;
        return (
          <div
            id="resume-preview"
            className="fixed left-[-9999px] top-0"
            style={{
              width: '210mm',
              minHeight: '297mm',
              background: '#ffffff',
              color: '#000000',
              boxSizing: 'border-box',
            }}
            aria-hidden="true"
          >
            <ExportTemplate
              data={resumeData}
              scale={1}
              language={resumeData.meta.language}
            />
          </div>
        );
      })()}
    </div>
  );
};

export default ResumeOptimizePage;
