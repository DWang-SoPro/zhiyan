import { describe, expect, it, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';
import { renderWithProviders } from '../helpers/renderWithProviders';
import ReportFooter from '../../components/career/ReportFooter';

const report = {
  jobTitle: '产品经理',
  requirements: '理解用户需求，具备数据分析能力。',
  tasks: '负责需求调研和产品规划。',
  matchRationale: '价值观和能力组合适合产品方向。',
  matchScore: 88,
};

describe('ReportFooter navigation buttons', () => {
  it('navigates to full assessment pages instead of downloading markdown', () => {
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: vi.fn(() => 'blob:report'),
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: vi.fn(),
    });
    const createObjectURL = vi.mocked(URL.createObjectURL);
    const onNavigateToHolland = vi.fn();
    const onNavigateToValues = vi.fn();

    renderWithProviders(
      <ReportFooter
        report={report}
        onRestart={vi.fn()}
        onNavigateToResume={vi.fn()}
        onNavigateToJobs={vi.fn()}
        onNavigateToHolland={onNavigateToHolland}
        onNavigateToValues={onNavigateToValues}
        hollandSummary={['真实霍兰德解读']}
        valueSummary={['真实价值观解读']}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: /完整霍兰德/i }));
    fireEvent.click(screen.getByRole('button', { name: /完整价值观/i }));

    expect(onNavigateToHolland).toHaveBeenCalledTimes(1);
    expect(onNavigateToValues).toHaveBeenCalledTimes(1);
    expect(createObjectURL).not.toHaveBeenCalled();
  });
});
