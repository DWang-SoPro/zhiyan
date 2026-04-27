// Holland Career Interest Types (RIASEC Model)
export enum HollandType {
  R = 'R', // 现实型 Realistic
  I = 'I', // 研究型 Investigative
  A = 'A', // 艺术型 Artistic
  S = 'S', // 社会型 Social
  E = 'E', // 企业型 Enterprising
  C = 'C', // 常规型 Conventional
}

export interface HollandTypeInfo {
  type: HollandType;
  labelZh: string;
  labelEn: string;
  description: string;
  typicalCareers: string[];
}

// Holland assessment result
export interface HollandAssessmentResult {
  code: string; // e.g., "AIE"
  types: HollandType[]; // ordered by preference
  interpretations: string[]; // interpretations for each type + combination
}

// Career Value (职业价值观) - 16 values
export type CareerValue =
  | '收入待遇'       // 薪资福利、工作报酬
  | '环境舒适'       // 工作环境、办公氛围
  | '公平公正'       // 分配公平、机会平等
  | '平衡生活'       // 工作与生活平衡
  | '工作稳定'       // 职业安稳、长期发展
  | '持续挑战'       // 持续学习、不断突破
  | '成长发展'       // 晋升空间、成长机会
  | '他人认可'       // 获得表扬、社会地位
  | '人际和谐'       // 同事关系、团队氛围
  | '管理权力'       // 领导管理、决策权力
  | '开拓创造'       // 创新创业、开拓新领域
  | '志趣满足'       // 兴趣爱好、工作乐趣
  | '多样变化'       // 工作多样、变化丰富
  | '独立自主'       // 自主决策、独立工作
  | '助人利他'       // 帮助他人、社会贡献
  | '人际拓展';      // 拓展人脉、社会网络

export interface ValueAssessmentResult {
  selected: CareerValue[]; // length 5, ranked by importance
  interpretations: string[];
}

// Competency Category (5 categories)
export type CompetencyCategory =
  | '战略思维类'   // 逻辑分析、学习能力、创新创造、前瞻规划、信息搜集
  | '执行落地类'   // 成就驱动、责任心强、细节把控、抗压抗挫、执行力强、统筹安排
  | '影响带动类'   // 沟通表达、演讲呈现、说服力、号召力、自信果断
  | '人际关系类'   // 团队协作、同理心、人际和谐、包容开放、乐于助人、信任建立
  | '自我管理类';  // 自律坚持、情绪稳定、目标导向、独立自主、责任感

// Competency item
export interface CompetencyItem {
  id: string;
  name: string;
  category: CompetencyCategory;
}

// Competency assessment result
export interface CompetencyAssessmentResult {
  selected: CompetencyItem[]; // length 5, ranked by importance
  profile: string; // e.g., "思考型", "执行型", "人际型", "领导型"
  interpretations: string[];
}

// Background info for matching
export interface BackgroundInfo {
  school: string;
  grade: string;
  major: string;
  industries: string[]; // max 6
  cities: string[];
  salaryRange: [number, number]; // [min, max] in thousands
  skills: string;
  certifications: string;
}

// Assessment phase enum
export enum AssessmentPhase {
  INTRO = 'INTRO',         // 引导开场
  HOLLAND = 'HOLLAND',     // 霍兰德职业兴趣测评
  VALUES = 'VALUES',      // 职业价值观测评
  COMPETENCY = 'COMPETENCY', // 优势能力盘点
  BACKGROUND = 'BACKGROUND',  // 专业背景信息收集
  REPORT = 'REPORT',        // 生涯规划报告
  GROWTH = 'GROWTH',       // 成长建议
}

// Overall assessment state
export interface AssessmentState {
  phase: AssessmentPhase;
  hollandResult?: HollandAssessmentResult;
  valueResult?: ValueAssessmentResult;
  competencyResult?: CompetencyAssessmentResult;
  background?: BackgroundInfo;
}

// Career recommendation
export interface CareerRecommendation {
  jobTitle: string;
  requirements: string;
  tasks: string;
  matchRationale: string;
  matchScore: number; // 0-100
}

// Growth dimension (六边形雷达图维度)
export enum GrowthDimension {
  DRIVE_MATCH = 'DRIVE_MATCH',       // 职业驱动力匹配度
  KNOWLEDGE_MATCH = 'KNOWLEDGE_MATCH', // 专业知识匹配度
  SKILL_MASTERY = 'SKILL_MASTERY',   // 技能工具掌握度
  CERT_READINESS = 'CERT_READINESS', // 证书资质完备度
  PRACTICE_MATCH = 'PRACTICE_MATCH', // 实践经历匹配度
  STRENGTH_FIT = 'STRENGTH_FIT',     // 优势能力契合度
}

// Radar score for each dimension
export interface RadarScore {
  dimension: GrowthDimension;
  score: number; // 0-10
}

// Growth advice
export interface GrowthAdvice {
  learning: string;          // 学习提升建议
  research: string;          // 课题研究与学术提升
  practice: string;         // 实践锻炼建议
  internship: string;       // 实习方向建议
  longTermPath: string;      // 长期职业路径
  radarScores: RadarScore[];
}

// Complete career assessment report
export interface CareerAssessmentReport {
  holland: HollandAssessmentResult;
  values: ValueAssessmentResult;
  competency: CompetencyAssessmentResult;
  background: BackgroundInfo;
  recommendations: CareerRecommendation[];
  growthAdvice?: GrowthAdvice;
}

export interface CareerPlanningReportData {
  report: CareerRecommendation;
  recommendations?: CareerRecommendation[];
  selectedReportIndex?: number;
  assessmentState: AssessmentState;
  growthAdvice?: GrowthAdvice;
  growthAdviceByJob?: Record<string, GrowthAdvice>;
  generatedAt: string;
}
