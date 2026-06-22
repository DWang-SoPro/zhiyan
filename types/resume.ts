// Core resume data structure
export interface ResumeData {
  meta: ResumeMeta;
  personalInfo: PersonalInfo;
  summary?: string;
  sections: ResumeSection[];
  _originalSummary?: string; // Original summary before modification (for export preservation)
}

export interface ResumeMeta {
  templateId: string;
  language: 'zh-CN' | 'en-US';
  version: number;
  targetPosition?: string;
  targetIndustry?: string;
}

export interface PersonalInfo {
  name: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  portfolio?: string;
}

export interface ResumeSection {
  id: string;
  type: 'education' | 'experience' | 'projects' | 'skills' | 'awards' | 'volunteer' | 'summary';
  title: string;
  items: ResumeItem[];
}

export interface ResumeItem {
  id: string;
  title: string;
  subtitle?: string;
  dateRange?: string;
  location?: string;
  gpa?: string;
  courses?: string;
  description?: string;
  bullets: ResumeBullet[];
  _originalTitle?: string; // Original title before modification (for export preservation)
}

export interface ResumeBullet {
  id: string;
  raw: string;           // Current text (may be AI-optimized)
  rewritten?: string;    // STAR/XYZ rewritten version
  metrics?: string[];    // Quantified data extracted
  _originalRaw?: string; // Original text before any modification (for export preservation)
}

// Five-dimension scoring system
export interface ResumeScore {
  ats: number;           // 25% - ATS compatibility
  content: number;       // 25% - Content impact
  jobMatch: number;      // 20% - Job matching
  structure: number;     // 15% - Structure & layout
  language: number;      // 15% - Language quality
  overall: number;       // Weighted average
}

// Diagnosis results
export interface DiagnosisResult {
  overallScore: number;
  radarData: RadarDimension[];
  skillGap: SkillAnalysis;
  experienceCorrelation: ExperienceMatchItem[];
  priorityImprovements: string[];
}

export interface RadarDimension {
  name: string;
  required: number;
  actual: number;
}

export interface SkillAnalysis {
  matched: Skill[];
  weak: Skill[];
  missing: Skill[];
}

export interface Skill {
  name: string;
  suggestion?: string;
}

export interface ExperienceMatchItem {
  requirement: string;
  experiences: string[];
  matchScore: number;
  suggestion: string;
}

// File parsing result
export interface ParsedResumeResult {
  success: boolean;
  rawText: string;
  structuredData?: ResumeData;
  error?: string;
}

// Mode and feature types
export type ResumeMode = 'copilot' | 'autopilot';
export type ResumeFeature = 'generate' | 'optimize' | 'diagnose';

// Optimization suggestion
export interface OptimizationSuggestion {
  id: string;
  priority: 'high' | 'medium' | 'low';
  section: string;
  sectionId?: string;
  itemIndex: number;
  bulletIndex?: number;
  original: string;
  suggested: string;
  reason: string;
  rewriteStatus?: 'pending' | 'ready' | 'error';
  errorMessage?: string;
}

// Modification log entry
export interface ModificationLogEntry {
  id: string;
  timestamp: number;
  section: string;
  description: string;
  original?: string;
  modified: string;
  undone: boolean;
}

// Version management
export interface ResumeVersion {
  id: string;
  timestamp: number;
  resumeData: ResumeData;
  summary: string;
}

// Template configuration
export interface TemplateConfig {
  id: string;
  name: string;
  description: string;
  thumbnail?: string;
  primaryColor?: string;
}
