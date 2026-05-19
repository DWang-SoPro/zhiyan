import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../helpers/renderWithProviders';
import { AuthModal } from '@/components/AuthModal';
import { login, register } from '@/services/authService';

vi.mock('@/services/authService', () => ({
  login: vi.fn(),
  register: vi.fn(),
}));

describe('AuthModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('registers a user and reports successful authentication', async () => {
    const onAuthenticated = vi.fn();
    vi.mocked(register).mockResolvedValue({
      token: 'token-1',
      user: { id: 1, email: 'ada@example.com', name: 'Ada' },
    });

    renderWithProviders(
      <AuthModal isOpen={true} onClose={vi.fn()} onAuthenticated={onAuthenticated} />
    );

    fireEvent.click(screen.getByRole('button', { name: '切换到注册' }));
    fireEvent.change(screen.getByLabelText('姓名'), { target: { value: 'Ada' } });
    fireEvent.change(screen.getByLabelText('邮箱'), { target: { value: 'ada@example.com' } });
    fireEvent.change(screen.getByLabelText('密码'), { target: { value: 'correct-horse-1' } });
    fireEvent.click(screen.getByRole('button', { name: '创建账号' }));

    await waitFor(() => {
      expect(register).toHaveBeenCalledWith({
        name: 'Ada',
        email: 'ada@example.com',
        password: 'correct-horse-1',
      });
      expect(onAuthenticated).toHaveBeenCalledWith({
        id: 1,
        email: 'ada@example.com',
        name: 'Ada',
      });
    });
  });

  it('logs in an existing user', async () => {
    const onAuthenticated = vi.fn();
    vi.mocked(login).mockResolvedValue({
      token: 'token-1',
      user: { id: 1, email: 'ada@example.com', name: 'Ada' },
    });

    renderWithProviders(
      <AuthModal isOpen={true} onClose={vi.fn()} onAuthenticated={onAuthenticated} />
    );

    fireEvent.change(screen.getByLabelText('邮箱'), { target: { value: 'ada@example.com' } });
    fireEvent.change(screen.getByLabelText('密码'), { target: { value: 'correct-horse-1' } });
    fireEvent.click(screen.getByRole('button', { name: '登录' }));

    await waitFor(() => {
      expect(login).toHaveBeenCalledWith({
        email: 'ada@example.com',
        password: 'correct-horse-1',
      });
      expect(onAuthenticated).toHaveBeenCalledWith({
        id: 1,
        email: 'ada@example.com',
        name: 'Ada',
      });
    });
  });

  it('shows authentication errors without closing the modal', async () => {
    vi.mocked(login).mockRejectedValue(new Error('Invalid email or password.'));

    renderWithProviders(
      <AuthModal isOpen={true} onClose={vi.fn()} onAuthenticated={vi.fn()} />
    );

    fireEvent.change(screen.getByLabelText('邮箱'), { target: { value: 'ada@example.com' } });
    fireEvent.change(screen.getByLabelText('密码'), { target: { value: 'wrong-password' } });
    fireEvent.click(screen.getByRole('button', { name: '登录' }));

    expect(await screen.findByText('Invalid email or password.')).toBeInTheDocument();
  });
});
