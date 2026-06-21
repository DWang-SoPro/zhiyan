import { describe, expect, it, vi } from 'vitest';
import { AgentId } from '../../types';

vi.mock('../../services/llmService', () => ({
  sendMessageToBackend: vi.fn(async () => ({
    reply: '🔴 网络连接异常或后端服务未响应。DeepSeek 可能正忙，请稍后重试。',
    suggestions: ['重试'],
    error: 'connection refused',
  })),
}));

describe('resume optimization failure handling', () => {
  it('does not use backend error display text as an AI rewrite suggestion', async () => {
    const { rewriteResumeBullet, buildOptimizationSuggestionStubs, resolveOptimizationSuggestion } = await import('../../services/resumeInputService');
    const { sendMessageToBackend } = await import('../../services/llmService');

    const rewrite = await rewriteResumeBullet('负责 React 项目开发', '工作经历');

    expect(sendMessageToBackend).toHaveBeenCalledWith(
      expect.any(Array),
      AgentId.RESUME_OPTIMIZER,
      undefined,
      undefined,
      '/chat',
    );
    expect(rewrite).not.toContain('网络连接异常');
    expect(rewrite).toContain('建议补充');

    const stubs = buildOptimizationSuggestionStubs({
      meta: { templateId: 'classic', language: 'zh-CN', version: 1 },
      personalInfo: { name: '李雷' },
      sections: [
        {
          id: 'experience-1',
          type: 'experience',
          title: '工作经历',
          items: [
            {
              id: 'exp-item-1',
              title: '',
              bullets: [{ id: 'bullet-1', raw: '负责 React 项目开发' }],
            },
          ],
        },
      ],
    });

    expect(stubs[0].rewriteStatus).toBe('pending');

    const resolved = await resolveOptimizationSuggestion(stubs[0]);

    expect(resolved.rewriteStatus).toBe('error');
    expect(resolved.suggested).toBe('');
    expect(resolved.errorMessage).toContain('connection refused');
  });
});
