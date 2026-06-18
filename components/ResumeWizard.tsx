/**
 * ResumeWizard - 简历信息收集向导组件
 * 提供进度指示、快捷操作、实时反馈等功能
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  User,
  GraduationCap,
  Briefcase,
  Award,
  Trophy,
  Star,
  ChevronRight,
  Check,
  SkipForward,
  RotateCcw,
  Sparkles,
  Clock,
  ChevronLeft,
  List,
  AlertCircle,
} from 'lucide-react';
import {
  ConversationEngine,
  EngineState,
  CollectionModule,
  getAllModules,
  getModuleName,
  ConversationMessage,
} from '../services/conversationEngine';
import { ResumeData } from '../types/resume';

// ============ 类型定义 ============

interface ResumeWizardProps {
  engine: ConversationEngine;
  onMessage: (messages: ConversationMessage[]) => void;
  onResumeUpdate: (data: ResumeData) => void;
  onComplete?: () => void;
  className?: string;
}

interface WizardState {
  engineState: EngineState | null;
  isMinimized: boolean;
  showModuleList: boolean;
}

// 模块图标映射
const moduleIcons: Record<CollectionModule, React.ElementType> = {
  basic: User,
  education: GraduationCap,
  experience: Briefcase,
  skills: Award,
  awards: Trophy,
  summary: Star,
};

// 模块颜色映射
const moduleColors: Record<CollectionModule, string> = {
  basic: 'bg-blue-500',
  education: 'bg-purple-500',
  experience: 'bg-amber-500',
  skills: 'bg-emerald-500',
  awards: 'bg-rose-500',
  summary: 'bg-indigo-500',
};

const moduleLightColors: Record<CollectionModule, string> = {
  basic: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400',
  education: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-400',
  experience: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  skills: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400',
  awards: 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-400',
  summary: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-400',
};

// ============ 主组件 ============

export const ResumeWizard: React.FC<ResumeWizardProps> = ({
  engine,
  onMessage,
  onResumeUpdate,
  onComplete,
  className = '',
}) => {
  const [state, setState] = useState<WizardState>({
    engineState: null,
    isMinimized: false,
    showModuleList: false,
  });

  // 订阅引擎状态变化
  useEffect(() => {
    const unsubscribe = engine.subscribe((engineState) => {
      setState((prev) => ({ ...prev, engineState }));
      onResumeUpdate(engineState.context.resumeData);

      // 检查是否完成
      const { completedModules } = engineState.context;
      const allModules = getAllModules();
      if (
        completedModules.length === allModules.length &&
        engineState.currentMessage?.type === 'confirmation' &&
        onComplete
      ) {
        onComplete();
      }
    });

    // 初始化获取状态
    setState((prev) => ({ ...prev, engineState: engine.getState() }));

    return unsubscribe;
  }, [engine, onMessage, onResumeUpdate, onComplete]);

  // 处理快捷操作
  const handleQuickAction = useCallback(
    (action: string) => {
      const messages = engine.processInput(action);
      onMessage(messages);
    },
    [engine, onMessage]
  );

  // 跳转到指定模块
  const jumpToModule = useCallback(
    (moduleId: CollectionModule) => {
      // 这里可以实现跳转逻辑，如果需要的话
      setState((prev) => ({ ...prev, showModuleList: false }));
    },
    []
  );

  // 渲染进度指示器
  const renderProgressIndicator = () => {
    const { engineState } = state;
    if (!engineState) return null;

    const { progress } = engineState;
    const modules = getAllModules();
    const currentModuleId = engineState.context.currentModule;

    return (
      <div className="flex items-center gap-1 px-2">
        {modules.map((module, index) => {
          const Icon = moduleIcons[module.id];
          const isCompleted = engineState.context.completedModules.includes(module.id);
          const isSkipped = engineState.context.skippedModules.includes(module.id);
          const isCurrent = module.id === currentModuleId;

          let statusClass = 'bg-zinc-200 dark:bg-zinc-800 text-zinc-400';
          if (isCompleted) statusClass = 'bg-emerald-500 text-white';
          else if (isSkipped) statusClass = 'bg-zinc-400 text-white';
          else if (isCurrent) statusClass = `${moduleColors[module.id]} text-white ring-2 ring-offset-2 ring-offset-white dark:ring-offset-zinc-900 ring-${moduleColors[module.id].replace('bg-', '')}`;

          return (
            <React.Fragment key={module.id}>
              <button
                onClick={() => setState((prev) => ({ ...prev, showModuleList: true }))}
                className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold transition-all duration-300 hover:scale-110 ${statusClass}`}
                title={module.name}
              >
                {isCompleted ? (
                  <Check size={12} />
                ) : (
                  <Icon size={12} />
                )}
              </button>
              {index < modules.length - 1 && (
                <div
                  className={`w-4 h-0.5 transition-colors duration-300 ${
                    isCompleted ? 'bg-emerald-500' : 'bg-zinc-200 dark:bg-zinc-800'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  // 渲染总体进度条
  const renderOverallProgress = () => {
    const { engineState } = state;
    if (!engineState) return null;

    const { overallProgress } = engineState.progress;

    return (
      <div className="flex items-center gap-3 px-4 py-2">
        <div className="flex-1 h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-emerald-500 transition-all duration-500 ease-out rounded-full"
            style={{ width: `${overallProgress}%` }}
          />
        </div>
        <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 min-w-[36px]">
          {overallProgress}%
        </span>
      </div>
    );
  };

  // 渲染当前模块信息
  const renderCurrentModule = () => {
    const { engineState } = state;
    if (!engineState) return null;

    const currentModuleId = engineState.context.currentModule;
    const module = getAllModules().find((m) => m.id === currentModuleId);
    if (!module) return null;

    const Icon = moduleIcons[module.id];

    return (
      <div
        className={`px-4 py-3 ${moduleLightColors[module.id]} border-b border-zinc-100 dark:border-white/5`}
      >
        <div className="flex items-center gap-2">
          <Icon size={16} />
          <div className="flex-1">
            <div className="text-sm font-medium">{module.name}</div>
            <div className="text-[10px] opacity-70">{module.description}</div>
          </div>
          <div className="flex items-center gap-1 text-[10px] opacity-60">
            <Clock size={10} />
            <span>~{module.estimatedTime}分钟</span>
          </div>
        </div>
      </div>
    );
  };

  // 渲染快捷操作按钮
  const renderQuickActions = () => {
    const { engineState } = state;
    if (!engineState) return null;

    const { suggestions } = engineState;
    const currentQuestion = getCurrentQuestion(engineState);

    const actions: { label: string; value: string; variant: 'primary' | 'secondary' | 'ghost' }[] = [];

    // 添加引擎建议的快捷操作
    suggestions.slice(0, 3).forEach((suggestion) => {
      actions.push({
        label: suggestion,
        value: suggestion,
        variant: 'secondary',
      });
    });

    // 添加通用快捷操作
    if (currentQuestion?.required === false) {
      actions.push({
        label: '跳过',
        value: '跳过',
        variant: 'ghost',
      });
    }

    actions.push({
      label: '我没有',
      value: '没有',
      variant: 'ghost',
    });

    return (
      <div className="px-4 py-2 flex flex-wrap gap-2">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={() => handleQuickAction(action.value)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
              action.variant === 'primary'
                ? 'bg-black text-white dark:bg-white dark:text-black hover:opacity-90'
                : action.variant === 'secondary'
                ? 'bg-zinc-100 dark:bg-white/10 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-white/20 border border-zinc-200 dark:border-white/10'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5'
            }`}
          >
            {action.label}
          </button>
        ))}
      </div>
    );
  };

  // 渲染模块列表弹窗
  const renderModuleList = () => {
    if (!state.showModuleList) return null;

    const { engineState } = state;
    if (!engineState) return null;

    return (
      <div className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl max-w-sm w-full max-h-[80vh] overflow-hidden">
          <div className="p-4 border-b border-zinc-100 dark:border-white/5 flex items-center justify-between">
            <h3 className="text-sm font-semibold">模块导航</h3>
            <button
              onClick={() => setState((prev) => ({ ...prev, showModuleList: false }))}
              className="p-1 hover:bg-zinc-100 dark:hover:bg-white/10 rounded-full transition-colors"
            >
              <AlertCircle size={16} />
            </button>
          </div>
          <div className="p-2 overflow-y-auto">
            {getAllModules().map((module, index) => {
              const Icon = moduleIcons[module.id];
              const isCompleted = engineState.context.completedModules.includes(module.id);
              const isSkipped = engineState.context.skippedModules.includes(module.id);
              const isCurrent = module.id === engineState.context.currentModule;

              return (
                <button
                  key={module.id}
                  onClick={() => jumpToModule(module.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                    isCurrent
                      ? 'bg-zinc-100 dark:bg-white/10'
                      : 'hover:bg-zinc-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center ${moduleLightColors[module.id]}`}
                  >
                    <Icon size={18} />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="text-sm font-medium flex items-center gap-2">
                      {index + 1}. {module.name}
                      {isCompleted && <Check size={12} className="text-emerald-500" />}
                      {isSkipped && <SkipForward size={12} className="text-zinc-400" />}
                    </div>
                    <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                      {module.description}
                    </div>
                  </div>
                  {isCurrent && (
                    <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // 最小化状态
  if (state.isMinimized) {
    return (
      <>
        <button
          onClick={() => setState((prev) => ({ ...prev, isMinimized: false }))}
          className={`fixed bottom-4 left-4 z-40 bg-white dark:bg-zinc-900 shadow-lg border border-zinc-200 dark:border-white/10 rounded-full p-3 flex items-center gap-2 hover:shadow-xl transition-all duration-300 ${className}`}
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">
            {state.engineState?.progress.overallProgress || 0}%
          </div>
          <ChevronRight size={16} className="text-zinc-400" />
        </button>
        {renderModuleList()}
      </>
    );
  }

  return (
    <>
      <div
        className={`bg-white dark:bg-zinc-900 rounded-2xl shadow-lg border border-zinc-200 dark:border-white/10 overflow-hidden ${className}`}
      >
        {/* 头部 */}
        <div className="px-4 py-3 border-b border-zinc-100 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center">
              <Sparkles size={14} className="text-white" />
            </div>
            <span className="text-sm font-semibold">简历向导</span>
          </div>
          <div className="flex items-center gap-1">
            {renderProgressIndicator()}
            <button
              onClick={() => setState((prev) => ({ ...prev, isMinimized: true }))}
              className="p-1.5 hover:bg-zinc-100 dark:hover:bg-white/10 rounded-full transition-colors ml-2"
              title="最小化"
            >
              <ChevronLeft size={14} className="text-zinc-400" />
            </button>
          </div>
        </div>

        {/* 总体进度 */}
        {renderOverallProgress()}

        {/* 当前模块 */}
        {renderCurrentModule()}

        {/* 快捷操作 */}
        {renderQuickActions()}
      </div>

      {renderModuleList()}
    </>
  );
};

// ============ 辅助函数 ============

function getCurrentQuestion(engineState: EngineState) {
  const module = getAllModules().find((m) => m.id === engineState.context.currentModule);
  if (!module) return null;
  return module.questions[engineState.context.currentQuestionIndex] || null;
}

// ============ 导出其他实用组件 ============

/**
 * 紧凑进度指示器 - 用于嵌入到其他UI中
 */
export const CompactProgress: React.FC<{
  engine: ConversationEngine;
  className?: string;
}> = ({ engine, className = '' }) => {
  const [progress, setProgress] = useState(0);
  const [currentModule, setCurrentModule] = useState<CollectionModule>('basic');

  useEffect(() => {
    const unsubscribe = engine.subscribe((state) => {
      setProgress(state.progress.overallProgress);
      setCurrentModule(state.context.currentModule);
    });
    return unsubscribe;
  }, [engine]);

  const module = getAllModules().find((m) => m.id === currentModule);
  const Icon = module ? moduleIcons[currentModule] : User;

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <div className={`w-8 h-8 rounded-lg ${moduleColors[currentModule]} flex items-center justify-center text-white`}>
        <Icon size={16} />
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium">{module?.name || '准备中'}</span>
          <span className="text-[10px] text-zinc-500">{progress}%</span>
        </div>
        <div className="h-1 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
          <div
            className={`h-full ${moduleColors[currentModule]} transition-all duration-500`}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
};

/**
 * 完成状态展示
 */
export const CompletionBadge: React.FC<{
  engine: ConversationEngine;
  className?: string;
}> = ({ engine, className = '' }) => {
  const [isComplete, setIsComplete] = useState(false);

  useEffect(() => {
    const unsubscribe = engine.subscribe((state) => {
      const allModules = getAllModules();
      setIsComplete(state.context.completedModules.length === allModules.length);
    });
    return unsubscribe;
  }, [engine]);

  if (!isComplete) return null;

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 rounded-full text-xs font-medium ${className}`}
    >
      <Check size={14} />
      <span>信息收集完成</span>
    </div>
  );
};

/**
 * 快捷操作面板 - 用于ChatPanel中
 */
export const QuickActionPanel: React.FC<{
  engine: ConversationEngine;
  onAction: (action: string) => void;
  className?: string;
}> = ({ engine, onAction, className = '' }) => {
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    const unsubscribe = engine.subscribe((state) => {
      setSuggestions(state.suggestions);
    });
    return unsubscribe;
  }, [engine]);

  if (suggestions.length === 0) return null;

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {suggestions.map((suggestion, index) => (
        <button
          key={index}
          onClick={() => onAction(suggestion)}
          className="px-3 py-1.5 bg-white dark:bg-white/5 border border-zinc-200 dark:border-white/10 rounded-full text-xs text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-white/10 hover:border-zinc-300 dark:hover:border-white/20 transition-all"
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
};

export default ResumeWizard;
