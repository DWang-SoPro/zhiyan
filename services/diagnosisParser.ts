import { DiagnosisResult, RadarDimension, SkillAnalysis, ExperienceMatchItem, Skill } from '../types/resume';
import { ResumeData } from '../types/resume';

const COMMON_WORDS = new Set([
  '岗位职责', '职位描述', '任职要求', '负责', '要求', '具备', '熟悉', '相关', '经验', '能力', '以及', '进行', '完成',
]);

const normalizeKeyword = (value: string) => value.trim().replace(/[：:，,。.；;、（）()]/g, '');

const splitSentences = (text: string): string[] => text
  .split(/[\n。；;.!?！？]/)
  .map((item) => item.trim())
  .filter((item) => item.length > 0);

const extractKeywords = (text: string): string[] => {
  const latin = text.match(/[A-Za-z][A-Za-z0-9+#.:-]{1,}/g) || [];
  const chinese = text
    .split(/[^\u4e00-\u9fa5]+/u)
    .flatMap((chunk) => {
      if (chunk.length <= 2) return [chunk];
      const words = chunk.match(/[\u4e00-\u9fa5]{2,6}/g) || [];
      return words;
    });

  return Array.from(new Set([...latin, ...chinese].map(normalizeKeyword)))
    .filter((item) => item.length >= 2 && !COMMON_WORDS.has(item))
    .slice(0, 24);
};

const getResumeExperienceLines = (resumeData: ResumeData): string[] => {
  const lines = [
    resumeData.summary || '',
    ...resumeData.sections.flatMap((section) => section.items.flatMap((item) => [
      [item.title, item.subtitle].filter(Boolean).join(' · '),
      ...item.bullets.map((bullet) => bullet.raw),
    ])),
  ];

  return lines.map((line) => line.trim()).filter(Boolean);
};

const scoreKeywordOverlap = (source: string, keywords: string[]) => {
  const lower = source.toLowerCase();
  return keywords.filter((keyword) => lower.includes(keyword.toLowerCase())).length;
};

export function buildDiagnosisFromInputs(resumeData: ResumeData, jobDescription: string): DiagnosisResult {
  const jdRequirements = splitSentences(jobDescription).slice(0, 6);
  const jdKeywords = extractKeywords(jobDescription);
  const resumeLines = getResumeExperienceLines(resumeData);
  const resumeText = resumeLines.join('\n');
  const matchedKeywords = jdKeywords.filter((keyword) => resumeText.toLowerCase().includes(keyword.toLowerCase()));
  const missingKeywords = jdKeywords.filter((keyword) => !matchedKeywords.includes(keyword)).slice(0, 8);
  const overallScore = jdKeywords.length
    ? Math.max(35, Math.min(95, Math.round((matchedKeywords.length / jdKeywords.length) * 100)))
    : 50;

  const experienceCorrelation: ExperienceMatchItem[] = (jdRequirements.length ? jdRequirements : ['请补充岗位 JD 后进行匹配'])
    .slice(0, 4)
    .map((requirement) => {
      const requirementKeywords = extractKeywords(requirement);
      const ranked = resumeLines
        .map((line) => ({ line, score: scoreKeywordOverlap(line, requirementKeywords) }))
        .sort((left, right) => right.score - left.score);
      const bestMatches = ranked.filter((item) => item.score > 0).slice(0, 3).map((item) => item.line);
      const matchScore = requirementKeywords.length
        ? Math.round((Math.min(ranked[0]?.score || 0, requirementKeywords.length) / requirementKeywords.length) * 100)
        : 0;

      return {
        requirement,
        experiences: bestMatches.length ? bestMatches : ['简历中暂未找到直接对应经历，建议补充真实项目或工作证明。'],
        matchScore,
        suggestion: bestMatches.length
          ? '已找到相关经历，建议进一步补充你的职责边界、行动方法和真实结果。'
          : '请围绕该 JD 要求补充真实经历，不要使用与自己无关的样例项目。',
      };
    });

  const radarData: RadarDimension[] = [
    { name: '技能匹配度', required: 90, actual: overallScore },
    { name: '经历相关度', required: 85, actual: Math.round(experienceCorrelation.reduce((sum, item) => sum + item.matchScore, 0) / Math.max(experienceCorrelation.length, 1)) },
    { name: '关键词覆盖', required: 85, actual: jdKeywords.length ? Math.round((matchedKeywords.length / jdKeywords.length) * 100) : 50 },
    { name: '表达具体度', required: 80, actual: Math.min(90, 45 + resumeLines.filter((line) => /\d/.test(line)).length * 12) },
    { name: '结构完整度', required: 80, actual: Math.min(95, 45 + resumeData.sections.length * 12) },
  ];

  const toSkill = (name: string): Skill => ({ name });
  const skillGap: SkillAnalysis = {
    matched: matchedKeywords.slice(0, 8).map(toSkill),
    weak: jdKeywords
      .filter((keyword) => matchedKeywords.includes(keyword) && !new RegExp(`${keyword}.*\\d|\\d.*${keyword}`, 'i').test(resumeText))
      .slice(0, 5)
      .map((name) => ({ name, suggestion: '简历已提到该关键词，但可以补充真实场景、责任范围或成果证据。' })),
    missing: missingKeywords.map((name) => ({ name, suggestion: 'JD 中出现但简历未体现；如确有经验，请补充真实经历。' })),
  };

  const priorityImprovements = [
    ...skillGap.missing.slice(0, 2).map((item) => `补充与“${item.name}”相关的真实经历或技能证明。`),
    ...experienceCorrelation.filter((item) => item.matchScore < 60).slice(0, 2).map((item) => `围绕 JD 要求“${item.requirement}”补充可追溯经历。`),
    '把已有经历改写为“任务-行动-结果”结构，只写真实发生过的结果和指标。',
  ].slice(0, 4);

  return {
    overallScore,
    radarData,
    skillGap,
    experienceCorrelation,
    priorityImprovements,
  };
}

export function buildDiagnosisMarkdown(diagnosis: DiagnosisResult): string {
  return [
    `综合评分：${diagnosis.overallScore}/100`,
    '',
    '## 经历对照',
    ...diagnosis.experienceCorrelation.map((item, index) => [
      `${index + 1}. JD要求：${item.requirement}`,
      `   相关经历：${item.experiences.join('；')}`,
      `   匹配度：${item.matchScore}/100`,
      `   建议：${item.suggestion}`,
    ].join('\n')),
    '',
    '## 优先改进建议',
    ...diagnosis.priorityImprovements.map((item) => `- ${item}`),
  ].join('\n');
}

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
    priorityImprovements.push('请结合当前简历原文补充真实职责、行动方法和可验证结果。');
    priorityImprovements.push('请对照目标 JD 检查缺失关键词，只有确有经验时再补充。');
    priorityImprovements.push('请优化个人总结，突出与目标岗位直接相关的真实经历。');
  }

  // Generate radar data based on score
  const baseActual = Math.max(overallScore - 10, 50);
  const radarData: RadarDimension[] = [
    { name: '经验匹配度', required: 90, actual: baseActual + 10 },
    { name: '技能匹配度', required: 85, actual: baseActual + 12 },
    { name: '学历专业度', required: 80, actual: Math.min(baseActual + 20, 100) },
    { name: '项目丰富度', required: 85, actual: baseActual + 5 },
    { name: '表达结构化', required: 75, actual: baseActual + 8 },
  ].map(d => ({ ...d, actual: Math.min(Math.round(d.actual), 100) }));

  const detectedKeywords = extractKeywords(text).slice(0, 8);
  const skillGap: SkillAnalysis = {
    matched: detectedKeywords.slice(0, 3).map((name) => ({ name })),
    weak: detectedKeywords.slice(3, 5).map((name) => ({ name, suggestion: '报告中提到该能力，但需要回到简历原文补充真实证据。' })),
    missing: detectedKeywords.slice(5, 8).map((name) => ({ name, suggestion: '如 JD 要求且你确有经验，请补充真实经历；否则不要硬写。' }))
  };

  const experienceCorrelation: ExperienceMatchItem[] = [];

  return {
    overallScore,
    radarData,
    skillGap,
    experienceCorrelation,
    priorityImprovements
  };
}
