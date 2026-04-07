import React, { useState } from 'react';
import { History, RotateCcw, Trash2, Save, Edit2, Check, X, Clock, GitCompare } from 'lucide-react';
import { ResumeVersion } from '../types/resume';
import { formatDistanceToNow } from '../utils/date';

interface VersionManagerProps {
  versions: ResumeVersion[];
  onSaveCurrent: () => void;
  onRestore: (versionId: string) => void;
  onDelete: (versionId: string) => void;
  onRename: (versionId: string, newName: string) => void;
  onCompare?: (versionAId: string, versionBId: string) => void;
  isDirty?: boolean;
}

export const VersionManager: React.FC<VersionManagerProps> = ({
  versions,
  onSaveCurrent,
  onRestore,
  onDelete,
  onRename,
  onCompare,
  isDirty = false,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [compareMode, setCompareMode] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);

  const handleStartEdit = (version: ResumeVersion) => {
    setEditingId(version.id);
    setEditName(version.summary);
  };

  const handleSaveEdit = () => {
    if (editingId && editName.trim()) {
      onRename(editingId, editName.trim());
      setEditingId(null);
      setEditName('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName('');
  };

  const handleDelete = (versionId: string) => {
    if (confirmDeleteId === versionId) {
      onDelete(versionId);
      setConfirmDeleteId(null);
    } else {
      setConfirmDeleteId(versionId);
      setTimeout(() => setConfirmDeleteId(null), 3000);
    }
  };

  const handleCompareToggle = () => {
    setCompareMode(!compareMode);
    setSelectedForCompare([]);
  };

  const handleSelectForCompare = (versionId: string) => {
    if (selectedForCompare.includes(versionId)) {
      setSelectedForCompare(prev => prev.filter(id => id !== versionId));
    } else if (selectedForCompare.length < 2) {
      setSelectedForCompare(prev => [...prev, versionId]);
    }
  };

  const handleExecuteCompare = () => {
    if (selectedForCompare.length === 2 && onCompare) {
      onCompare(selectedForCompare[0], selectedForCompare[1]);
      setCompareMode(false);
      setSelectedForCompare([]);
    }
  };

  const canCompare = selectedForCompare.length === 2;

  return (
    <div className="border-t border-zinc-200 dark:border-white/5 bg-white dark:bg-zinc-900">
      {/* Header */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors"
      >
        <div className="flex items-center gap-2">
          <History size={16} className="text-zinc-500 dark:text-zinc-400" />
          <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
            版本历史
          </span>
          {versions.length > 0 && (
            <span className="text-xs text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-white/5 px-2 py-0.5 rounded-full">
              {versions.length}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {isDirty && (
            <span className="text-xs text-amber-500 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-pulse" />
              未保存
            </span>
          )}
          <span className={`text-zinc-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}>
            ▼
          </span>
        </div>
      </button>

      {/* Version List */}
      {isExpanded && (
        <div className="border-t border-zinc-200 dark:border-white/5">
          {/* Action Buttons */}
          <div className="p-3 space-y-2">
            <button
              onClick={onSaveCurrent}
              disabled={!isDirty}
              className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                isDirty
                  ? 'bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-500/10 dark:text-blue-400 dark:hover:bg-blue-500/20'
                  : 'bg-zinc-100 text-zinc-400 cursor-not-allowed dark:bg-white/5'
              }`}
            >
              <Save size={14} />
              {isDirty ? '保存当前版本' : '已是最新版本'}
            </button>
            
            {versions.length >= 2 && (
              <button
                onClick={handleCompareToggle}
                className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  compareMode
                    ? 'bg-purple-50 text-purple-600 hover:bg-purple-100 dark:bg-purple-500/10 dark:text-purple-400 dark:hover:bg-purple-500/20'
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-white/5 dark:text-zinc-400 dark:hover:bg-white/10'
                }`}
              >
                <GitCompare size={14} />
                {compareMode ? '取消对比' : '对比版本'}
              </button>
            )}
            
            {/* Compare Action Bar */}
            {compareMode && (
              <div className="flex items-center justify-between px-2 py-2 bg-purple-50/50 dark:bg-purple-500/5 rounded-lg">
                <span className="text-xs text-purple-600 dark:text-purple-400">
                  已选择 {selectedForCompare.length}/2 个版本
                </span>
                <button
                  onClick={handleExecuteCompare}
                  disabled={!canCompare}
                  className={`text-xs px-3 py-1.5 rounded font-medium transition-colors ${
                    canCompare
                      ? 'bg-purple-600 text-white hover:bg-purple-700'
                      : 'bg-zinc-200 text-zinc-400 cursor-not-allowed dark:bg-white/5 dark:text-zinc-500'
                  }`}
                >
                  开始对比
                </button>
              </div>
            )}
          </div>

          {/* Versions */}
          <div className="max-h-64 overflow-y-auto">
            {versions.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <Clock size={24} className="mx-auto text-zinc-300 dark:text-zinc-600 mb-2" />
                <p className="text-sm text-zinc-400 dark:text-zinc-500">
                  暂无历史版本
                </p>
                <p className="text-xs text-zinc-300 dark:text-zinc-600 mt-1">
                  修改简历后点击"保存当前版本"
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 dark:divide-white/5">
                {versions.map((version, index) => {
                  const isSelected = selectedForCompare.includes(version.id);
                  const canSelect = compareMode && (isSelected || selectedForCompare.length < 2);
                  
                  return (
                    <div
                      key={version.id}
                      className={`px-4 py-3 hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors group ${
                        index === 0 ? 'bg-blue-50/50 dark:bg-blue-500/5' : ''
                      } ${isSelected ? 'ring-1 ring-purple-500/50 bg-purple-50/30 dark:bg-purple-500/10' : ''}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          {editingId === version.id ? (
                            <div className="flex items-center gap-2">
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
                            <>
                              <div className="flex items-center gap-2">
                                {compareMode && (
                                  <button
                                    onClick={() => handleSelectForCompare(version.id)}
                                    disabled={!canSelect && !isSelected}
                                    className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${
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
                                <p className={`text-sm font-medium text-zinc-700 dark:text-zinc-300 truncate ${
                                  isSelected ? 'text-purple-600 dark:text-purple-400' : ''
                                }`}>
                                  {version.summary}
                                </p>
                              </div>
                              <p className="text-xs text-zinc-400 dark:text-zinc-500 mt-0.5 ml-7">
                                {formatDistanceToNow(version.timestamp)}
                              </p>
                            </>
                          )}
                        </div>

                        {/* Actions */}
                        {editingId !== version.id && !compareMode && (
                          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => onRestore(version.id)}
                              title="恢复此版本"
                              className="p-1.5 text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10 rounded transition-colors"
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

                      {/* Restore hint for first item */}
                      {index === 0 && editingId !== version.id && !compareMode && (
                        <p className="text-xs text-blue-500 dark:text-blue-400 mt-1 ml-7">
                          当前版本
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default VersionManager;
