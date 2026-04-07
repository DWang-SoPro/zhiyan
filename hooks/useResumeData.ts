import { useState, useEffect, useCallback, useRef } from 'react';
import { ResumeData, ResumeSection, PersonalInfo, ResumeVersion } from '../types/resume';

const STORAGE_KEY = 'resume-draft';
const SAVE_DEBOUNCE_MS = 2000;

// 默认空简历模板
export const DEFAULT_RESUME_DATA: ResumeData = {
  meta: {
    templateId: 'classic',
    language: 'zh-CN',
    version: 1,
  },
  personalInfo: {
    name: '',
    email: '',
    phone: '',
    location: '',
  },
  summary: '',
  sections: [],
};

interface UseResumeDataReturn {
  data: ResumeData;
  updateSection: (sectionId: string, updates: Partial<ResumeSection>) => void;
  updatePersonalInfo: (info: Partial<PersonalInfo>) => void;
  updateSummary: (summary: string) => void;
  addSection: (section: ResumeSection) => void;
  removeSection: (sectionId: string) => void;
  reorderSections: (sectionIds: string[]) => void;
  setData: (data: ResumeData) => void;
  resetData: () => void;
  loadFromVersion: (version: ResumeVersion) => void;
  updateLanguage: (language: 'zh-CN' | 'en-US') => void;
  isDirty: boolean;
  lastSavedAt: number | null;
}

export function useResumeData(): UseResumeDataReturn {
  // 从 localStorage 初始化数据
  const initializeData = useCallback((): ResumeData => {
    if (typeof window === 'undefined') return DEFAULT_RESUME_DATA;
    
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // 合并保存的数据与默认结构，确保兼容性
        return {
          ...DEFAULT_RESUME_DATA,
          ...parsed,
          meta: { ...DEFAULT_RESUME_DATA.meta, ...parsed.meta },
          personalInfo: { ...DEFAULT_RESUME_DATA.personalInfo, ...parsed.personalInfo },
        };
      }
    } catch (e) {
      console.error('Failed to load resume draft from localStorage:', e);
    }
    return DEFAULT_RESUME_DATA;
  }, []);

  const [data, setDataState] = useState<ResumeData>(initializeData);
  const [isDirty, setIsDirty] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<number | null>(null);
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 自动保存到 localStorage（防抖）
  useEffect(() => {
    if (!isDirty) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        setIsDirty(false);
        setLastSavedAt(Date.now());
      } catch (e) {
        console.error('Failed to save resume draft to localStorage:', e);
      }
    }, SAVE_DEBOUNCE_MS);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [data, isDirty]);

  // 监听版本加载请求（通过自定义事件）
  useEffect(() => {
    const handleLoadVersion = (e: CustomEvent<ResumeVersion>) => {
      if (e.detail?.resumeData) {
        loadFromVersion(e.detail);
      }
    };

    window.addEventListener('resume-load-version', handleLoadVersion as EventListener);
    return () => {
      window.removeEventListener('resume-load-version', handleLoadVersion as EventListener);
    };
  }, []);

  const setData = useCallback((newData: ResumeData) => {
    setDataState(newData);
    setIsDirty(true);
  }, []);

  const updateSection = useCallback((sectionId: string, updates: Partial<ResumeSection>) => {
    setDataState(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.id === sectionId ? { ...section, ...updates } : section
      ),
    }));
    setIsDirty(true);
  }, []);

  const updatePersonalInfo = useCallback((info: Partial<PersonalInfo>) => {
    setDataState(prev => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, ...info },
    }));
    setIsDirty(true);
  }, []);

  const updateSummary = useCallback((summary: string) => {
    setDataState(prev => ({
      ...prev,
      summary,
    }));
    setIsDirty(true);
  }, []);

  const addSection = useCallback((section: ResumeSection) => {
    setDataState(prev => ({
      ...prev,
      sections: [...prev.sections, section],
    }));
    setIsDirty(true);
  }, []);

  const removeSection = useCallback((sectionId: string) => {
    setDataState(prev => ({
      ...prev,
      sections: prev.sections.filter(section => section.id !== sectionId),
    }));
    setIsDirty(true);
  }, []);

  const reorderSections = useCallback((sectionIds: string[]) => {
    setDataState(prev => ({
      ...prev,
      sections: sectionIds
        .map(id => prev.sections.find(s => s.id === id))
        .filter(Boolean) as ResumeSection[],
    }));
    setIsDirty(true);
  }, []);

  const resetData = useCallback(() => {
    setDataState(DEFAULT_RESUME_DATA);
    setIsDirty(true);
    // 立即清除 localStorage
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const loadFromVersion = useCallback((version: ResumeVersion) => {
    if (version?.resumeData) {
      setDataState(version.resumeData);
      setIsDirty(true);
      setLastSavedAt(null);
    }
  }, []);

  const updateLanguage = useCallback((language: 'zh-CN' | 'en-US') => {
    setDataState(prev => ({
      ...prev,
      meta: { ...prev.meta, language },
    }));
    setIsDirty(true);
  }, []);

  return {
    data,
    updateSection,
    updatePersonalInfo,
    updateSummary,
    addSection,
    removeSection,
    reorderSections,
    setData,
    resetData,
    loadFromVersion,
    updateLanguage,
    isDirty,
    lastSavedAt,
  };
}

export default useResumeData;
