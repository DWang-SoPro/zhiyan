import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import HollandAssessment from '../../components/career/HollandAssessment';
import * as careerAssessmentService from '../../services/careerAssessmentService';

vi.mock('../../services/careerAssessmentService', async () => {
  const actual = await vi.importActual<typeof import('../../services/careerAssessmentService')>(
    '../../services/careerAssessmentService',
  );

  return {
    ...actual,
    interpretHolland: vi.fn(),
  };
});

describe('HollandAssessment fallback', () => {
  beforeEach(() => {
    vi.mocked(careerAssessmentService.interpretHolland).mockRejectedValue(new Error('AI unavailable'));
  });

  it('creates a local interpretation and allows continuing when AI interpretation fails', async () => {
    const onComplete = vi.fn();
    const onNext = vi.fn();

    render(<HollandAssessment onComplete={onComplete} onNext={onNext} />);

    fireEvent.click(screen.getByRole('button', { name: /技术搭建组/ }));
    fireEvent.click(screen.getByRole('button', { name: /调研策划组/ }));
    fireEvent.click(screen.getByRole('button', { name: /创意设计组/ }));

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({
        code: 'RIA',
        types: ['R', 'I', 'A'],
      }));
    });

    await screen.findByText('AI 解读结果');
    const continueButton = await screen.findByRole('button', { name: /继续下一步/ });
    fireEvent.click(continueButton);

    expect(onNext).toHaveBeenCalledTimes(1);
  });
});
