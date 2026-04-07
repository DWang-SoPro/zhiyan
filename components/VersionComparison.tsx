import React from 'react';
import { X, ArrowLeft, ArrowRight, Plus, Minus, Edit3, GitCompare } from 'lucide-react';
import { VersionComparisonResult, FieldDiff } from '../hooks/useResumeVersions';
import { formatDateTime } from '../utils/date';

interface VersionComparisonProps {
  comparison: VersionComparisonResult;
  onClose: () => void;
}

export const VersionComparison: React.FC<VersionComparisonProps> = ({
  comparison,
  onClose,
}) => {
  const { versionA, versionB, differences, summary, hasDifferences } = comparison;

  // 按路径分组差异
  const groupedDiffs = groupDifferencesByPath(differences);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden border border-zinc-200 dark:border-white/10">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 dark:border-white/10 bg-gradient-to-r from-blue-50/50 to-indigo-50/50 dark:from-blue-500/5 dark:to-indigo-500/5">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-500/20 rounded-xl">
              <GitCompare size={20} className="text-blue-600 dark:text-blue-400" />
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
        <div className="flex items-center gap-4 px-6 py-3 bg-zinc-50/50 dark:bg-white/5 border-b border-zinc-200 dark:border-white/10">
          <StatBadge count={summary.added} label="新增" color="green" icon={Plus} />
          <StatBadge count={summary.removed} label="删除" color="red" icon={Minus} />
          <StatBadge count={summary.modified} label="修改" color="amber" icon={Edit3} />
        </div>

        {/* Version Headers */}
        <div className="grid grid-cols-2 gap-4 px-6 py-3 bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-200 dark:border-white/10">
          <VersionHeader version={versionA} label="版本 A" side="left" />
          <VersionHeader version={versionB} label="版本 B" side="right" />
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
              {Object.entries(groupedDiffs).map(([category, diffs]) => (
                <DiffCategory key={category} category={category} diffs={diffs} />
              ))}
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

// 统计徽章组件
const StatBadge: React.FC<{
  count: number;
  label: string;
  color: 'green' | 'red' | 'amber';
  icon: React.ElementType;
}> = ({ count, label, color, icon: Icon }) => {
  const colorClasses = {
    green: 'bg-green-100 text-green-700 dark:bg-green-500/20 dark:text-green-400',
    red: 'bg-red-100 text-red-700 dark:bg-red-500/20 dark:text-red-400',
    amber: 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400',
  };

  if (count === 0) return null;

  return (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${colorClasses[color]}`}>
      <Icon size={12} />
      <span>{count} {label}</span>
    </div>
  );
};

// 版本头部组件
const VersionHeader: React.FC<{
  version: { summary: string; timestamp: number };
  label: string;
  side: 'left' | 'right';
}> = ({ version, label, side }) => {
  return (
    <div className={`flex items-center gap-3 ${side === 'right' ? 'flex-row-reverse' : ''}`}>
      <div className={`flex-1 ${side === 'right' ? 'text-right' : ''}`}>
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 truncate">
          {version.summary}
        </p>
        <p className="text-xs text-zinc-400 dark:text-zinc-500">
          {formatDateTime(version.timestamp)}
        </p>
      </div>
      <div className={`flex items-center gap-1 text-xs ${
        side === 'left' ? 'text-blue-600 dark:text-blue-400' : 'text-purple-600 dark:text-purple-400'
      }`}>
        {side === 'left' ? <ArrowLeft size={14} /> : <ArrowRight size={14} />}
        <span className="font-medium">{label}</span>
      </div>
    </div>
  );
};

// 差异分类组件
const DiffCategory: React.FC<{
  category: string;
  diffs: FieldDiff[];
}> = ({ category, diffs }) => {
  const categoryLabels: Record<string, string> = {
    meta: '元信息',
    personalInfo: '个人信息',
    summary: '个人简介',
    sections: '经历与技能',
  };

  const categoryColors: Record<string, string> = {
    meta: 'bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300',
    personalInfo: 'bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
    summary: 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300',
    sections: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300',
  };

  const displayCategory = category.split('.')[0];
  const label = categoryLabels[displayCategory] || category;
  const colorClass = categoryColors[displayCategory] || 'bg-zinc-100 text-zinc-700 dark:bg-white/10 dark:text-zinc-300';

  return (
    <div className="border border-zinc-200 dark:border-white/10 rounded-xl overflow-hidden">
      <div className={`px-4 py-2 ${colorClass} text-xs font-semibold uppercase tracking-wider`}>
        {label}
        <span className="ml-2 opacity-60">({diffs.length})</span>
      </div>
      <div className="divide-y divide-zinc-100 dark:divide-white/5">
        {diffs.map((diff, index) => (
          <DiffRow key={index} diff={diff} />
        ))}
      </div>
    </div>
  );
};

// 差异行组件
const DiffRow: React.FC<{ diff: FieldDiff }> = ({ diff }) => {
  const typeLabels = {
    added: { text: '新增', color: 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-500/10' },
    removed: { text: '删除', color: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-500/10' },
    modified: { text: '修改', color: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-500/10' },
  };

  const typeInfo = typeLabels[diff.type];
  const displayPath = formatPath(diff.path);

  return (
    <div className="px-4 py-3 hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors">
      <div className="flex items-center gap-3 mb-2">
        <span className={`text-[10px] px-2 py-0.5 rounded font-medium ${typeInfo.color}`}>
          {typeInfo.text}
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400 font-mono">
          {displayPath}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <DiffValue value={diff.oldValue} label="原值" type="old" />
        <DiffValue value={diff.newValue} label="新值" type="new" />
      </div>
    </div>
  );
};

// 差异值组件
const DiffValue: React.FC<{
  value: any;
  label: string;
  type: 'old' | 'new';
}> = ({ value, label, type }) => {
  const isEmpty = value === undefined || value === null || value === '';
  const bgColor = type === 'old' 
    ? 'bg-red-50/50 dark:bg-red-500/5' 
    : 'bg-green-50/50 dark:bg-green-500/5';

  return (
    <div className={`px-3 py-2 rounded-lg ${bgColor} ${isEmpty ? 'opacity-50' : ''}`}>
      <span className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
        {label}
      </span>
      <div className="text-sm text-zinc-700 dark:text-zinc-300 mt-1 break-all">
        {isEmpty ? (
          <span className="text-zinc-300 dark:text-zinc-600 italic">(空)</span>
        ) : typeof value === 'object' ? (
          <pre className="text-xs overflow-auto max-h-24 bg-white dark:bg-black/20 p-2 rounded">
            {JSON.stringify(value, null, 2)}
          </pre>
        ) : (
          String(value)
        )}
      </div>
    </div>
  );
};

// 辅助函数：按路径分组差异
function groupDifferencesByPath(diffs: FieldDiff[]): Record<string, FieldDiff[]> {
  const groups: Record<string, FieldDiff[]> = {};
  
  for (const diff of diffs) {
    const category = diff.path.split('.')[0] || 'other';
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(diff);
  }
  
  // 按特定顺序排序
  const order = ['meta', 'personalInfo', 'summary', 'sections'];
  const sortedGroups: Record<string, FieldDiff[]> = {};
  
  for (const key of order) {
    if (groups[key]) {
      sortedGroups[key] = groups[key];
    }
  }
  
  // 添加其他类别
  for (const [key, value] of Object.entries(groups)) {
    if (!order.includes(key)) {
      sortedGroups[key] = value;
    }
  }
  
  return sortedGroups;
}

// 格式化路径显示
function formatPath(path: string): string {
  return path
    .replace(/\[(\d+)\]/g, '[$1]')
    .replace(/\./g, ' › ');
}

export default VersionComparison;
