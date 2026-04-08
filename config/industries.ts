/**
 * Industry-specific configuration for resume templates and prompt strategies
 * 行业特定配置：简历模板和提示词策略
 */

import { TemplateId } from '../components/templates';

export interface IndustryConfig {
  /** Unique industry identifier */
  id: string;
  /** Display name in Chinese */
  name: string;
  /** Display name in English */
  nameEn: string;
  /** Template IDs recommended for this industry */
  recommendedTemplates: TemplateId[];
  /** Key skills typically required in this industry */
  keySkills: string[];
  /** Typical role titles in this industry (for auto-detection) */
  typicalRoles: string[];
  /** Industry-specific context for AI prompts */
  promptContext: string;
  /** Keywords for auto-detection from job descriptions */
  detectionKeywords: string[];
}

// ============ 预定义行业配置 ============

export const INDUSTRIES: Record<string, IndustryConfig> = {
  technology: {
    id: 'technology',
    name: '科技',
    nameEn: 'Technology',
    recommendedTemplates: ['modern', 'twocolumn'],
    keySkills: [
      '编程开发',
      '系统架构',
      '数据分析',
      '人工智能',
      '产品设计',
      '敏捷开发',
      '技术管理',
      '云服务',
      'DevOps',
      '前后端开发',
    ],
    typicalRoles: [
      '前端开发工程师',
      '后端开发工程师',
      '全栈工程师',
      '算法工程师',
      '数据分析师',
      '产品经理',
      'UI/UX设计师',
      '测试工程师',
      '运维工程师',
      '技术经理',
      '架构师',
      'DevOps工程师',
      'AI工程师',
      '机器学习工程师',
      '数据科学家',
      '移动开发工程师',
      'iOS开发',
      'Android开发',
      '区块链开发',
      '网络安全工程师',
      '数据库管理员',
      '系统管理员',
      '技术支持',
      'IT项目经理',
      '软件工程师',
      'Java开发',
      'Python开发',
      'Go开发',
      'C++开发',
    ],
    promptContext: `
【科技行业背景】
你正在帮助用户准备科技行业的简历。这个行业注重：
- 技术栈的广度和深度
- 项目成果的可量化指标（性能提升%、用户增长、代码质量等）
- 开源贡献和技术影响力
- 持续学习和技术敏锐度
- 敏捷开发和团队协作能力

在优化简历时，请：
1. 强调技术关键词，便于ATS系统识别
2. 使用量化的技术成果（如"优化API响应时间减少40%"）
3. 突出解决复杂技术问题的能力
4. 提及相关技术认证（如有）
5. 注意技术栈与目标岗位的匹配度
    `.trim(),
    detectionKeywords: [
      '开发', '工程师', '程序员', '技术', '算法', '数据', '产品', '设计',
      '架构', '运维', '测试', '前端', '后端', '全栈', 'AI', '人工智能',
      '机器学习', '云计算', '区块链', '网络安全', '数据库', '系统',
      'DevOps', '敏捷', '软件', '代码', '编程', 'Java', 'Python', 'Go',
      'React', 'Vue', 'Node.js', 'iOS', 'Android', '移动开发',
    ],
  },

  finance: {
    id: 'finance',
    name: '金融',
    nameEn: 'Finance',
    recommendedTemplates: ['classic', 'modern'],
    keySkills: [
      '财务分析',
      '投资研究',
      '风险管理',
      '合规监管',
      '资产评估',
      '财务报表',
      '估值建模',
      '行业研究',
      '金融建模',
      '数据分析',
    ],
    typicalRoles: [
      '投资经理',
      '分析师',
      '风控专员',
      '客户经理',
      '理财顾问',
      '投行经理',
      '基金经理',
      '交易员',
      '信贷经理',
      '审计师',
      '会计师',
      '财务经理',
      '税务顾问',
      '保险顾问',
      '精算师',
      '合规专员',
      '资产评估师',
      '证券分析师',
      '研究员',
      '银行客户经理',
      '信贷分析师',
      '风险经理',
      '财富管理师',
      '金融产品经理',
    ],
    promptContext: `
【金融行业背景】
你正在帮助用户准备金融行业的简历。这个行业注重：
- 专业资质（CFA、CPA、FRM、证券/基金从业资格等）
- 数据分析能力和财务建模技能
- 风险意识和合规意识
- 对市场的敏锐洞察
- 客户资源和业务拓展能力

在优化简历时，请：
1. 突出相关金融资质证书
2. 强调量化的业绩指标（管理资产规模、收益率、客户数量等）
3. 展示对金融产品和市场的深入理解
4. 体现风险控制和合规意识
5. 注意行业术语的准确使用
    `.trim(),
    detectionKeywords: [
      '金融', '投资', '银行', '证券', '基金', '保险', '信托', '理财',
      '财务', '会计', '审计', '税务', '风控', '合规', '信贷', '资产管理',
      '分析师', '交易员', '基金经理', '投行', '精算', '财富管理',
      'CFA', 'CPA', 'FRM', '证券从业', '基金从业', '银行从业',
    ],
  },

  healthcare: {
    id: 'healthcare',
    name: '医疗',
    nameEn: 'Healthcare',
    recommendedTemplates: ['classic', 'academic'],
    keySkills: [
      '临床诊疗',
      '医学研究',
      '病患护理',
      '医疗设备',
      '医药知识',
      '科研能力',
      '数据分析',
      '医学影像',
      '实验室技术',
      '公共卫生',
    ],
    typicalRoles: [
      '医生',
      '护士',
      '药剂师',
      '医学研究员',
      '临床专员',
      '医疗器械销售',
      '医药代表',
      '医学编辑',
      '健康管理师',
      '医学检验师',
      '影像技师',
      '康复治疗师',
      '营养师',
      '心理咨询师',
      '公共卫生专员',
      '临床试验协调员',
      '医学顾问',
      '医院管理',
      '护理主管',
      '科室主任',
    ],
    promptContext: `
【医疗行业背景】
你正在帮助用户准备医疗行业的简历。这个行业注重：
- 专业资质和执业证书
- 临床经验和专业技能
- 科研能力和学术成果
- 医患沟通和人文关怀
- 持续医学教育和专业发展

在优化简历时，请：
1. 突出专业资质（医师资格证、护士执业证等）
2. 强调临床实践经验和专业擅长领域
3. 展示科研成果（论文、课题、专利等）
4. 体现继续教育和专业培训经历
5. 注意医学术语的规范使用
    `.trim(),
    detectionKeywords: [
      '医生', '护士', '医院', '临床', '医学', '医疗', '医药', '药剂',
      '诊疗', '病患', '护理', '健康管理', '公共卫生', '医学研究',
      '医疗器械', '医药代表', '康复治疗', '营养师', '心理咨询',
      '医师资格', '护士执业', '临床试验', '医学检验', '影像',
    ],
  },

  education: {
    id: 'education',
    name: '教育',
    nameEn: 'Education',
    recommendedTemplates: ['academic', 'classic'],
    keySkills: [
      '课程设计',
      '教学实施',
      '学生管理',
      '教育研究',
      '教材编写',
      '培训交付',
      '课程研发',
      '教育技术',
      '评估考核',
      '教务管理',
    ],
    typicalRoles: [
      '教师',
      '讲师',
      '教授',
      '培训师',
      '教研员',
      '教务管理',
      '课程顾问',
      '教育产品经理',
      '班主任',
      '辅导员',
      '校长',
      '教学主管',
      '教育咨询师',
      '早教老师',
      '学科主管',
      '教育技术专员',
      '在线教师',
      '家教',
      '留学顾问',
      '职业规划师',
    ],
    promptContext: `
【教育行业背景】
你正在帮助用户准备教育行业的简历。这个行业注重：
- 教学经验和教育成果
- 学生管理和沟通能力
- 课程设计和创新能力
- 教育研究和学术贡献
- 教育技术应用能力

在优化简历时，请：
1. 突出教师资格证和相关教学资质
2. 强调教学成果（学生成绩提升、升学率等）
3. 展示课程研发和教材编写经验
4. 体现教育技术的应用能力
5. 注意教育理念和教学方法的表述
    `.trim(),
    detectionKeywords: [
      '教师', '讲师', '教授', '培训师', '教育', '教学', '课程',
      '学校', '学生', '培训', '教研', '教务', '班主任', '辅导',
      '教师资格证', '学科', '早教', '留学', '教育咨询', '家教',
      '在线教育', '教育技术', '教材', '课程设计', '教学管理',
    ],
  },

  marketing: {
    id: 'marketing',
    name: '市场营销',
    nameEn: 'Marketing',
    recommendedTemplates: ['modern', 'twocolumn'],
    keySkills: [
      '品牌推广',
      '数字营销',
      '内容创作',
      '社交媒体',
      '市场分析',
      '用户增长',
      '广告投放',
      '活动策划',
      '公关传播',
      '销售支持',
    ],
    typicalRoles: [
      '市场经理',
      '品牌经理',
      '营销专员',
      '数字营销经理',
      '内容运营',
      '社交媒体运营',
      '增长黑客',
      '市场分析师',
      '公关经理',
      '活动策划',
      '销售经理',
      '渠道经理',
      '商务拓展',
      '客户经理',
      '电商运营',
      'SEO/SEM专员',
      '新媒体运营',
      '文案策划',
      '创意总监',
      '媒介经理',
    ],
    promptContext: `
【市场营销行业背景】
你正在帮助用户准备市场营销行业的简历。这个行业注重：
- 创意能力和市场洞察力
- 数据驱动的营销决策
- 多渠道整合营销能力
- 品牌建设和传播经验
- 用户增长和转化优化

在优化简历时，请：
1. 突出可量化的营销成果（ROI、转化率、用户增长等）
2. 强调成功营销案例和创意亮点
3. 展示对不同营销渠道的理解
4. 体现数据分析和市场研究能力
5. 注意品牌语言和市场敏感度
    `.trim(),
    detectionKeywords: [
      '市场', '营销', '品牌', '推广', '运营', '销售', '商务',
      '广告', '公关', '策划', '新媒体', '社交媒体', '内容',
      '增长', '用户', '渠道', '电商', 'SEO', 'SEM', '投放',
      '创意', '媒介', '文案', '活动', '客户', '转化', 'ROI',
    ],
  },

  // 额外行业：制造业
  manufacturing: {
    id: 'manufacturing',
    name: '制造业',
    nameEn: 'Manufacturing',
    recommendedTemplates: ['classic', 'modern'],
    keySkills: [
      '生产管理',
      '质量控制',
      '供应链管理',
      '工艺流程',
      '设备维护',
      '成本控制',
      '安全管理',
      '精益生产',
      '项目管理',
      '工程技术',
    ],
    typicalRoles: [
      '生产经理',
      '质量工程师',
      '工艺工程师',
      '设备工程师',
      '供应链经理',
      '采购经理',
      '仓库管理',
      '车间主管',
      '技术工人',
      '产品经理（制造）',
      '工业工程师',
      '制造工程师',
      '质检员',
      '班组长',
      '物流专员',
      '计划专员',
      '机械工程师',
      '电气工程师',
      '自动化工程师',
    ],
    promptContext: `
【制造业背景】
你正在帮助用户准备制造业的简历。这个行业注重：
- 生产效率和质量管控能力
- 工艺流程优化经验
- 设备维护和安全生产知识
- 成本控制和精益生产实践
- 供应链协同和库存管理

在优化简历时，请：
1. 突出生产效率提升和成本节约的成果
2. 强调质量管理和工艺改进经验
3. 展示安全生产和合规记录
4. 体现精益生产和持续改进理念
5. 注意技术术语和行业标准的准确使用
    `.trim(),
    detectionKeywords: [
      '制造', '生产', '工艺', '质量', '设备', '供应链', '采购',
      '工程', '技术', '车间', '工厂', '机械', '电气', '自动化',
      '工业', '质检', '仓库', '物流', '精益', '安全', '维护',
    ],
  },
};

// ============ 行业工具函数 ============

/**
 * Get all industry configurations as an array
 */
export function getAllIndustries(): IndustryConfig[] {
  return Object.values(INDUSTRIES);
}

/**
 * Get industry configuration by ID
 */
export function getIndustryById(id: string): IndustryConfig | undefined {
  return INDUSTRIES[id];
}

/**
 * Auto-detect industry based on job title/position
 * Returns the best matching industry or undefined if no match
 */
export function detectIndustry(position: string): IndustryConfig | undefined {
  if (!position || typeof position !== 'string') {
    return undefined;
  }

  const normalizedPosition = position.toLowerCase().trim();
  
  // Calculate match score for each industry
  const scores: { industry: IndustryConfig; score: number }[] = [];

  for (const industry of Object.values(INDUSTRIES)) {
    let score = 0;
    
    // Check typical roles (exact match = highest score)
    for (const role of industry.typicalRoles) {
      const normalizedRole = role.toLowerCase();
      if (normalizedPosition === normalizedRole) {
        score += 100; // Exact match
      } else if (normalizedRole.includes(normalizedPosition)) {
        score += 50; // Position is subset of role
      } else if (normalizedPosition.includes(normalizedRole)) {
        score += 40; // Role is subset of position
      } else {
        // Check for keyword matches
        const roleKeywords = normalizedRole.split(/[\s\-/]+/);
        const positionKeywords = normalizedPosition.split(/[\s\-/]+/);
        
        for (const rk of roleKeywords) {
          if (rk.length > 1 && positionKeywords.some(pk => pk.includes(rk) || rk.includes(pk))) {
            score += 15;
          }
        }
      }
    }

    // Check detection keywords
    for (const keyword of industry.detectionKeywords) {
      if (normalizedPosition.includes(keyword.toLowerCase())) {
        score += 20;
      }
    }

    if (score > 0) {
      scores.push({ industry, score });
    }
  }

  // Sort by score descending and return the best match
  scores.sort((a, b) => b.score - a.score);
  
  // Only return if we have a reasonable match (score >= 20)
  if (scores.length > 0 && scores[0].score >= 20) {
    return scores[0].industry;
  }

  return undefined;
}

/**
 * Get recommended templates for a specific industry
 */
export function getRecommendedTemplatesForIndustry(industryId: string): TemplateId[] {
  const industry = INDUSTRIES[industryId];
  return industry?.recommendedTemplates || [];
}

/**
 * Get industry-specific prompt context
 */
export function getIndustryPromptContext(industryId: string): string {
  const industry = INDUSTRIES[industryId];
  return industry?.promptContext || '';
}

/**
 * Get industry name by ID (supports both zh and en)
 */
export function getIndustryName(industryId: string, language: 'zh' | 'en' = 'zh'): string {
  const industry = INDUSTRIES[industryId];
  if (!industry) return industryId;
  return language === 'en' ? industry.nameEn : industry.name;
}

/**
 * Check if an industry exists
 */
export function isValidIndustry(industryId: string): boolean {
  return industryId in INDUSTRIES;
}

// Default industry to use when no match is found
export const DEFAULT_INDUSTRY_ID = 'technology';
