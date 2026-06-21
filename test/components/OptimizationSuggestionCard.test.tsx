import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { OptimizationSuggestionCard } from '../../components/OptimizationSuggestionCard';
import { OptimizationSuggestion } from '../../types/resume';

const baseSuggestion: OptimizationSuggestion = {
  id: 'suggestion-1',
  priority: 'high',
  section: '工作经历',
  sectionId: 'experience-1',
  itemIndex: 0,
  bulletIndex: 0,
  original: '负责 React 项目开发',
  suggested: '',
  reason: '原文缺少可验证结果。',
};

describe('OptimizationSuggestionCard', () => {
  it('does not allow accepting a pending rewrite', () => {
    const onAccept = vi.fn();

    render(
      <OptimizationSuggestionCard
        suggestion={{ ...baseSuggestion, rewriteStatus: 'pending' }}
        currentIndex={0}
        totalCount={1}
        onAccept={onAccept}
        onEdit={vi.fn()}
        onSkip={vi.fn()}
      />,
    );

    expect(screen.getByText('正在生成建议...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /采纳修改/ })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /采纳修改/ }));
    expect(onAccept).not.toHaveBeenCalled();
  });

  it('does not allow accepting a failed rewrite but still permits manual edit and skip', () => {
    const onAccept = vi.fn();
    const onEdit = vi.fn();
    const onSkip = vi.fn();

    render(
      <OptimizationSuggestionCard
        suggestion={{
          ...baseSuggestion,
          rewriteStatus: 'error',
          errorMessage: 'AI 改写失败，请手动修改或跳过。',
        }}
        currentIndex={0}
        totalCount={1}
        onAccept={onAccept}
        onEdit={onEdit}
        onSkip={onSkip}
      />,
    );

    expect(screen.getByText('AI 改写失败，请手动修改或跳过。')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /采纳修改/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /我来改/ })).toBeEnabled();
    expect(screen.getByRole('button', { name: /跳过/ })).toBeEnabled();
  });
});
