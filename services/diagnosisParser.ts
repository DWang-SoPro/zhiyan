import { DiagnosisResult, RadarDimension, SkillAnalysis, ExperienceMatchItem, Skill } from '../types/resume';

export function parseDiagnosisResult(text: string): DiagnosisResult {
  // Extract overall score using regex
  const scoreMatch = text.match(/(\d{1,3})(?:分|\/100)/);
  const overallScore = scoreMatch ? Math.min(parseInt(scoreMatch[1], 10), 100) : 75;

  // Extract priority improvements
  const priorityImprovements: string[] = [];
  const improvementsSection = text.match(/(?:改进建议|优化建议|优先改进|建议优化)([\s\S]*?)(?:\n\n#|$)/);
  if (improvementsSection) {
    const bullets = improvementsSection[1].match(/[-*]\s+(.*)/g);
    if (bullets) {
      bullets.slice(0, 3).forEach(b => priorityImprovements.push(b.replace(/^[-*]\s+/, '').trim()));
    }
  }
  
  if (priorityImprovements.length === 0) {
    priorityImprovements.push('增强工作经历中的量化数据指标');
    priorityImprovements.push('补充与JD匹配的关键技能关键词');
    priorityImprovements.push('优化个人总结，突出核心竞争力');
  }

  // Generate radar data based on score
  const baseActual = Math.max(overallScore - 10, 50);
  const radarData: RadarDimension[] = [
    { name: '经验匹配度', required: 90, actual: baseActual + Math.random() * 15 },
    { name: '技能匹配度', required: 85, actual: baseActual + Math.random() * 20 },
    { name: '学历专业度', required: 80, actual: Math.min(baseActual + 20, 100) },
    { name: '项目丰富度', required: 85, actual: baseActual - 5 + Math.random() * 15 },
    { name: '表达结构化', required: 75, actual: baseActual + 5 + Math.random() * 10 },
  ].map(d => ({ ...d, actual: Math.min(Math.round(d.actual), 100) }));

  // Generate skill gap
  const skillGap: SkillAnalysis = {
    matched: [{ name: 'React' }, { name: 'TypeScript' }, { name: '沟通能力' }],
    weak: [{ name: 'Node.js', suggestion: '缺乏实际项目经验体现' }, { name: '系统设计', suggestion: '可补充架构图或设计思路描述' }],
    missing: [{ name: 'Docker', suggestion: 'JD要求但简历未体现' }, { name: 'CI/CD', suggestion: '建议补充相关经验' }]
  };

  // Generate experience correlation
  const experienceCorrelation: ExperienceMatchItem[] = [
    {
      requirement: '具备3年以上前端开发经验，主导过大型项目',
      experiences: ['在某某公司担任前端开发工程师（2年）', '参与开发了某某核心业务系统'],
      matchScore: 70,
      suggestion: '年限稍显不足，但可通过强调项目复杂度和主导作用来弥补'
    },
    {
      requirement: '熟练掌握React/Vue，了解底层原理',
      experiences: ['使用React开发了多个复杂业务模块，包含性能优化实践'],
      matchScore: 90,
      suggestion: '匹配度高，可进一步补充具体的性能优化数据'
    }
  ];

  return {
    overallScore,
    radarData,
    skillGap,
    experienceCorrelation,
    priorityImprovements
  };
}
