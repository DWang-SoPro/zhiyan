import { useState, useEffect, useCallback } from 'react';
import { ResumeData, ResumeVersion } from '../types/resume';

const STORAGE_KEY = 'resume-versions';
const MAX_VERSIONS = 10; // 最多保存的版本数

// 字段差异类型
export interface FieldDiff {
  path: string;
  oldValue: any;
  newValue: any;
  type: 'added' | 'removed' | 'modified';
}

// 版本对比结果
export interface VersionComparisonResult {
  versionA: ResumeVersion;
  versionB: ResumeVersion;
  differences: FieldDiff[];
  hasDifferences: boolean;
  summary: {
    added: number;
    removed: number;
    modified: number;
    total: number;
  };
}

interface UseResumeVersionsReturn {
  versions: ResumeVersion[];
  isLoading: boolean;
  saveVersion: (data: ResumeData, summary?: string) => ResumeVersion;
  deleteVersion: (versionId: string) => void;
  restoreVersion: (versionId: string) => ResumeData | null;
  renameVersion: (versionId: string, newSummary: string) => void;
  clearAllVersions: () => void;
  getVersionById: (versionId: string) => ResumeVersion | undefined;
  compareVersions: (versionAId: string, versionBId: string) => VersionComparisonResult | null;
}

export function useResumeVersions(): UseResumeVersionsReturn {
  const [versions, setVersions] = useState<ResumeVersion[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 从 localStorage 加载版本历史
  useEffect(() => {
    const loadVersions = () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          // 按时间戳降序排列（最新的在前）
          const sorted = parsed.sort((a: ResumeVersion, b: ResumeVersion) => b.timestamp - a.timestamp);
          setVersions(sorted);
        }
      } catch (e) {
        console.error('Failed to load resume versions:', e);
      } finally {
        setIsLoading(false);
      }
    };

    loadVersions();
  }, []);

  // 保存版本列表到 localStorage
  const persistVersions = useCallback((newVersions: ResumeVersion[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newVersions));
    } catch (e) {
      console.error('Failed to save resume versions:', e);
    }
  }, []);

  // 保存当前数据为新版本
  const saveVersion = useCallback((data: ResumeData, summary?: string): ResumeVersion => {
    const newVersion: ResumeVersion = {
      id: `ver_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      resumeData: data,
      summary: summary || generateDefaultSummary(data),
    };

    setVersions(prev => {
      // 限制版本数量，删除最旧的
      const updated = [newVersion, ...prev].slice(0, MAX_VERSIONS);
      persistVersions(updated);
      return updated;
    });

    return newVersion;
  }, [persistVersions]);

  // 删除指定版本
  const deleteVersion = useCallback((versionId: string) => {
    setVersions(prev => {
      const updated = prev.filter(v => v.id !== versionId);
      persistVersions(updated);
      return updated;
    });
  }, [persistVersions]);

  // 恢复指定版本的数据
  const restoreVersion = useCallback((versionId: string): ResumeData | null => {
    const version = versions.find(v => v.id === versionId);
    if (version) {
      return version.resumeData;
    }
    return null;
  }, [versions]);

  // 重命名版本
  const renameVersion = useCallback((versionId: string, newSummary: string) => {
    setVersions(prev => {
      const updated = prev.map(v =>
        v.id === versionId ? { ...v, summary: newSummary } : v
      );
      persistVersions(updated);
      return updated;
    });
  }, [persistVersions]);

  // 清除所有版本
  const clearAllVersions = useCallback(() => {
    setVersions([]);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  // 根据 ID 获取版本
  const getVersionById = useCallback((versionId: string): ResumeVersion | undefined => {
    return versions.find(v => v.id === versionId);
  }, [versions]);

  // 对比两个版本的差异
  const compareVersions = useCallback((versionAId: string, versionBId: string): VersionComparisonResult | null => {
    const versionA = versions.find(v => v.id === versionAId);
    const versionB = versions.find(v => v.id === versionBId);
    
    if (!versionA || !versionB) {
      return null;
    }

    const differences = compareResumeData(versionA.resumeData, versionB.resumeData);
    
    const summary = {
      added: differences.filter(d => d.type === 'added').length,
      removed: differences.filter(d => d.type === 'removed').length,
      modified: differences.filter(d => d.type === 'modified').length,
      total: differences.length,
    };

    return {
      versionA,
      versionB,
      differences,
      hasDifferences: differences.length > 0,
      summary,
    };
  }, [versions]);

  return {
    versions,
    isLoading,
    saveVersion,
    deleteVersion,
    restoreVersion,
    renameVersion,
    clearAllVersions,
    getVersionById,
    compareVersions,
  };
}

// 生成默认版本摘要
function generateDefaultSummary(data: ResumeData): string {
  const date = new Date();
  const timeStr = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  const name = data.personalInfo?.name;
  
  if (name) {
    return `${name} 的简历 (${timeStr})`;
  }
  
  return `自动保存版本 ${timeStr}`;
}

// 深度对比两个简历数据对象，返回差异列表
function compareResumeData(dataA: ResumeData, dataB: ResumeData): FieldDiff[] {
  const differences: FieldDiff[] = [];
  
  // 对比 meta 信息
  compareObjects(dataA.meta, dataB.meta, 'meta', differences);
  
  // 对比 personalInfo
  compareObjects(dataA.personalInfo, dataB.personalInfo, 'personalInfo', differences);
  
  // 对比 summary
  if (dataA.summary !== dataB.summary) {
    differences.push({
      path: 'summary',
      oldValue: dataA.summary,
      newValue: dataB.summary,
      type: dataA.summary === undefined ? 'added' : dataB.summary === undefined ? 'removed' : 'modified',
    });
  }
  
  // 对比 sections
  compareSections(dataA.sections, dataB.sections, differences);
  
  return differences;
}

// 递归对比对象
function compareObjects(objA: any, objB: any, path: string, differences: FieldDiff[]): void {
  if (typeof objA !== 'object' || typeof objB !== 'object' || objA === null || objB === null) {
    if (objA !== objB) {
      differences.push({
        path,
        oldValue: objA,
        newValue: objB,
        type: objA === undefined ? 'added' : objB === undefined ? 'removed' : 'modified',
      });
    }
    return;
  }
  
  const keysA = Object.keys(objA);
  const keysB = Object.keys(objB);
  const allKeys = new Set([...keysA, ...keysB]);
  
  for (const key of allKeys) {
    const newPath = path ? `${path}.${key}` : key;
    const valueA = objA[key];
    const valueB = objB[key];
    
    if (!(key in objA)) {
      differences.push({
        path: newPath,
        oldValue: undefined,
        newValue: valueB,
        type: 'added',
      });
    } else if (!(key in objB)) {
      differences.push({
        path: newPath,
        oldValue: valueA,
        newValue: undefined,
        type: 'removed',
      });
    } else if (Array.isArray(valueA) && Array.isArray(valueB)) {
      // 数组对比特殊处理
      if (JSON.stringify(valueA) !== JSON.stringify(valueB)) {
        differences.push({
          path: newPath,
          oldValue: valueA,
          newValue: valueB,
          type: 'modified',
        });
      }
    } else if (typeof valueA === 'object' && typeof valueB === 'object' && valueA !== null && valueB !== null) {
      compareObjects(valueA, valueB, newPath, differences);
    } else if (valueA !== valueB) {
      differences.push({
        path: newPath,
        oldValue: valueA,
        newValue: valueB,
        type: 'modified',
      });
    }
  }
}

// 对比 sections 数组
function compareSections(sectionsA: any[], sectionsB: any[], differences: FieldDiff[]): void {
  const maxLen = Math.max(sectionsA.length, sectionsB.length);
  
  for (let i = 0; i < maxLen; i++) {
    const sectionA = sectionsA[i];
    const sectionB = sectionsB[i];
    const path = `sections[${i}]`;
    
    if (!sectionA && sectionB) {
      differences.push({
        path,
        oldValue: undefined,
        newValue: sectionB,
        type: 'added',
      });
    } else if (sectionA && !sectionB) {
      differences.push({
        path,
        oldValue: sectionA,
        newValue: undefined,
        type: 'removed',
      });
    } else if (sectionA && sectionB) {
      // 对比 section 的每个字段
      compareObjects(sectionA, sectionB, path, differences);
    }
  }
}

export default useResumeVersions;
