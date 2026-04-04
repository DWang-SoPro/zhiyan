import React, { useState } from 'react';
import { OptimizationSuggestion } from '../types/resume';
import { Check, Edit3, SkipForward, AlertCircle, Info, ChevronDown, ChevronUp } from 'lucide-react';

interface OptimizationSuggestionCardProps {
  suggestion: OptimizationSuggestion;
  currentIndex: number;
  totalCount: number;
  onAccept: (suggestion: OptimizationSuggestion) => void;
  onEdit: (suggestion: OptimizationSuggestion, customValue: string) => void;
  onSkip: (suggestion: OptimizationSuggestion) => void;
  className?: string;
}

export const OptimizationSuggestionCard: React.FC<OptimizationSuggestionCardProps> = ({
  suggestion,
  currentIndex,
  totalCount,
  onAccept,
  onEdit,
  onSkip,
  className,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(suggestion.suggested);
  const [showOriginal, setShowOriginal] = useState(true);

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'high':
        return {
          icon: '🔴',
          label: '高优先级',
          color: 'red',
          bgColor: 'bg-red-50 dark:bg-red-500/10',
          borderColor: 'border-red-200 dark:border-red-500/20',
          textColor: 'text-red-600 dark:text-red-400',
        };
      case 'medium':
        return {
          icon: '🟡',
          label: '中优先级',
          color: 'yellow',
          bgColor: 'bg-yellow-50 dark:bg-yellow-500/10',
          borderColor: 'border-yellow-200 dark:border-yellow-500/20',
          textColor: 'text-yellow-600 dark:text-yellow-400',
        };
      case 'low':
      default:
        return {
          icon: '🟢',
          label: '低优先级',
          color: 'green',
          bgColor: 'bg-green-50 dark:bg-green-500/10',
          borderColor: 'border-green-200 dark:border-green-500/20',
          textColor: 'text-green-600 dark:text-green-400',
        };
    }
  };

  const priorityConfig = getPriorityConfig(suggestion.priority);

  const handleAccept = () => {
    onAccept(suggestion);
    setIsEditing(false);
  };

  const handleEditSubmit = () => {
    if (editValue.trim()) {
      onEdit(suggestion, editValue.trim());
      setIsEditing(false);
    }
  };

  const handleSkip = () => {
    onSkip(suggestion);
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditValue(suggestion.suggested);
    setIsEditing(false);
  };

  return (
    <div className={`bg-white dark:bg-[#18181b] rounded-2xl border border-zinc-200 dark:border-white/10 overflow-hidden shadow-sm ${className}`}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-zinc-100 dark:border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl" role="img" aria-label={priorityConfig.label}>
            {priorityConfig.icon}
          </span>
          <div>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${priorityConfig.bgColor} ${priorityConfig.textColor}`}>
              {priorityConfig.label}
            </span>
            <span className="ml-2 text-xs text-zinc-400 dark:text-zinc-500">
              {currentIndex + 1} / {totalCount}
            </span>
          </div>
        </div>
        <div className="text-xs text-zinc-400 dark:text-zinc-500">
          {suggestion.section}
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Current Content */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wide font-medium">
            <AlertCircle size={12} />
            <span>当前内容</span>
          </div>
          <div className="p-3 bg-zinc-50 dark:bg-white/5 rounded-lg border border-zinc-200 dark:border-white/5">
            <p className="text-sm text-zinc-700 dark:text-zinc-300 line-through opacity-60">
              {suggestion.original}
            </p>
          </div>
        </div>

        {/* Suggested Content */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wide font-medium">
              <Check size={12} className="text-green-500" />
              <span>建议修改</span>
            </div>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1 transition-colors"
              >
                <Edit3 size={12} />
                修改建议
              </button>
            )}
          </div>

          {isEditing ? (
            <div className="space-y-3">
              <textarea
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="w-full p-3 bg-white dark:bg-black/30 border border-zinc-200 dark:border-white/10 rounded-lg text-sm text-zinc-900 dark:text-white focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none resize-none transition-all"
                rows={4}
                placeholder="在此编辑建议内容..."
                autoFocus
              />
              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={handleCancelEdit}
                  className="px-3 py-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
                >
                  取消
                </button>
                <button
                  onClick={handleEditSubmit}
                  disabled={!editValue.trim()}
                  className="px-3 py-1.5 text-xs font-medium bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded-lg transition-colors"
                >
                  确认修改
                </button>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-green-50/50 dark:bg-green-500/5 rounded-lg border border-green-200 dark:border-green-500/20">
              <p className="text-sm text-zinc-900 dark:text-zinc-100 font-medium">
                {suggestion.suggested}
              </p>
            </div>
          )}
        </div>

        {/* Reason */}
        <div className="pt-2 border-t border-zinc-100 dark:border-white/5">
          <button
            onClick={() => setShowOriginal(!showOriginal)}
            className="flex items-center gap-2 text-xs text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200 transition-colors"
          >
            <Info size={12} />
            <span>改进原因</span>
            {showOriginal ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
          {showOriginal && (
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed pl-4 border-l-2 border-zinc-200 dark:border-white/10">
              {suggestion.reason}
            </p>
          )}
        </div>
      </div>

      {/* Actions */}
      {!isEditing && (
        <div className="px-6 py-4 bg-zinc-50 dark:bg-white/5 border-t border-zinc-200 dark:border-white/10">
          <div className="flex items-center gap-3">
            <button
              onClick={handleAccept}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Check size={16} />
              采纳修改
            </button>
            <button
              onClick={() => setIsEditing(true)}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <Edit3 size={16} />
              我来改
            </button>
            <button
              onClick={handleSkip}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-200 hover:bg-zinc-300 dark:bg-white/10 dark:hover:bg-white/20 text-zinc-700 dark:text-zinc-300 text-sm font-medium rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <SkipForward size={16} />
              跳过
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OptimizationSuggestionCard;
