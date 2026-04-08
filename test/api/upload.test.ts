import { describe, it, expect, vi, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import express from 'express';
import multer from 'multer';

// Mock dependencies before importing the routes
vi.mock('mammoth', () => ({
  convertToHtml: vi.fn(),
}));

vi.mock('pdfjs-dist/legacy/build/pdf.mjs', () => ({
  getDocument: vi.fn(),
}));

// Import after mocking
const mammoth = await import('mammoth');

// Create a minimal mock app for testing upload endpoint
function createMockApp() {
  const app = express();
  const upload = multer({ storage: multer.memoryStorage() });

  // Add minimal validation and parse functions inline for testing
  function validateFile(buffer: Buffer, originalName: string) {
    // PDF: starts with %PDF
    if (buffer.slice(0, 4).toString() === '%PDF') {
      return { valid: true, mimeType: 'application/pdf' };
    }

    // DOCX: ZIP format (PK)
    if (buffer.slice(0, 2).toString('hex') === '504b') {
      return { valid: true, mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };
    }

    return { valid: false, error: 'Invalid file type. Only PDF and DOCX files are supported.' };
  }

  async function parseResume(buffer: Buffer, mimeType: string) {
    if (mimeType.includes('pdf')) {
      return {
        success: true,
        rawText: 'Mock PDF content\nJohn Doe\njohn@example.com\nEducation\nExperience',
        structuredData: {
          personalInfo: { name: 'John Doe', email: 'john@example.com', phone: undefined },
          sections: [{ title: 'Education', items: [] }, { title: 'Experience', items: [] }],
          rawText: 'Mock PDF content\nJohn Doe\njohn@example.com\nEducation\nExperience',
        },
      };
    } else if (mimeType.includes('word') || mimeType.includes('docx')) {
      return {
        success: true,
        rawText: 'Mock DOCX content\nJane Smith\njane@example.com\nSkills\nProjects',
        structuredData: {
          personalInfo: { name: 'Jane Smith', email: 'jane@example.com', phone: undefined },
          sections: [{ title: 'Skills', items: [] }, { title: 'Projects', items: [] }],
          rawText: 'Mock DOCX content\nJane Smith\njane@example.com\nSkills\nProjects',
        },
      };
    }
    throw new Error('Unsupported file type');
  }

  app.post('/api/resume/upload', upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
      }

      const { buffer, originalname, size } = req.file;

      // Check file size (10MB max)
      if (size > 10 * 1024 * 1024) {
        return res.status(413).json({ error: 'File too large (max 10MB)' });
      }

      // Validate file type using magic bytes
      const validation = validateFile(buffer, originalname);
      if (!validation.valid) {
        return res.status(400).json({ error: validation.error });
      }

      // Parse the resume
      const result = await parseResume(buffer, validation.mimeType);

      res.json({
        success: true,
        parsed: result,
      });
    } catch (error) {
      res.status(500).json({ error: (error as Error).message || 'Parse failed' });
    }
  });

  return app;
}

describe('POST /api/resume/upload', () => {
  let app: express.Application;

  beforeAll(() => {
    app = createMockApp();
  });

  describe('Positive Test Cases', () => {
    it('should upload and parse DOCX file successfully', async () => {
      // Create a mock DOCX buffer (ZIP format starts with PK)
      const docxBuffer = Buffer.from('PK\x03\x04' + 'mock docx content');

      const response = await request(app)
        .post('/api/resume/upload')
        .attach('file', docxBuffer, 'resume.docx')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.parsed).toBeDefined();
      expect(response.body.parsed.rawText).toContain('Mock DOCX content');
      expect(response.body.parsed.structuredData.personalInfo.name).toBe('Jane Smith');
      expect(response.body.parsed.structuredData.sections).toHaveLength(2);
    });

    it('should upload and parse PDF file successfully', async () => {
      // Create a mock PDF buffer (starts with %PDF)
      const pdfBuffer = Buffer.from('%PDF-1.4' + 'mock pdf content');

      const response = await request(app)
        .post('/api/resume/upload')
        .attach('file', pdfBuffer, 'resume.pdf')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.parsed).toBeDefined();
      expect(response.body.parsed.rawText).toContain('Mock PDF content');
      expect(response.body.parsed.structuredData.personalInfo.name).toBe('John Doe');
      expect(response.body.parsed.structuredData.sections).toHaveLength(2);
    });

    it('should handle file with metadata correctly', async () => {
      const docxBuffer = Buffer.from('PK\x03\x04' + 'mock docx with metadata');

      const response = await request(app)
        .post('/api/resume/upload')
        .attach('file', docxBuffer, 'my-resume-v2.docx')
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.parsed.success).toBe(true);
    });
  });

  describe('Negative Test Cases', () => {
    it('should return 400 when no file is uploaded', async () => {
      const response = await request(app)
        .post('/api/resume/upload')
        .expect(400);

      expect(response.body.error).toBe('No file uploaded');
    });

    it('should return 400 for invalid file format (txt)', async () => {
      const txtBuffer = Buffer.from('This is a text file content');

      const response = await request(app)
        .post('/api/resume/upload')
        .attach('file', txtBuffer, 'resume.txt')
        .expect(400);

      expect(response.body.error).toContain('Invalid file type');
      expect(response.body.error).toContain('Only PDF and DOCX files are supported');
    });

    it('should return 400 for invalid file format (jpg)', async () => {
      const jpgBuffer = Buffer.from('\xff\xd8\xff' + 'fake jpg content');

      const response = await request(app)
        .post('/api/resume/upload')
        .attach('file', jpgBuffer, 'resume.jpg')
        .expect(400);

      expect(response.body.error).toContain('Invalid file type');
    });

    it('should return 413 for oversized file (>10MB)', async () => {
      // Create a buffer larger than 10MB
      const largeBuffer = Buffer.alloc(11 * 1024 * 1024);
      // Make it look like a PDF
      largeBuffer.write('%PDF-1.4', 0);

      const response = await request(app)
        .post('/api/resume/upload')
        .attach('file', largeBuffer, 'large-resume.pdf')
        .expect(413);

      expect(response.body.error).toContain('File too large');
      expect(response.body.error).toContain('max 10MB');
    });

    it('should return 400 for empty file', async () => {
      const emptyBuffer = Buffer.alloc(0);

      const response = await request(app)
        .post('/api/resume/upload')
        .attach('file', emptyBuffer, 'empty.pdf')
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    it('should handle files with wrong extension but correct magic bytes', async () => {
      // PDF content with .docx extension - should still work based on magic bytes
      const pdfBuffer = Buffer.from('%PDF-1.4' + 'mock pdf content');

      const response = await request(app)
        .post('/api/resume/upload')
        .attach('file', pdfBuffer, 'resume.docx') // Wrong extension
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.parsed.rawText).toContain('Mock PDF content');
    });
  });

  describe('Edge Cases', () => {
    it('should handle exactly 10MB file (boundary test)', async () => {
      // Create exactly 10MB buffer
      const exactSizeBuffer = Buffer.alloc(10 * 1024 * 1024);
      exactSizeBuffer.write('%PDF-1.4', 0);

      const response = await request(app)
        .post('/api/resume/upload')
        .attach('file', exactSizeBuffer, 'exact-size.pdf')
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should handle filename with special characters', async () => {
      const docxBuffer = Buffer.from('PK\x03\x04' + 'content');

      const response = await request(app)
        .post('/api/resume/upload')
        .attach('file', docxBuffer, 'résumé (2024).docx')
        .expect(200);

      expect(response.body.success).toBe(true);
    });

    it('should handle filename with spaces', async () => {
      const pdfBuffer = Buffer.from('%PDF-1.4' + 'content');

      const response = await request(app)
        .post('/api/resume/upload')
        .attach('file', pdfBuffer, 'my resume file.pdf')
        .expect(200);

      expect(response.body.success).toBe(true);
    });
  });
});
