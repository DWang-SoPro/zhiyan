import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';

// Mock DiagnosisReport type
interface DiagnosisReport {
  overallScore: number;
  radarData: {
    dimensions: Array<{
      name: string;
      required: number;
      actual: number;
    }>;
  };
  skillGap: {
    matched: Array<{ name: string; suggestion: string }>;
    weak: Array<{ name: string; suggestion: string }>;
    missing: Array<{ name: string; suggestion: string }>;
  };
  experienceMatches: Array<{
    requirement: string;
    experiences: string[];
    matchScore: number;
    suggestion: string;
  }>;
  priorityImprovements: string[];
}

// Create mock app with diagnose endpoint
function createMockApp() {
  const app = express();
  app.use(express.json());

  app.post('/api/resume/diagnose', async (req, res) => {
    try {
      const { messages, agentId, contextData } = req.body;

      // Check for missing params
      if (!messages || !agentId) {
        return res.status(400).json({ error: 'Missing params' });
      }

      // Validate messages format
      if (!Array.isArray(messages) || messages.length === 0) {
        return res.status(400).json({ error: 'Invalid messages format' });
      }

      // Check if job description is provided in context
      if (!contextData?.targetJobDescription || contextData.targetJobDescription.trim() === '') {
        return res.status(400).json({ error: 'Missing job description' });
      }

      // Set headers for SSE (Server-Sent Events)
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      // Mock diagnosis report
      const mockReport: DiagnosisReport = {
        overallScore: 72,
        radarData: {
          dimensions: [
            { name: '技术技能', required: 90, actual: 75 },
            { name: '行业经验', required: 80, actual: 70 },
            { name: '资质证书', required: 60, actual: 50 },
            { name: '软技能', required: 70, actual: 65 },
            { name: '关键词覆盖', required: 85, actual: 80 },
          ],
        },
        skillGap: {
          matched: [
            { name: 'React', suggestion: '' },
            { name: 'TypeScript', suggestion: '' },
          ],
          weak: [
            { name: 'Vue.js', suggestion: '建议补充Vue.js项目经验' },
          ],
          missing: [
            { name: 'GraphQL', suggestion: '建议学习GraphQL基础知识' },
          ],
        },
        experienceMatches: [
          {
            requirement: '3年以上前端开发经验',
            experiences: ['ABC科技 - 高级前端工程师 (2021-至今)'],
            matchScore: 90,
            suggestion: '经验完全匹配',
          },
          {
            requirement: '熟悉React生态',
            experiences: ['开发了公司核心产品的前端架构'],
            matchScore: 85,
            suggestion: 'React经验丰富',
          },
        ],
        priorityImprovements: [
          '学习GraphQL和Docker技术栈',
          '补充更多性能优化案例',
        ],
      };

      // Simulate streaming response
      const chunks = [
        { content: JSON.stringify({ type: 'start' }) },
        { content: JSON.stringify({ type: 'report', data: mockReport }) },
        { content: JSON.stringify({ type: 'complete' }) },
      ];

      for (const chunk of chunks) {
        res.write(`data: ${JSON.stringify(chunk)}\n\n`);
      }

      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error) {
      if (!res.headersSent) {
        res.status(500).json({ error: (error as Error).message });
      }
    }
  });

  return app;
}

describe('POST /api/resume/diagnose', () => {
  let app: express.Application;

  beforeAll(() => {
    app = createMockApp();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Positive Test Cases', () => {
    it('should return DiagnosisReport for valid resume and JD', async () => {
      const requestBody = {
        messages: [{ role: 'user', content: 'Please diagnose my resume' }],
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: {
            personalInfo: { name: 'Test User' },
            sections: [],
          },
          targetJobDescription: 'Looking for a senior frontend developer with React experience',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(200);

      expect(response.headers['content-type']).toContain('text/event-stream');
      expect(response.text).toContain('data:');
    });

    it('should include all required DiagnosisReport fields', async () => {
      const requestBody = {
        messages: [{ role: 'user', content: 'Diagnose resume' }],
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: { sections: [] },
          targetJobDescription: 'Full-stack developer position',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(200);

      const text = response.text;
      expect(text).toContain('overallScore');
      expect(text).toContain('radarData');
      expect(text).toContain('skillGap');
      expect(text).toContain('experienceMatches');
      expect(text).toContain('priorityImprovements');
    });

    it('should handle detailed resume data', async () => {
      const requestBody = {
        messages: [{ role: 'user', content: 'Analyze my resume' }],
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: {
            personalInfo: {
              name: 'John Doe',
              email: 'john@example.com',
              phone: '123-456-7890',
            },
            summary: 'Senior developer with 5 years experience',
            sections: [
              {
                id: 'exp-1',
                type: 'experience',
                title: 'Work Experience',
                items: [
                  {
                    id: 'item-1',
                    title: 'Senior Frontend Developer',
                    subtitle: 'Tech Corp',
                    bullets: [{ raw: 'Led team of 5 developers' }],
                  },
                ],
              },
            ],
          },
          targetJobDescription: 'Senior Frontend Developer position requiring React, TypeScript, and leadership skills',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(200);

      expect(response.headers['content-type']).toContain('text/event-stream');
      expect(response.text).toContain('[DONE]');
    });

    it('should handle multiple messages in conversation', async () => {
      const requestBody = {
        messages: [
          { role: 'user', content: 'Please help diagnose my resume' },
          { role: 'assistant', content: 'I\'d be happy to help. Please provide your resume.' },
          { role: 'user', content: 'Here is my resume data' },
        ],
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: { sections: [] },
          targetJobDescription: 'Software Engineer position',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(200);

      expect(response.status).toBe(200);
    });
  });

  describe('Negative Test Cases', () => {
    it('should return 400 when messages is missing', async () => {
      const requestBody = {
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: {},
          targetJobDescription: 'Some job description',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(400);

      expect(response.body.error).toBe('Missing params');
    });

    it('should return 400 when agentId is missing', async () => {
      const requestBody = {
        messages: [{ role: 'user', content: 'Diagnose' }],
        contextData: {
          resumeData: {},
          targetJobDescription: 'Some job description',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(400);

      expect(response.body.error).toBe('Missing params');
    });

    it('should return 400 when targetJobDescription is empty', async () => {
      const requestBody = {
        messages: [{ role: 'user', content: 'Diagnose' }],
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: {},
          targetJobDescription: '',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(400);

      expect(response.body.error).toBe('Missing job description');
    });

    it('should return 400 when targetJobDescription is missing', async () => {
      const requestBody = {
        messages: [{ role: 'user', content: 'Diagnose' }],
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: {},
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(400);

      expect(response.body.error).toBe('Missing job description');
    });

    it('should return 400 when messages is empty array', async () => {
      const requestBody = {
        messages: [],
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: {},
          targetJobDescription: 'Some job description',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(400);

      expect(response.body.error).toBe('Invalid messages format');
    });

    it('should return 400 when messages is not an array', async () => {
      const requestBody = {
        messages: 'not an array',
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: {},
          targetJobDescription: 'Some job description',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(400);

      expect(response.body.error).toBe('Invalid messages format');
    });

    it('should return 400 when contextData is missing', async () => {
      const requestBody = {
        messages: [{ role: 'user', content: 'Diagnose' }],
        agentId: 'resume_diagnostician',
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(400);

      expect(response.body.error).toBe('Missing job description');
    });

    it('should return 400 when targetJobDescription is whitespace only', async () => {
      const requestBody = {
        messages: [{ role: 'user', content: 'Diagnose' }],
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: {},
          targetJobDescription: '   ',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(400);

      expect(response.body.error).toBe('Missing job description');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long job description', async () => {
      const longJD = 'Looking for a developer. '.repeat(500);

      const requestBody = {
        messages: [{ role: 'user', content: 'Diagnose' }],
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: { sections: [] },
          targetJobDescription: longJD,
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(200);

      expect(response.status).toBe(200);
    });

    it('should handle job description with special characters', async () => {
      const specialJD = '<script>alert("xss")</script> Looking for "developer" with \'React\' & Node.js experience! @#$%';

      const requestBody = {
        messages: [{ role: 'user', content: 'Diagnose' }],
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: { sections: [] },
          targetJobDescription: specialJD,
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(200);

      expect(response.status).toBe(200);
    });

    it('should handle missing resumeData gracefully', async () => {
      const requestBody = {
        messages: [{ role: 'user', content: 'Diagnose' }],
        agentId: 'resume_diagnostician',
        contextData: {
          targetJobDescription: 'Some position',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(200);

      expect(response.status).toBe(200);
    });

    it('should handle multiple dimensions in radar data', async () => {
      const requestBody = {
        messages: [{ role: 'user', content: 'Diagnose' }],
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: { sections: [] },
          targetJobDescription: 'Software Engineer',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(200);

      const text = response.text;
      expect(text).toContain('技术技能');
      expect(text).toContain('行业经验');
      expect(text).toContain('资质证书');
      expect(text).toContain('软技能');
      expect(text).toContain('关键词覆盖');
    });

    it('should handle streaming response format correctly', async () => {
      const requestBody = {
        messages: [{ role: 'user', content: 'Diagnose' }],
        agentId: 'resume_diagnostician',
        contextData: {
          resumeData: { sections: [] },
          targetJobDescription: 'Developer position',
        },
      };

      const response = await request(app)
        .post('/api/resume/diagnose')
        .send(requestBody)
        .expect(200);

      const lines = response.text.split('\n').filter(line => line.trim());
      
      // Check that all lines follow SSE format
      lines.forEach(line => {
        expect(line.startsWith('data: ')).toBe(true);
      });

      // Check for [DONE] marker
      expect(response.text).toContain('data: [DONE]');
    });
  });
});
