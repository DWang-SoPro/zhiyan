import { ResumeScore, ResumeMode } from '../types/resume';

export interface AnalyticsData {
  featureUsage: {
    generate: number;
    optimize: number;
    diagnose: number;
  };
  averageScores: {
    timestamp: number;
    scores: ResumeScore;
  }[];
  templateDistribution: Record<string, number>;
  modePreference: {
    copilot: number;
    autopilot: number;
  };
  exportFormatDistribution: {
    pdf: number;
    docx: number;
  };
}

const STORAGE_KEY = 'resume_analytics_data';

const getInitialData = (): AnalyticsData => ({
  featureUsage: { generate: 0, optimize: 0, diagnose: 0 },
  averageScores: [],
  templateDistribution: {},
  modePreference: { copilot: 0, autopilot: 0 },
  exportFormatDistribution: { pdf: 0, docx: 0 }
});

const loadData = (): AnalyticsData => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : getInitialData();
  } catch (e) {
    console.error('Failed to load analytics data', e);
    return getInitialData();
  }
};

const saveData = (data: AnalyticsData) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Failed to save analytics data', e);
  }
};

export const trackFeatureUse = (feature: 'generate' | 'optimize' | 'diagnose') => {
  const data = loadData();
  data.featureUsage[feature]++;
  saveData(data);
};

export const trackScore = (scores: ResumeScore) => {
  const data = loadData();
  data.averageScores.push({
    timestamp: Date.now(),
    scores
  });
  // Keep last 100 scores to avoid bloat
  if (data.averageScores.length > 100) {
    data.averageScores.shift();
  }
  saveData(data);
};

export const trackTemplateUse = (templateId: string) => {
  const data = loadData();
  if (!data.templateDistribution[templateId]) {
    data.templateDistribution[templateId] = 0;
  }
  data.templateDistribution[templateId]++;
  saveData(data);
};

export const trackModeSwitch = (mode: ResumeMode) => {
  const data = loadData();
  data.modePreference[mode]++;
  saveData(data);
};

export const trackExport = (format: 'pdf' | 'docx') => {
  const data = loadData();
  data.exportFormatDistribution[format]++;
  saveData(data);
};

export const getAnalyticsData = (): AnalyticsData => {
  return loadData();
};
