import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '../helpers/renderWithProviders';
import { ScoreReport } from '@/components/ScoreReport';
import { mockResumeScore } from '../helpers/mockData';

describe('ScoreReport', () => {
  it('renders all 5 dimensions', () => {
    renderWithProviders(<ScoreReport scores={mockResumeScore} />);

    // Check all 5 dimension labels are rendered
    expect(screen.getByText('ATS 兼容性')).toBeInTheDocument();
    expect(screen.getByText('内容影响力')).toBeInTheDocument();
    expect(screen.getByText('岗位匹配度')).toBeInTheDocument();
    expect(screen.getByText('结构与排版')).toBeInTheDocument();
    expect(screen.getByText('语言质量')).toBeInTheDocument();
  });

  it('displays overall score correctly', () => {
    renderWithProviders(<ScoreReport scores={mockResumeScore} />);

    // Check overall score is displayed in the ScoreCard (first occurrence)
    expect(screen.getByText('综合评分')).toBeInTheDocument();
    
    // The overall score (75) appears multiple times - in the score card and progress bar
    const scoreElements = screen.getAllByText('75');
    expect(scoreElements.length).toBeGreaterThanOrEqual(1);
  });

  it('renders individual dimension scores', () => {
    renderWithProviders(<ScoreReport scores={mockResumeScore} />);

    // Check all dimension scores are displayed
    expect(screen.getByText('80')).toBeInTheDocument(); // ATS
    expect(screen.getByText('70')).toBeInTheDocument(); // Content
    expect(screen.getByText('78')).toBeInTheDocument(); // Structure
    expect(screen.getByText('72')).toBeInTheDocument(); // Language
  });

  it('displays optimization suggestions summary', () => {
    const suggestions = { high: 3, medium: 2, low: 1 };
    renderWithProviders(
      <ScoreReport scores={mockResumeScore} suggestions={suggestions} />
    );

    // Check suggestion counts
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('Start Optimization button is clickable', () => {
    const mockOnStartOptimization = vi.fn();
    renderWithProviders(
      <ScoreReport
        scores={mockResumeScore}
        onStartOptimization={mockOnStartOptimization}
      />
    );

    const button = screen.getByRole('button', { name: /开始逐条优化/i });
    expect(button).toBeInTheDocument();
    expect(button).toBeEnabled();

    fireEvent.click(button);
    expect(mockOnStartOptimization).toHaveBeenCalledTimes(1);
  });

  it('does not render button when onStartOptimization is not provided', () => {
    renderWithProviders(<ScoreReport scores={mockResumeScore} />);

    const button = screen.queryByRole('button');
    expect(button).not.toBeInTheDocument();
  });

  it('renders with custom className', () => {
    const { container } = renderWithProviders(
      <ScoreReport scores={mockResumeScore} className="custom-class" />
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });
});