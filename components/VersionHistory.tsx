import React, { useState, useCallback, useEffect } from 'react';
import { 
  History, 
  RotateCcw, 
  Trash2, 
  Save, 
  Edit2, 
  Check, 
  X, 
  Clock, 
  GitCompare,
  ChevronDown,
  ChevronUp,
  Eye,
  AlertTriangle
} from 'lucide-react';
import { ResumeData, ResumeVersion } from '../types/resume';
import { 
  getVersions, 
  saveVersion, 
  restoreVersion, 
  deleteVersion, 
  renameVersion,
  compareVersions,
  clearAllVersions,
  getVersionCount,
  isMaxVersionsReached,
  VersionComparisonResult 
} from '../services/versionService';
import { formatDistanceToNow, formatDateTime } from '../utils/date';

export interface VersionHistoryProps {
  currentData: ResumeData;
  onRestore: (data: ResumeData) => void;
  onPreview?: (data: ResumeData) => void;
  isDirty?: boolean;
  onSaveCurrent?: () => void;
  className?: string;
}

export const VersionHistory: React.FC<VersionHistoryProps> = ({
  currentData,
  onRestore,
  onPreview,
  isDirty = false,
  onSaveCurrent,
  className = '',
}) => {
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [comparisonResult, setComparisonResult] = useState<VersionComparisonResult | null>(null);
  const [previewVersion, setPreviewVersion] = useState<ResumeVersion | null>(null);
  const [showUnsavedWarning, setShowUnsavedWarning] = useState(false);
  const [pendingRestoreId, setPendingRestoreId] = useState<string | null>(null);

  // Load versions on mount and when expanded
  useEffect(() => {
    if (isExpanded) {
      setVersions(getVersions());
    }
  }, [isExpanded]);

  // Refresh versions when saving
  const refreshVersions = useCallback(() => {
    setVersions(getVersions());
  }, []);

  const handleSaveCurrent = useCallback(() => {
    if (isDirty && currentData) {
      saveVersion(currentData, `版本 ${versions.length + 1}`);
      refreshVersions();
      onSaveCurrent?.();
    }
  }, [isDirty, currentData, versions.length, refreshVersions, onSaveCurrent]);

  const handleStartEdit = useCallback((version: ResumeVersion) => {
    setEditingId(version.id);
    setEditName(version.summary);
  }, []);

  const handleSaveEdit = useCallback(() => {
    if (editingId && editName.trim()) {
      renameVersion(editingId, editName.trim());
      setEditingId(null);
      setEditName('');
      refreshVersions();
    }
  }, [editingId, editName, refreshVersions]);

  const handleCancelEdit = useCallback(() => {
    setEditingId(null);
    setEditName('');
  }, []);

  const handleDelete = useCallback((versionId: string) => {
    if (confirmDeleteId === versionId) {
      deleteVersion(versionId);
      setConfirmDeleteId(null);
      refreshVersions();
    } else {
      setConfirmDeleteId(versionId);
      setTimeout(() => setConfirmDeleteId(null), 3000);
    }
  }, [confirmDeleteId, refreshVersions]);

  const handleRestore = useCallback((versionId: string) => {
    if (isDirty && !showUnsavedWarning) {
      setPendingRestoreId(versionId);
      setShowUnsavedWarning(true);
      return;
    }

    const restoredData = restoreVersion(versionId);
    if (restoredData) {
      onRestore(restoredData);
    }
    setShowUnsavedWarning(false);
    setPendingRestoreId(null);
  }, [isDirty, onRestore]);

  const handleConfirmRestore = useCallback(() => {
    if (pendingRestoreId) {
      handleRestore(pendingRestoreId);
    }
  }, [pendingRestoreId, handleRestore]);

  const handleCancelRestore = useCallback(() => {
    setShowUnsavedWarning(false);
    setPendingRestoreId(null);
  }, []);

  const handlePreview = useCallback((version: ResumeVersion) => {
    setPreviewVersion(version);
    onPreview?.(version.resumeData);
  }, [onPreview]);

  const handleClosePreview = useCallback(() => {
    setPreviewVersion(null);
  }, []);

  const handleCompareToggle = useCallback(() => {
    setCompareMode(!compareMode);
    setSelectedForCompare([]);
  }, [compareMode]);

  const handleSelectForCompare = useCallback((versionId: string) => {
    if (selectedForCompare.includes(versionId)) {
      setSelectedForCompare(prev => prev.filter(id => id !== versionId));
    } else if (selectedForCompare.length < 2) {
      setSelectedForCompare(prev => [...prev, versionId]);
    }
  }, [selectedForCompare]);

  const handleExecuteCompare = useCallback(() => {
    if (selectedForCompare.length === 2) {
      const result = compareVersions(selectedForCompare[0], selectedForCompare[1]);
      if (result) {
        setComparisonResult(result);
      }
      setCompareMode(false);
      setSelectedForCompare([]);
    }
  }, [selectedForCompare]);

  const handleCloseComparison = useCallback(() => {
    setComparisonResult(null);
  }, []);

  const handleClearAll = useCallback(() => {
    if (confirm('确定要清除所有版本历史吗？此操作不可恢复。')) {
      clearAllVersions();
      refreshVersions();
    }
  }, [refreshVersions]);

  const canCompare = selectedForCompare.length === 2;
  const maxReached = isMaxVersionsReached();

  return (
    <div className={`bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-white/10 overflow-hidden ${className}`}>
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          <History size={18} className="text-blue-500" />
          <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            版本历史
          </span>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            maxReached 
              ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400' 
              : 'bg-zinc-100 text-zinc-600 dark:bg-white/5 dark:text-zinc-400'
          }`}>
            {getVersionCount()}/{20}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isDirty && (
            <span className="text-xs text-amber-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
              未保存
            </span>
          )}
          {isExpanded ? <ChevronUp size={16} className="text-zinc-400" /> : <ChevronDown size={16} className="text-zinc-400" />}
        </div>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-zinc-200 dark:border-white/5">
          {/* Action Buttons */}
          <div className="p-3 space-y-2">
            <button
              onClick={handleSaveCurrent}
              disabled={!isDirty || !currentData}
              className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                isDirty && currentData
                  ? 'bg-blue-500 hover:bg-blue-600 text-white'
                  : 'bg-zinc-100 text-zinc-400 cursor-not-allowed dark:bg-white/5'
              }`}
            >
              <Save size={14} />
              {isDirty ? '保存当前版本' : '已是最新版本'}
              {maxReached && isDirty && (
                <span className="text-xs opacity-80">(将移除最旧版本)</span>
              )}
            </button>
            
            {versions.length >= 2 && (
              <button
                onClick={handleCompareToggle}
                className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  compareMode
                    ? 'bg-purple-500 hover:bg-purple-600 text-white'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-white/5 dark:text-zinc-400 dark:hover:bg-white/10'
                }`}
              >
                <GitCompare size={14} />
                {compareMode ? '取消对比' : '对比版本'}
              </button>
            )}
            
            {/* Compare Action Bar */}
            {compareMode && (
              <div className="flex items-center justify-between px-3 py-2 bg-purple-50 dark:bg-purple-500/10 rounded-lg">
                <span className="text-xs text-purple-600 dark:text-purple-400">
                  已选择 {selectedForCompare.length}/2 个版本
                </span>
                <button
                  onClick={handleExecuteCompare}
                  disabled={!canCompare}
                  className={`text-xs px-3 py-1.5 rounded font-medium transition-colors ${
                    canCompare
                      ? 'bg-purple-500 text-white hover:bg-purple-600'
                      : 'bg-zinc-200 text-zinc-400 cursor-not-allowed dark:bg-white/5 dark:text-zinc-500'
                  }`}
                >
                  开始对比
                </button>
              </div>
            )}
          </div>

          {/* Versions List */}
          <div className="max-h-64 overflow-y-auto px-3 pb-3">
            {versions.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <Clock size={32} className="mx-auto text-zinc-300 dark:text-zinc-600 mb-3" />
                <p className="text-sm text-zinc-400 dark:text-zinc-500">
                  暂无历史版本
                </p>
                <p className="text-xs text-zinc-300 dark:text-zinc-600 mt-1">
                  修改简历后点击"保存当前版本"
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {versions.map((version, index) => {
                  const versionNumber = versions.length - index;
                  const isSelected = selectedForCompare.includes(version.id);
                  const canSelect = compareMode && (isSelected || selectedForCompare.length < 2);
                  const isCurrent = index === 0;
                  
                  return (
                    <div
                      key={version.id}
                      className={`group rounded-lg border transition-all ${
                        isCurrent 
                          ? 'bg-blue-50/50 border-blue-200 dark:bg-blue-500/10 dark:border-blue-500/30' 
                          : 'bg-zinc-50 border-zinc-200 dark:bg-white/5 dark:border-white/5 hover:border-zinc-300 dark:hover:border-white/10'
                      } ${isSelected ? 'ring-2 ring-purple-500/50 border-purple-300 dark:border-purple-500/50' : ''}`}
                    >
                      <div className="p-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            {/* Version Number & Checkbox */}
                            <div className="flex items-center gap-2 mb-1">
                              {compareMode && (
                                <button
                                  onClick={() => handleSelectForCompare(version.id)}
                                  disabled={!canSelect && !isSelected}
                                  className={`w-5 h-5 rounded border flex items-center justify-center transition-colors flex-shrink-0 ${
                                    isSelected
                                      ? 'bg-purple-500 border-purple-500 text-white'
                                      : canSelect
                                      ? 'border-zinc-300 dark:border-zinc-600 hover:border-purple-500'
                                      : 'border-zinc-200 dark:border-zinc-700 opacity-50 cursor-not-allowed'
                                  }`}
                                >
                                  {isSelected && <Check size={12} />}
                                </button>
                              )}
                              <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${
                                isCurrent 
                                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400'
                                  : 'bg-zinc-200 text-zinc-600 dark:bg-white/10 dark:text-zinc-400'
                              }`}>
                                V{versionNumber}
                              </span>
                              {isCurrent && (
                                <span className="text-[10px] text-blue-500 dark:text-blue-400">
                                  当前
                                </span>
                              )}
                            </div>

                            {/* Version Name */}
                            {editingId === version.id ? (
                              <div className="flex items-center gap-2 mt-2">
                                <input
                                  type="text"
                                  value={editName}
                                  onChange={(e) => setEditName(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') handleSaveEdit();
                                    if (e.key === 'Escape') handleCancelEdit();
                                  }}
                                  className="flex-1 text-sm px-2 py-1 rounded border border-blue-300 dark:border-blue-500 bg-white dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                  autoFocus
                                />
                                <button
                                  onClick={handleSaveEdit}
                                  className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-500/10 rounded"
                                >
                                  <Check size={14} />
                                </button>
                                <button
                                  onClick={handleCancelEdit}
                                  className="p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/10 rounded"
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ) : (
                              <p className={`text-sm font-medium truncate ${
                                isSelected ? 'text-purple-600 dark:text-purple-400' : 'text-zinc-700 dark:text-zinc-300'
                              }`}>
                                {version.summary}
                              </p>
                            )}
                            
                            {/* Timestamp */}
                            <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-1">
                              {formatDateTime(version.timestamp)}
                              <span className="mx-1">·</span>
                              {formatDistanceToNow(version.timestamp)}
                            </p>
                          </div>

                          {/* Actions */}
                          {editingId !== version.id && !compareMode && (
                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => handlePreview(version)}
                                title="预览"
                                className="p-1.5 text-zinc-500 hover:text-blue-600 hover:bg-blue-50 dark:text-zinc-400 dark:hover:text-blue-400 dark:hover:bg-blue-500/10 rounded transition-colors"
                              >
                                <Eye size={14} />
                              </button>
                              <button
                                onClick={() => handleRestore(version.id)}
                                title="恢复此版本"
                                className="p-1.5 text-zinc-500 hover:text-green-600 hover:bg-green-50 dark:text-zinc-400 dark:hover:text-green-400 dark:hover:bg-green-500/10 rounded transition-colors"
                              >
                                <RotateCcw size={14} />
                              </button>
                              <button
                                onClick={() => handleStartEdit(version)}
                                title="重命名"
                                className="p-1.5 text-zinc-500 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-white/10 rounded transition-colors"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                onClick={() => handleDelete(version.id)}
                                title={confirmDeleteId === version.id ? '确认删除?' : '删除'}
                                className={`p-1.5 rounded transition-colors ${
                                  confirmDeleteId === version.id
                                    ? 'text-red-600 bg-red-50 dark:bg-red-500/10'
                                    : 'text-zinc-400 hover:text-red-500 hover:bg-red-50 dark:hover:text-red-400 dark:hover:bg-red-500/10'
                                }`}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Clear All Button */}
          {versions.length > 0 && (
            <div className="px-3 pb-3">
              <button
                onClick={handleClearAll}
                className="w-full text-xs text-zinc-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 py-2 text-center transition-colors"
              >
                清除所有版本
              </button>
            </div>
          )}
        </div>
      )}

      {/* Unsaved Changes Warning Modal */}
      {showUnsavedWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl max-w-md w-full p-6 border border-zinc-200 dark:border-white/10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-amber-100 dark:bg-amber-500/20 rounded-xl">
                <AlertTriangle size={24} className="text-amber-600 dark:text-amber-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                  未保存的更改
                </h3>
              </div>
            </div>
            <p className="text-zinc-600 dark:text-zinc-300 mb-6">
              当前简历有未保存的更改。恢复旧版本将丢失这些更改。是否继续？
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleConfirmRestore}
                className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-lg transition-colors"
              >
                继续恢复
              </button>
              <button
                onClick={handleCancelRestore}
                className="flex-1 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/5 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 font-medium rounded-lg transition-colors"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Version Comparison Modal */}
      {comparisonResult && (
        <VersionComparisonModal 
          result={comparisonResult} 
          onClose={handleCloseComparison}
        />
      )}

      {/* Version Preview Modal */}
      {previewVersion && (
        <VersionPreviewModal
          version={previewVersion}
          onClose={handleClosePreview}
          onRestore={() => {
            handleRestore(previewVersion.id);
            handleClosePreview();
          }}
        />
      )}
    </div>
  );
};

// ============ Sub-components ============

interface VersionComparisonModalProps {
  result: VersionComparisonResult;
  onClose: () => void;
}

const VersionComparisonModal: React.FC<VersionComparisonModalProps> = ({ result, onClose }) => {
  const { versionA, versionB, differences, summary, hasDifferences } = result;

  const typeLabels = {
    added: { text: '新增', color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10 border-green-200 dark:border-green-500/20' },
    removed: { text: '删除', color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10 border-red-200 dark:border-red-500/20' },
    modified: { text: '修改', color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/20' },
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-zinc-200 dark:border-white/10">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-white/10 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-500/5 dark:to-blue-500/5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 dark:bg-purple-500/20 rounded-xl">
              <GitCompare size={20} className="text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
                版本对比
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                共发现 {summary.total} 处差异
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={20} className="text-zinc-500 dark:text-zinc-400" />
          </button>
        </div>

        {/* Summary Stats */}
        <div className="flex items-center gap-3 px-6 py-3 bg-zinc-50/50 dark:bg-white/5 border-b border-zinc-200 dark:border-white/10">
          {summary.added > 0 && (
            <span className="text-xs px-3 py-1.5 rounded-full font-medium bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400">
              +{summary.added} 新增
            </span>
          )}
          {summary.removed > 0 && (
            <span className="text-xs px-3 py-1.5 rounded-full font-medium bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400">
              -{summary.removed} 删除
            </span>
          )}
          {summary.modified > 0 && (
            <span className="text-xs px-3 py-1.5 rounded-full font-medium bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400">
              ~{summary.modified} 修改
            </span>
          )}
        </div>

        {/* Version Headers */}
        <div className="grid grid-cols-2 gap-4 px-6 py-3 bg-zinc-50 dark:bg-zinc-800/30 border-b border-zinc-200 dark:border-white/10">
          <div className="text-sm">
            <span className="text-xs text-blue-600 dark:text-blue-400 font-medium">版本 A</span>
            <p className="font-medium text-zinc-700 dark:text-zinc-300 truncate">{versionA.summary}</p>
            <p className="text-xs text-zinc-400">{formatDateTime(versionA.timestamp)}</p>
          </div>
          <div className="text-sm">
            <span className="text-xs text-purple-600 dark:text-purple-400 font-medium">版本 B</span>
            <p className="font-medium text-zinc-700 dark:text-zinc-300 truncate">{versionB.summary}</p>
            <p className="text-xs text-zinc-400">{formatDateTime(versionB.timestamp)}</p>
          </div>
        </div>

        {/* Differences List */}
        <div className="flex-1 overflow-auto p-6">
          {!hasDifferences ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 mx-auto mb-4 bg-zinc-100 dark:bg-white/5 rounded-full flex items-center justify-center">
                <GitCompare size={24} className="text-zinc-400 dark:text-zinc-500" />
              </div>
              <p className="text-zinc-500 dark:text-zinc-400">两个版本完全相同</p>
            </div>
          ) : (
            <div className="space-y-3">
              {differences.map((diff, index) => {
                const typeInfo = typeLabels[diff.type];
                return (
                  <div key={index} className="border border-zinc-200 dark:border-white/10 rounded-lg overflow-hidden">
                    <div className={`px-4 py-2 text-xs font-medium border-b ${typeInfo.color}`}>
                      <span className="uppercase tracking-wider">{typeInfo.text}</span>
                      <span className="ml-2 opacity-60 font-mono">{diff.path}</span>
                    </div>
                    <div className="grid grid-cols-2 divide-x divide-zinc-200 dark:divide-white/10">
                      <div className="p-3 bg-red-50/30 dark:bg-red-500/5">
                        <span className="text-[10px] text-zinc-400 uppercase">原值</span>
                        <div className="text-sm text-zinc-700 dark:text-zinc-300 mt-1 break-all">
                          {diff.oldValue === undefined ? (
                            <span className="text-zinc-300 dark:text-zinc-600 italic">(空)</span>
                          ) : typeof diff.oldValue === 'object' ? (
                            <pre className="text-xs overflow-auto max-h-24 bg-white dark:bg-black/20 p-2 rounded">
                              {JSON.stringify(diff.oldValue, null, 2)}
                            </pre>
                          ) : (
                            String(diff.oldValue)
                          )}
                        </div>
                      </div>
                      <div className="p-3 bg-green-50/30 dark:bg-green-500/5">
                        <span className="text-[10px] text-zinc-400 uppercase">新值</span>
                        <div className="text-sm text-zinc-700 dark:text-zinc-300 mt-1 break-all">
                          {diff.newValue === undefined ? (
                            <span className="text-zinc-300 dark:text-zinc-600 italic">(空)</span>
                          ) : typeof diff.newValue === 'object' ? (
                            <pre className="text-xs overflow-auto max-h-24 bg-white dark:bg-black/20 p-2 rounded">
                              {JSON.stringify(diff.newValue, null, 2)}
                            </pre>
                          ) : (
                            String(diff.newValue)
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/5">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/10 rounded-lg transition-colors"
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

interface VersionPreviewModalProps {
  version: ResumeVersion;
  onClose: () => void;
  onRestore: () => void;
}

const VersionPreviewModal: React.FC<VersionPreviewModalProps> = ({ version, onClose, onRestore }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-zinc-200 dark:border-white/10">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-white/10">
          <div>
            <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
              版本预览
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {version.summary}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-zinc-100 dark:hover:bg-white/10 rounded-lg transition-colors"
          >
            <X size={20} className="text-zinc-500 dark:text-zinc-400" />
          </button>
        </div>

        {/* Preview Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          <div className="space-y-4">
            {/* Personal Info */}
            <div>
              <h4 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">个人信息</h4>
              <p className="text-sm text-zinc-700 dark:text-zinc-300">
                {version.resumeData.personalInfo.name || '未填写'}
              </p>
              <p className="text-xs text-zinc-500">
                {version.resumeData.personalInfo.email} {version.resumeData.personalInfo.phone}
              </p>
            </div>

            {/* Summary */}
            {version.resumeData.summary && (
              <div>
                <h4 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">个人简介</h4>
                <p className="text-sm text-zinc-700 dark:text-zinc-300 line-clamp-3">
                  {version.resumeData.summary}
                </p>
              </div>
            )}

            {/* Sections */}
            <div>
              <h4 className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2">包含板块</h4>
              <div className="flex flex-wrap gap-2">
                {version.resumeData.sections.map(section => (
                  <span key={section.id} className="text-xs px-2 py-1 bg-zinc-100 dark:bg-white/5 rounded">
                    {section.title} ({section.items.length})
                  </span>
                ))}
              </div>
            </div>

            {/* Meta Info */}
            <div className="pt-4 border-t border-zinc-200 dark:border-white/10">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>创建时间</span>
                <span>{formatDateTime(version.timestamp)}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mt-1">
                <span>模板</span>
                <span>{version.resumeData.meta.templateId}</span>
              </div>
              <div className="flex items-center justify-between text-xs text-zinc-400 mt-1">
                <span>语言</span>
                <span>{version.resumeData.meta.language === 'zh-CN' ? '中文' : 'English'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-white/5">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/10 rounded-lg transition-colors"
          >
            关闭
          </button>
          <button
            onClick={onRestore}
            className="px-4 py-2 text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex items-center gap-2"
          >
            <RotateCcw size={14} />
            恢复此版本
          </button>
        </div>
      </div>
    </div>
  );
};

export default VersionHistory;
