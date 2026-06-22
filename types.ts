
export enum AgentId {
  CAREER_PLANNER = 'career_planner',
  RESUME_COACH = 'resume_coach',
  JOB_MATCHER = 'job_matcher',
  TREEHOLE_LISTENER = 'treehole_listener',
  RESUME_GENERATOR = 'resume_generator',
  RESUME_OPTIMIZER = 'resume_optimizer',
  RESUME_DIAGNOSTICIAN = 'resume_diagnostician',
}

export interface Agent {
  id: AgentId;
  name: string;
  description: string;
  systemPrompt: string;
  iconName: string; // Mapping to Lucide icon
  themeColor: string;
}

export type Role = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  agentId?: AgentId; // Which agent generated this message
  timestamp: number;
  suggestions?: string[]; // Contextual suggestions specific to this message
  suggestion?: string; // Single suggestion for resume optimization
  autoApplied?: boolean; // Whether suggestion was auto-applied
}

export interface ChatSession {
  id: string;
  messages: ChatMessage[];
  activeAgentId: AgentId;
}

// 5-Factor Radar Dimensions
export interface RadarDimensions {
  experience: number; // 经验 0-100
  ability: number;    // 能力 0-100
  education: number;  // 学历 0-100
  personality: number;// 性格/软技能 0-100
  interest: number;   // 兴趣匹配 0-100
}

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  tags: string[];
  matchScore: number; // 0-100
  description?: string; // Full description
  analysis?: string; // AI generated analysis based on resume
  jargonList?: string[]; // List of detected slang words
  link?: string; // Real job link
  
  // New: Radar Chart Data
  radarData?: {
    requirements: RadarDimensions; // 岗位要求的五维图
    userMatch: RadarDimensions;    // 用户在五维上的得分
    weights: RadarDimensions;      // 该岗位看重哪些维度的权重 (0.0 - 1.0)
  };
}

// Resume Types
export interface ResumeState {
  latexSource: string;
  version: number;
  isCompiling: boolean;
  pdfUrl?: string; // Mock URL for preview
  targetRole?: string; // User defined target role
}

// MindMap Types
// Updated: Supports specific career path node types
export interface MindMapNode {
  id: string;
  label: string;
  // root: 用户当前状态
  // current_role: 现在能投递的岗位
  // future_role: 5-10年规划的目标
  // action: 具体提升动作 (看书/考证/实习)
  type: 'root' | 'current_role' | 'future_role' | 'action'; 
  x: number;
  y: number;
  description?: string; // Optional detailed tip
}

export interface MindMapEdge {
  id: string;
  source: string;
  target: string;
  label?: string; // Optional edge label (e.g. "1-3年")
}

export interface MindMapData {
  nodes: MindMapNode[];
  edges: MindMapEdge[];
}

// User Profile
export interface UserProfile {
  name?: string;
  gender?: string;
  birthDate?: string;
  education?: string;
  school?: string;
  major?: string;
  mbti?: string;
  careerGoal?: string;
  skills?: string[];
}

export interface BackendResponse {
  reply: string;
  suggestions: string[];
  searchParams?: { location: string; role: string }; // New: specific search command
  personaTags?: string[]; // New: updated user persona tags
  error?: string;
}

// Resume Mode Types
export type { ResumeMode } from './types/resume';

// Career Assessment Types
export type {
  HollandType,
  HollandTypeInfo,
  HollandAssessmentResult,
  CareerValue,
  ValueAssessmentResult,
  CompetencyCategory,
  CompetencyItem,
  CompetencyAssessmentResult,
  BackgroundInfo,
  AssessmentPhase,
  AssessmentState,
  CareerRecommendation,
  GrowthDimension,
  RadarScore,
  GrowthAdvice,
  CareerAssessmentReport,
} from './types/careerAssessment';
