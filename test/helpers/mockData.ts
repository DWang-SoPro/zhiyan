import { ResumeData, ResumeScore, DiagnosisReport } from '@/types/resume';

export const mockResumeData: ResumeData = {
  meta: {
    templateId: 'classic',
    language: 'zh-CN',
    version: '1.0.0',
    targetPosition: '前端开发工程师',
  },
  personalInfo: {
    name: '张三',
    email: 'zhangsan@example.com',
    phone: '13800138000',
    location: '北京',
    linkedin: 'https://linkedin.com/in/zhangsan',
    portfolio: 'https://zhangsan.dev',
  },
  summary: '5年前端开发经验，精通React和TypeScript...',
  sections: [
    {
      id: 'education',
      type: 'education',
      title: '教育背景',
      items: [
        {
          id: 'edu-1',
          title: '计算机科学学士',
          subtitle: '北京大学',
          dateRange: { start: '2015-09', end: '2019-06' },
          location: '北京',
          bullets: [
            { raw: 'GPA: 3.8/4.0', rewritten: 'GPA: 3.8/4.0', metrics: [] },
          ],
        },
      ],
    },
    {
      id: 'experience',
      type: 'experience',
      title: '工作经历',
      items: [
        {
          id: 'exp-1',
          title: '高级前端工程师',
          subtitle: 'ABC科技有限公司',
          dateRange: { start: '2021-03', end: 'present' },
          location: '北京',
          bullets: [
            {
              raw: '开发了公司核心产品的前端架构',
              rewritten: '主导重构了核心产品前端架构，将页面加载时间减少40%，提升了用户体验',
              metrics: ['40%'],
            },
            {
              raw: '带领5人团队完成多个项目',
              rewritten: '领导5人跨职能团队，成功交付10+个企业级项目，按时完成率100%',
              metrics: ['5人', '10+', '100%'],
            },
          ],
        },
      ],
    },
    {
      id: 'skills',
      type: 'skills',
      title: '技能',
      items: [
        {
          id: 'skill-1',
          title: '前端技术',
          subtitle: '',
          bullets: [
            { raw: 'React, Vue, TypeScript, JavaScript', rewritten: '', metrics: [] },
          ],
        },
      ],
    },
  ],
};

export const mockResumeScore: ResumeScore = {
  overall: 75,
  ats: 80,
  content: 70,
  jobMatch: 75,
  structure: 78,
  language: 72,
};

export const mockDiagnosisReport: DiagnosisReport = {
  overallScore: 68,
  radarData: {
    dimensions: [
      { name: '技术技能', required: 90, actual: 75 },
      { name: '行业经验', required: 80, actual: 70 },
      { name: '资质证书', required: 60, actual: 50 },
      { name: '软技能', required: 70, actual: 65 },
      { name: '关键词覆盖', required: 85, actual: 60 },
    ],
  },
  skillGap: {
    matched: [
      { name: 'React', suggestion: '' },
      { name: 'TypeScript', suggestion: '' },
      { name: 'JavaScript', suggestion: '' },
    ],
    weak: [
      { name: 'Vue.js', suggestion: '建议补充Vue.js项目经验或在线课程学习记录' },
      { name: 'Node.js', suggestion: '需加量化指标，说明使用Node.js处理了多少请求' },
    ],
    missing: [
      { name: 'GraphQL', suggestion: '建议学习GraphQL基础知识' },
      { name: 'Docker', suggestion: '建议补充容器化部署经验' },
    ],
  },
  experienceMatches: [
    {
      requirement: '3年以上前端开发经验',
      experiences: ['ABC科技有限公司 - 高级前端工程师 (2021-至今)'],
      matchScore: 90,
      suggestion: '经验完全匹配，建议突出团队领导经验',
    },
    {
      requirement: '熟悉React生态',
      experiences: ['开发了公司核心产品的前端架构'],
      matchScore: 85,
      suggestion: 'React经验丰富，可补充Redux或Next.js经验',
    },
    {
      requirement: '有性能优化经验',
      experiences: [],
      matchScore: 0,
      suggestion: '简历未体现性能优化经验，建议补充具体案例',
    },
  ],
  priorityImprovements: [
    '补充性能优化相关项目经验',
    '学习GraphQL和Docker技术栈',
    '量化更多工作成果',
  ],
};
