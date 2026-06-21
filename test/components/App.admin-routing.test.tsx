import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/services/llmService', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/llmService')>()),
  getUserProfile: vi.fn().mockResolvedValue({}),
}));

vi.mock('@/services/authService', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/services/authService')>()),
  getCurrentUser: vi.fn().mockResolvedValue(null),
  logout: vi.fn(),
}));

describe('App admin route', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/admin');
  });

  afterEach(() => {
    window.history.pushState({}, '', '/');
    vi.clearAllMocks();
  });

  it('does not force the profile modal over the admin login gate', async () => {
    const { default: App } = await import('../../App');

    render(<App />);

    expect(await screen.findByRole('button', { name: '登录后进入后台' })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByPlaceholderText('称呼')).not.toBeInTheDocument();
    });
  }, 10000);
});
