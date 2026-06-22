import { afterEach, describe, expect, it, vi } from 'vitest';
import { AgentId } from '../../types';
import { sendMessageToBackend } from '../../services/llmService';

function streamFromChunks(chunks: string[]) {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) {
        controller.enqueue(encoder.encode(chunk));
      }
      controller.close();
    },
  });
}

describe('sendMessageToBackend streaming parser', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('keeps an SSE JSON event intact when it is split across chunks', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(
      streamFromChunks([
        'data: {"content":"Hello',
        ' "}\n\ndata: {"content":"world"}\n\ndata: [DONE]\n\n',
      ]),
      {
        status: 200,
        headers: { 'Content-Type': 'text/event-stream' },
      },
    )));

    const updates: string[] = [];
    const result = await sendMessageToBackend(
      [{ id: '1', role: 'user', content: 'hello', timestamp: 1 }],
      AgentId.CAREER_PLANNER,
      undefined,
      (text) => updates.push(text),
    );

    expect(result.reply).toBe('Hello world');
    expect(updates).toEqual(['Hello', 'Hello world']);
  });

  it('marks failed backend requests with an error flag instead of only returning display text', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => {
      throw new Error('connection refused');
    }));

    const result = await sendMessageToBackend(
      [{ id: '1', role: 'user', content: 'hello', timestamp: 1 }],
      AgentId.RESUME_OPTIMIZER,
    );

    expect(result.reply).toContain('网络连接异常');
    expect(result.error).toContain('connection refused');
  });
});
