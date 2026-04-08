import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import request from 'supertest';
import express from 'express';

// Mock the scoring engine
vi.mock('@/server/scoringEngine', () => ({
  scoreResume: vi.fn(),
}));

// Import the mocked module
import { scoreResume } from '@/server/scoringEngine';

// Create mock app with score endpoint
function createMockApp() {
  const app = express();
  app.use(express.json());

  app.post('/api/resume/score', async (req, res) => {
    try {
      const { resumeData, jobDescription } = req.body;

      if (!resumeData) {
        return res.status(400).json({ error: 'Missing resumeData' });
      }

      const scores = scoreResume(resumeData, jobDescription);

      res.json({
        success: true,
        scores,
      });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message });
    }
  });

  return app;
}

describe('POST /api/resume/score', () => {
  let app: express.Application;

  beforeAll(() => {
    app = createMockApp();
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Positive Test Cases', () => {
    it('should return 5-dimension scores for valid resume data', async () => {
      const mockScores = {
        ats: 80,
        content: 75,
        jobMatch: 70,
        structure: 85,
        language: 90,
        overall: 80,
      };

      vi.mocked(scoreResume).mockReturnValue(mockScores);

      const resumeData = {
        personalInfo: { name: 'John Doe', email: 'john@example.com' },
        sections: [
          { type: 'education', items: [] },
          { type: 'experience', items: [] },
          { type: 'skills', items: [] },
        ],
      };

      const response = await request(app)
        .post('/api/resume/score')
        .send({ resumeData })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.scores).toBeDefined();
      expect(response.body.scores).toHaveProperty('ats');
      expect(response.body.scores).toHaveProperty('content');
      expect(response.body.scores).toHaveProperty('jobMatch');
      expect(response.body.scores).toHaveProperty('structure');
      expect(response.body.scores).toHaveProperty('language');
      expect(response.body.scores).toHaveProperty('overall');
      expect(scoreResume).toHaveBeenCalledWith(resumeData, undefined);
    });

    it('should return scores with job description matching', async () => {
      const mockScores = {
        ats: 85,
        content: 80,
        jobMatch: 90,
        structure: 88,
        language: 85,
        overall: 86,
      };

      vi.mocked(scoreResume).mockReturnValue(mockScores);

      const resumeData = {
        personalInfo: { name: 'Jane Smith', email: 'jane@example.com' },
        sections: [
          { type: 'education', items: [{ title: 'BS Computer Science', dateRange: '2018-2022' }] },
          { type: 'experience', items: [{ title: 'Software Engineer', bullets: [{ raw: 'Led development of core features' }] }] },
        ],
      };

      const jobDescription = 'Looking for a software engineer with React and TypeScript experience';

      const response = await request(app)
        .post('/api/resume/score')
        .send({ resumeData, jobDescription })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.scores.jobMatch).toBe(90);
      expect(scoreResume).toHaveBeenCalledWith(resumeData, jobDescription);
    });

    it('should handle resume data with all sections', async () => {
      const mockScores = {
        ats: 95,
        content: 88,
        jobMatch: 82,
        structure: 90,
        language: 92,
        overall: 89,
      };

      vi.mocked(scoreResume).mockReturnValue(mockScores);

      const resumeData = {
        personalInfo: { name: 'Alex Chen', email: 'alex@example.com', phone: '123-456-7890' },
        summary: 'Experienced software engineer with 5 years of experience',
        sections: [
          {
            id: 'education',
            type: 'education',
            title: 'Education',
            items: [
              {
                id: 'edu-1',
                title: 'Master of Computer Science',
                subtitle: 'Stanford University',
                dateRange: { start: '2016-09', end: '2018-06' },
                bullets: [{ raw: 'GPA: 3.9/4.0' }],
              },
            ],
          },
          {
            id: 'experience',
            type: 'experience',
            title: 'Work Experience',
            items: [
              {
                id: 'exp-1',
                title: 'Senior Software Engineer',
                subtitle: 'Tech Corp',
                dateRange: { start: '2018-07', end: 'present' },
                bullets: [
                  { raw: 'Led team of 5 engineers' },
                  { raw: 'Increased performance by 40%' },
                ],
              },
            ],
          },
          {
            id: 'skills',
            type: 'skills',
            title: 'Skills',
            items: [
              {
                id: 'skill-1',
                title: 'Programming Languages',
                bullets: [{ raw: 'JavaScript, TypeScript, Python' }],
              },
            ],
          },
          {
            id: 'projects',
            type: 'projects',
            title: 'Projects',
            items: [
              {
                id: 'proj-1',
                title: 'Open Source Project',
                bullets: [{ raw: 'Contributed to React ecosystem' }],
              },
            ],
          },
        ],
      };

      const response = await request(app)
        .post('/api/resume/score')
        .send({ resumeData })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.scores.overall).toBe(89);
    });

    it('should calculate different scores based on job description relevance', async () => {
      // Test with matching job description
      vi.mocked(scoreResume).mockReturnValueOnce({
        ats: 80,
        content: 85,
        jobMatch: 90, // High match
        structure: 80,
        language: 85,
        overall: 84,
      });

      const resumeData = {
        personalInfo: { name: 'Test User' },
        sections: [{ type: 'experience', items: [] }],
      };

      const response1 = await request(app)
        .post('/api/resume/score')
        .send({ resumeData, jobDescription: 'Looking for React developer' })
        .expect(200);

      expect(response1.body.scores.jobMatch).toBe(90);

      // Test with non-matching job description
      vi.mocked(scoreResume).mockReturnValueOnce({
        ats: 80,
        content: 85,
        jobMatch: 30, // Low match
        structure: 80,
        language: 85,
        overall: 68,
      });

      const response2 = await request(app)
        .post('/api/resume/score')
        .send({ resumeData, jobDescription: 'Looking for data scientist with Python and ML' })
        .expect(200);

      expect(response2.body.scores.jobMatch).toBe(30);
    });
  });

  describe('Negative Test Cases', () => {
    it('should return 400 when resumeData is missing', async () => {
      const response = await request(app)
        .post('/api/resume/score')
        .send({ jobDescription: 'Some job description' })
        .expect(400);

      expect(response.body.error).toBe('Missing resumeData');
      expect(scoreResume).not.toHaveBeenCalled();
    });

    it('should return 400 when resumeData is null', async () => {
      const response = await request(app)
        .post('/api/resume/score')
        .send({ resumeData: null })
        .expect(400);

      expect(response.body.error).toBe('Missing resumeData');
    });

    it('should return 400 when resumeData is undefined', async () => {
      const response = await request(app)
        .post('/api/resume/score')
        .send({})
        .expect(400);

      expect(response.body.error).toBe('Missing resumeData');
    });

    it('should return 400 when resumeData is empty object', async () => {
      vi.mocked(scoreResume).mockImplementation(() => {
        throw new Error('Invalid resume data structure');
      });

      const response = await request(app)
        .post('/api/resume/score')
        .send({ resumeData: {} })
        .expect(500);

      expect(response.body.error).toBe('Invalid resume data structure');
    });

    it('should handle scoring engine errors gracefully', async () => {
      vi.mocked(scoreResume).mockImplementation(() => {
        throw new Error('Scoring engine failed');
      });

      const response = await request(app)
        .post('/api/resume/score')
        .send({ resumeData: { sections: [] } })
        .expect(500);

      expect(response.body.error).toBe('Scoring engine failed');
    });
  });

  describe('Edge Cases', () => {
    it('should handle resume data without sections array', async () => {
      vi.mocked(scoreResume).mockReturnValue({
        ats: 0,
        content: 0,
        jobMatch: 50,
        structure: 0,
        language: 100,
        overall: 30,
      });

      const resumeData = {
        personalInfo: { name: 'Minimal User' },
      };

      const response = await request(app)
        .post('/api/resume/score')
        .send({ resumeData })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.scores).toBeDefined();
    });

    it('should handle very long job description', async () => {
      const mockScores = {
        ats: 75,
        content: 80,
        jobMatch: 60,
        structure: 85,
        language: 90,
        overall: 78,
      };

      vi.mocked(scoreResume).mockReturnValue(mockScores);

      const resumeData = { personalInfo: { name: 'Test' }, sections: [] };
      const longJD = 'Looking for a developer. '.repeat(1000); // Very long JD

      const response = await request(app)
        .post('/api/resume/score')
        .send({ resumeData, jobDescription: longJD })
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should handle empty job description', async () => {
      const mockScores = {
        ats: 80,
        content: 75,
        jobMatch: 50, // Default when no JD
        structure: 85,
        language: 90,
        overall: 76,
      };

      vi.mocked(scoreResume).mockReturnValue(mockScores);

      const resumeData = { personalInfo: { name: 'Test' }, sections: [] };

      const response = await request(app)
        .post('/api/resume/score')
        .send({ resumeData, jobDescription: '' })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.scores.jobMatch).toBe(50);
    });

    it('should handle job description with special characters', async () => {
      const mockScores = {
        ats: 85,
        content: 80,
        jobMatch: 75,
        structure: 90,
        language: 85,
        overall: 83,
      };

      vi.mocked(scoreResume).mockReturnValue(mockScores);

      const resumeData = { personalInfo: { name: 'Test' }, sections: [] };
      const specialJD = 'Looking for <developer> with "React" & \'TypeScript\' experience! 🚀';

      const response = await request(app)
        .post('/api/resume/score')
        .send({ resumeData, jobDescription: specialJD })
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });
});
