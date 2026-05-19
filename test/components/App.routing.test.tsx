import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../../App';

describe('App routing', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/resume');
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ name: '测试用户' }), {
        headers: { 'Content-Type': 'application/json' },
      })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    window.history.pushState({}, '', '/');
  });

  it('renders the resume entry page when users open /resume directly', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('heading', { name: '欢迎来到 AI 简历工坊' })).toBeInTheDocument();
    });
  });
  it('does not force the profile modal over the admin login gate', async () => {
    window.history.pushState({}, '', '/admin');
    vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({}), {
      headers: { 'Content-Type': 'application/json' },
    }));

    render(<App />);

    expect(await screen.findByRole('button', { name: '登录后进入后台' })).toBeInTheDocument();
    await act(async () => {
      await Promise.resolve();
    });
    expect(screen.queryByPlaceholderText('称呼')).not.toBeInTheDocument();
  });
});
