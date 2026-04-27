import { describe, it, expect, beforeEach } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../helpers/renderWithProviders';
import CareerPlanningPage from '../../components/career/CareerPlanningPage';
import { AssessmentPhase, GrowthDimension } from '../../types/careerAssessment';

const reportStorageKey = 'ccai_career_planning_report';
const assessmentStorageKey = 'ccai_career_assessment';

const storedReport = {
  report: {
    jobTitle: '产品经理',
    requirements: '理解用户需求，具备数据分析、沟通协调和原型设计能力。',
    tasks: '负责需求调研、产品规划、跨团队协作和上线复盘。',
    matchRationale: '兴趣倾向、价值观和优势能力均支持产品方向发展。',
    matchScore: 88,
  },
  recommendations: [
    {
      jobTitle: '产品经理',
      requirements: '理解用户需求，具备数据分析、沟通协调和原型设计能力。',
      tasks: '负责需求调研、产品规划、跨团队协作和上线复盘。',
      matchRationale: '兴趣倾向、价值观和优势能力均支持产品方向发展。',
      matchScore: 88,
    },
    {
      jobTitle: '用户研究员',
      requirements: '熟悉访谈、问卷和可用性测试，能沉淀用户洞察。',
      tasks: '开展用户研究、输出洞察报告并支持产品决策。',
      matchRationale: '研究兴趣和同理心优势适合用户研究方向。',
      matchScore: 82,
    },
  ],
  selectedReportIndex: 0,
  assessmentState: {
    phase: AssessmentPhase.GROWTH,
    hollandResult: {
      code: 'SAE',
      types: ['S', 'A', 'E'],
      interpretations: ['社会型解读', '艺术型解读', '企业型解读', 'SAE 组合解读'],
    },
    valueResult: {
      selected: ['成长发展', '助人利他', '开拓创造', '平衡生活', '他人认可'],
      interpretations: ['成长发展解读', '助人利他解读'],
    },
    competencyResult: {
      selected: [
        { id: 'ab_12', name: '沟通表达', category: '影响带动类' },
        { id: 'ab_18', name: '同理心', category: '人际关系类' },
        { id: 'ab_02', name: '学习能力', category: '战略思维类' },
        { id: 'ab_11', name: '统筹安排', category: '执行落地类' },
        { id: 'ab_28', name: '复盘迭代', category: '自我管理类' },
      ],
      profile: '人际型',
      interpretations: ['综合优势解读'],
    },
    background: {
      school: '示例大学',
      grade: '大三',
      major: '信息管理与信息系统',
      industries: ['互联网'],
      cities: ['上海'],
      salaryRange: [12, 18],
      skills: 'SQL / 用户访谈',
      certifications: '英语六级',
    },
  },
  growthAdvice: {
    learning: '补齐产品方法论、数据分析和原型工具能力。',
    research: '围绕用户增长或体验优化做一个专题研究。',
    practice: '完成一个从调研到原型的完整产品项目。',
    internship: '优先寻找互联网产品助理或用户研究实习。',
    longTermPath: '先从产品助理进入，再发展为独立产品负责人。',
    radarScores: [
      { dimension: GrowthDimension.DRIVE_MATCH, score: 8 },
      { dimension: GrowthDimension.KNOWLEDGE_MATCH, score: 7 },
      { dimension: GrowthDimension.SKILL_MASTERY, score: 6 },
      { dimension: GrowthDimension.CERT_READINESS, score: 5 },
      { dimension: GrowthDimension.PRACTICE_MATCH, score: 6 },
      { dimension: GrowthDimension.STRENGTH_FIT, score: 8 },
    ],
  },
  generatedAt: '2026-04-27T00:00:00.000Z',
};

describe('CareerPlanningPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders a stored career report and supports restart', async () => {
    localStorage.setItem(reportStorageKey, JSON.stringify(storedReport));

    renderWithProviders(<CareerPlanningPage />);

    expect(screen.getByRole('heading', { name: '职业规划报告' })).toBeInTheDocument();
    expect(screen.getAllByText('产品经理').length).toBeGreaterThan(0);
    expect(screen.getByText('用户研究员')).toBeInTheDocument();
    expect(screen.getByText('能力匹配雷达')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /导出报告/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /一键生成简历/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /用户研究员/i }));

    await waitFor(() => {
      expect(screen.getByText('当前选择：2/2')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /重新测评/i }));

    await waitFor(() => {
      expect(localStorage.getItem(reportStorageKey)).toBeNull();
      expect(localStorage.getItem(assessmentStorageKey)).toBeNull();
      expect(screen.getByRole('button', { name: /确认开始/i })).toBeInTheDocument();
    });
  });
});
