import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../helpers/renderWithProviders';
import { ModeToggle } from '@/components/ModeToggle';
import type { ResumeMode } from '@/types/resume';

describe('ModeToggle', () => {
  it('renders in copilot mode by default', () => {
    const mockOnChange = vi.fn();
    renderWithProviders(
      <ModeToggle mode="copilot" onChange={mockOnChange} />
    );

    // Check mode indicator shows copilot (协作模式)
    expect(screen.getByText('协作模式')).toBeInTheDocument();
  });

  it('renders in autopilot mode', () => {
    const mockOnChange = vi.fn();
    renderWithProviders(
      <ModeToggle mode="autopilot" onChange={mockOnChange} />
    );

    // Check mode indicator shows autopilot (自驾模式)
    expect(screen.getByText('自驾模式')).toBeInTheDocument();
  });

  it('triggers confirmation dialog when switching to autopilot', () => {
    const mockOnChange = vi.fn();
    renderWithProviders(
      <ModeToggle mode="copilot" onChange={mockOnChange} />
    );

    // Find and click the toggle (switching to autopilot)
    const toggle = screen.getByRole('switch');
    fireEvent.click(toggle);

    // Confirmation dialog should appear with correct title
    expect(screen.getByText('切换到自驾模式?')).toBeInTheDocument();
    expect(
      screen.getByText(/AI 将自动执行所有优化建议/i)
    ).toBeInTheDocument();
  });

  it('state changes after confirming switch to autopilot', async () => {
    const mockOnChange = vi.fn();
    const { rerender } = renderWithProviders(
      <ModeToggle mode="copilot" onChange={mockOnChange} />
    );

    // Click toggle to trigger confirmation
    const toggle = screen.getByRole('switch');
    fireEvent.click(toggle);

    // Confirm the switch using the confirmation button text
    const confirmButton = screen.getByRole('button', { name: /确认切换/i });
    fireEvent.click(confirmButton);

    // onChange should be called with 'autopilot'
    expect(mockOnChange).toHaveBeenCalledWith('autopilot');

    // Simulate state update
    rerender(<ModeToggle mode="autopilot" onChange={mockOnChange} />);

    // Mode indicator should now show autopilot
    await waitFor(() => {
      expect(screen.getByText('自驾模式')).toBeInTheDocument();
    });
  });

  it('cancels switch when cancel button is clicked', () => {
    const mockOnChange = vi.fn();
    renderWithProviders(
      <ModeToggle mode="copilot" onChange={mockOnChange} />
    );

    // Click toggle to trigger confirmation
    const toggle = screen.getByRole('switch');
    fireEvent.click(toggle);

    // Cancel the switch using the cancel button text
    const cancelButton = screen.getByRole('button', { name: /取消/i });
    fireEvent.click(cancelButton);

    // onChange should not be called
    expect(mockOnChange).not.toHaveBeenCalled();

    // Dialog should close
    expect(screen.queryByText('切换到自驾模式?')).not.toBeInTheDocument();
  });

  it('switches to copilot immediately without confirmation', () => {
    const mockOnChange = vi.fn();
    renderWithProviders(
      <ModeToggle mode="autopilot" onChange={mockOnChange} />
    );

    // Click toggle to switch to copilot
    const toggle = screen.getByRole('switch');
    fireEvent.click(toggle);

    // onChange should be called immediately with 'copilot'
    expect(mockOnChange).toHaveBeenCalledWith('copilot');

    // No confirmation dialog should appear
    expect(screen.queryByText('切换到自驾模式?')).not.toBeInTheDocument();
  });

  it('calls onChange callback with correct mode', () => {
    const mockOnChange = vi.fn();
    const { rerender } = renderWithProviders(
      <ModeToggle mode="copilot" onChange={mockOnChange} />
    );

    // Switch to autopilot (with confirmation)
    const toggle = screen.getByRole('switch');
    fireEvent.click(toggle);

    const confirmButton = screen.getByRole('button', { name: /确认切换/i });
    fireEvent.click(confirmButton);

    expect(mockOnChange).toHaveBeenCalledTimes(1);
    expect(mockOnChange).toHaveBeenCalledWith('autopilot');

    // Reset mock and switch back
    mockOnChange.mockClear();
    rerender(<ModeToggle mode="autopilot" onChange={mockOnChange} />);

    fireEvent.click(toggle);
    expect(mockOnChange).toHaveBeenCalledTimes(1);
    expect(mockOnChange).toHaveBeenCalledWith('copilot');
  });

  it('renders with custom className', () => {
    const mockOnChange = vi.fn();
    const { container } = renderWithProviders(
      <ModeToggle mode="copilot" onChange={mockOnChange} className="custom-class" />
    );

    expect(container.firstChild).toHaveClass('custom-class');
  });
});