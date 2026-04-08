import { ResumeData, ResumeVersion } from '../types/resume';

const VERSIONS_STORAGE_KEY = 'resume-versions-v2';
const MAX_VERSIONS = 20; // 最大版本数限制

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

/**
 * Save a new version to localStorage
 * @param data Resume data to save
 * @param summary Optional custom summary for the version
 * @returns The saved version object
 */
export function saveVersion(data: ResumeData, summary?: string): ResumeVersion {
  const versions = getVersions();
  
  const newVersion: ResumeVersion = {
    id: `ver_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    resumeData: data,
    summary: summary || generateDefaultSummary(data),
  };

  // Add new version at the beginning and limit to MAX_VERSIONS (FIFO eviction)
  const updated = [newVersion, ...versions].slice(0, MAX_VERSIONS);
  persistVersions(updated);

  return newVersion;
}

/**
 * Get all stored versions from localStorage
 * @returns Array of versions sorted by timestamp (newest first)
 */
export function getVersions(): ResumeVersion[] {
  try {
    const saved = localStorage.getItem(VERSIONS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // 按时间戳降序排列（最新的在前）
      return parsed.sort((a: ResumeVersion, b: ResumeVersion) => b.timestamp - a.timestamp);
    }
  } catch (e) {
    console.error('Failed to load resume versions:', e);
  }
  return [];
}

/**
 * Restore a specific version by ID
 * @param versionId The ID of the version to restore
 * @returns The resume data from the version, or null if not found
 */
export function restoreVersion(versionId: string): ResumeData | null {
  const versions = getVersions();
  const version = versions.find(v => v.id === versionId);
  if (version) {
    return version.resumeData;
  }
  return null;
}

/**
 * Compare two versions and return their differences
 * @param versionAId First version ID
 * @param versionBId Second version ID
 * @returns Comparison result or null if versions not found
 */
export function compareVersions(versionAId: string, versionBId: string): VersionComparisonResult | null {
  const versions = getVersions();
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
}

/**
 * Delete a specific version by ID
 * @param versionId The ID of the version to delete
 */
export function deleteVersion(versionId: string): void {
  const versions = getVersions();
  const updated = versions.filter(v => v.id !== versionId);
  persistVersions(updated);
}

/**
 * Rename a version by ID
 * @param versionId The ID of the version to rename
 * @param newSummary The new summary/name for the version
 */
export function renameVersion(versionId: string, newSummary: string): void {
  const versions = getVersions();
  const updated = versions.map(v =>
    v.id === versionId ? { ...v, summary: newSummary } : v
  );
  persistVersions(updated);
}

/**
 * Clear all stored versions
 */
export function clearAllVersions(): void {
  localStorage.removeItem(VERSIONS_STORAGE_KEY);
}

/**
 * Get version count
 * @returns Number of stored versions
 */
export function getVersionCount(): number {
  return getVersions().length;
}

/**
 * Check if max versions limit is reached
 * @returns true if at max capacity
 */
export function isMaxVersionsReached(): boolean {
  return getVersionCount() >= MAX_VERSIONS;
}

// ============ Private Helper Functions ============

/**
 * Persist versions to localStorage
 */
function persistVersions(versions: ResumeVersion[]): void {
  try {
    localStorage.setItem(VERSIONS_STORAGE_KEY, JSON.stringify(versions));
  } catch (e) {
    console.error('Failed to save resume versions:', e);
  }
}

/**
 * Generate a default summary for a version
 */
function generateDefaultSummary(data: ResumeData): string {
  const date = new Date();
  const timeStr = date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
  const name = data.personalInfo?.name;
  
  if (name) {
    return `${name} 的简历 (${timeStr})`;
  }
  
  return `自动保存版本 ${timeStr}`;
}

/**
 * Deep compare two resume data objects
 */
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

/**
 * Recursively compare objects
 */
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

/**
 * Compare sections arrays
 */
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

// Default export
export default {
  saveVersion,
  getVersions,
  restoreVersion,
  compareVersions,
  deleteVersion,
  renameVersion,
  clearAllVersions,
  getVersionCount,
  isMaxVersionsReached,
};
