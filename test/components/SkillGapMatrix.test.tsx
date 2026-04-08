import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '../helpers/renderWithProviders';
import { SkillGapMatrix } from '@/components/diagnosis/SkillGapMatrix';
import { mockDiagnosisReport } from '../helpers/mockData';

describe('SkillGapMatrix', () => {
  it('renders all 3 groups (matched, weak, missing)', () => {
    renderWithProviders(
      <SkillGapMatrix skills={mockDiagnosisReport.skillGap} />
    );

    // Check all 3 group headers are rendered
    expect(screen.getByText(/已匹配技能/i)).toBeInTheDocument();
    expect(screen.getByText(/表述不足需要强化/i)).toBeInTheDocument();
    expect(screen.getByText(/缺失核心技能/i)).toBeInTheDocument();
  });

  it('displays correct skill counts for each group', () => {
    renderWithProviders(
      <SkillGapMatrix skills={mockDiagnosisReport.skillGap} />
    );

    // Check match summary in header - the text "3 / 7 匹配" is split across elements
    // So we check for the individual parts
    const header = screen.getByText(/技能差距分析/i).closest('div')?.parentElement;
    expect(header?.textContent).toContain('3');
    expect(header?.textContent).toContain('7');
    expect(header?.textContent).toContain('匹配');

    // Check group counts - use getAllByText since counts appear in multiple groups
    const countElements = screen.getAllByText(/\(\d+\)/);
    expect(countElements.length).toBeGreaterThanOrEqual(3);
  });

  it('renders matched skills', () => {
    renderWithProviders(
      <SkillGapMatrix skills={mockDiagnosisReport.skillGap} />
    );

    // Check matched skills are rendered
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
    expect(screen.getByText('JavaScript')).toBeInTheDocument();
  });

  it('renders weak skills with suggestions', () => {
    renderWithProviders(
      <SkillGapMatrix skills={mockDiagnosisReport.skillGap} />
    );

    // Check weak skills are rendered
    expect(screen.getByText('Vue.js')).toBeInTheDocument();
    expect(screen.getByText('Node.js')).toBeInTheDocument();

    // Check suggestions for weak skills
    expect(screen.getByText(/建议补充Vue.js项目经验/i)).toBeInTheDocument();
    expect(screen.getByText(/需加量化指标/i)).toBeInTheDocument();
  });

  it('renders missing skills with suggestions', () => {
    renderWithProviders(
      <SkillGapMatrix skills={mockDiagnosisReport.skillGap} />
    );

    // Check missing skills are rendered
    expect(screen.getByText('GraphQL')).toBeInTheDocument();
    expect(screen.getByText('Docker')).toBeInTheDocument();

    // Check suggestions for missing skills
    expect(screen.getByText(/建议学习GraphQL基础知识/i)).toBeInTheDocument();
    expect(screen.getByText(/建议补充容器化部署经验/i)).toBeInTheDocument();
  });

  it('handles empty groups correctly', () => {
    const emptySkills = {
      matched: [],
      weak: [],
      missing: [],
    };

    const { container } = renderWithProviders(
      <SkillGapMatrix skills={emptySkills} />
    );

    // Component should return null when all groups are empty
    expect(container.firstChild).toBeNull();
  });

  it('handles partially empty groups', () => {
    const partialSkills = {
      matched: [{ name: 'React', suggestion: '' }],
      weak: [],
      missing: [{ name: 'Docker', suggestion: 'Learn Docker' }],
    };

    renderWithProviders(<SkillGapMatrix skills={partialSkills} />);

    // Should render matched and missing, but not weak
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('Docker')).toBeInTheDocument();
    expect(screen.queryByText(/表述不足/i)).not.toBeInTheDocument();
  });

  it('renders with custom className', () => {
    const { container } = renderWithProviders(
      <SkillGapMatrix
        skills={mockDiagnosisReport.skillGap}
        className="custom-class"
      />
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });

  it('renders skill gap analysis header', () => {
    renderWithProviders(
      <SkillGapMatrix skills={mockDiagnosisReport.skillGap} />
    );

    expect(screen.getByText('技能差距分析')).toBeInTheDocument();
  });
});