/**
 * ============================================================
 * CareerAI Backend Service
 * ============================================================
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const multer = require('multer');
const { handleChatRequest, handleDiagnoseRequest, updateUserProfile, getDynamicPrompts, updateJobFilters, searchJobs, getSession, getSessionCount } = require('./api');
const { validateFile, parseResume } = require('./resumeParser');
const { scoreResume } = require('./scoringEngine');
const careerAssessmentRoutes = require('./careerAssessment');
const { createAuthMiddleware, createAuthRouter, getDefaultAuthStore } = require('./authRoutes');
const { createAdminRouter } = require('./adminRoutes');

const PORT = process.env.PORT || 3001;
const app = express();
const authStore = getDefaultAuthStore();
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 10 * 1024 * 1024 },
});

// Security: Helmet middleware for security headers
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
            workerSrc: ["'self'", "blob:"],
        },
    },
    crossOriginEmbedderPolicy: false,
}));

// Security: CORS with specific origins
const defaultAllowedOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000', 'http://127.0.0.1:3000'];
const configuredAllowedOrigins = process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map(origin => origin.trim()).filter(Boolean)
    : [];
const allowedOrigins = Array.from(new Set([
    ...configuredAllowedOrigins,
    ...(process.env.NODE_ENV === 'production' ? [] : defaultAllowedOrigins),
]));

app.use(cors({ 
    origin: function(origin, callback) {
        // Allow requests with no origin (mobile apps, curl, etc.)
        if (!origin) return callback(null, true);
        if (allowedOrigins.indexOf(origin) !== -1 || allowedOrigins.includes('*')) {
            callback(null, true);
        } else {
            console.warn(`[CORS] Blocked origin: ${origin}`);
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Session-Id'],
    credentials: true
}));

// Security: Rate limiting
const globalLimiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10), // 100 requests per window
    message: { error: 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
});
app.use('/api', globalLimiter);

// Stricter rate limiting for chat endpoint
const chatLimiter = rateLimit({
    windowMs: 60000, // 1 minute
    max: parseInt(process.env.CHAT_RATE_LIMIT_MAX || '10', 10), // 10 chat requests per minute
    message: { error: 'Chat rate limit exceeded. Please slow down.' },
    standardHeaders: true,
    legacyHeaders: false,
});

app.use(express.json({ limit: '10mb' }));
app.use('/api/auth', createAuthRouter({ store: authStore }));
app.use(createAuthMiddleware(authStore));
app.use('/api/admin', createAdminRouter({ store: authStore }));

// --- Middleware: Extract Session ID ---
app.use((req, res, next) => {
    req.sessionId = req.authUser ? `user_${req.authUser.id}` : (req.headers['x-session-id'] || 'default_guest');
    next();
});

// --- API Routes ---

/**
 * 0. 健康检查 (Health Check)
 */
app.get('/api/health', (req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
});

/**
 * 1. 聊天接口 (Streaming Support) - Rate limited
 */
app.post('/api/chat', chatLimiter, async (req, res) => {
  try {
    const { messages, agentId, contextData } = req.body;
    console.log(`[Chat] Received request for agent: ${agentId}`);
    if (!messages || !agentId) return res.status(400).json({ error: "Missing params" });
    
    // Pass 'res' to enable streaming
    await handleChatRequest(messages, agentId, contextData, req.sessionId, res);
    
  } catch (error) {
    console.error("[Chat] Error processing request:", error);
    if (!res.headersSent) {
        res.status(500).json({ error: error.message });
    }
  }
});

/**
 * 1.1 简历诊断接口 (Streaming Support)
 */
app.post('/api/resume/diagnose', chatLimiter, async (req, res) => {
  try {
    const { messages, agentId, contextData } = req.body;
    console.log(`[Diagnose] Received request for agent: ${agentId}`);
    if (!messages || !agentId) return res.status(400).json({ error: "Missing params" });
    
    await handleDiagnoseRequest(messages, agentId, contextData, req.sessionId, res);
  } catch (error) {
    console.error("[Diagnose] Error processing request:", error);
    if (!res.headersSent) {
        res.status(500).json({ error: error.message });
    }
  }
});

/**
 * 2. 获取动态提示词 (Prompt Helper)
 */
app.post('/api/prompts', async (req, res) => {
    try {
        const { agentId } = req.body;
        if (!agentId) return res.status(400).json({ error: "Missing agentId" });
        const prompts = await getDynamicPrompts(req.sessionId, agentId);
        res.json({ prompts });
    } catch (error) {
        console.error("Prompt Error", error);
        res.status(500).json({ error: "Failed to generate prompts", prompts: [] });
    }
});

/**
 * 3. 职位筛选与画像更新
 */
app.post('/api/jobs/filter', (req, res) => {
    try {
        const { criteria, persona } = req.body;
        const memory = getSession(req.sessionId);
        if (persona && Array.isArray(persona)) {
            memory.contexts.job_matcher.user_persona = persona;
        }
        const result = updateJobFilters(req.sessionId, criteria || {});
        res.json(result);
    } catch (error) {
        console.error("Job Filter Error", error);
        res.status(500).json({ error: "Failed to update job filters" });
    }
});

/**
 * 4. 实时职位搜索
 */
app.post('/api/jobs/search', async (req, res) => {
    try {
        const { location, role, personaTags, resumeSummary } = req.body;
        const jobs = await searchJobs(location, role, personaTags, resumeSummary);
        res.json({ jobs });
    } catch (e) {
        console.error("Job Search API Error", e);
        res.status(500).json({ error: e.message, jobs: [] });
    }
});

/**
 * 5. 用户档案 (Get & Post)
 */
app.get('/api/profile', (req, res) => {
    try {
        if (req.authUser) {
            return res.json(authStore.getProfile(req.authUser.id));
        }
        const memory = getSession(req.sessionId);
        res.json(memory.profile || {});
    } catch (error) {
        console.error("Profile Get Error", error);
        res.status(500).json({ error: "Failed to get profile" });
    }
});

app.post('/api/profile', async (req, res) => {
    try {
        if (req.authUser) {
            authStore.updateProfile(req.authUser.id, req.body);
            return res.json({ success: true });
        }
        updateUserProfile(req.sessionId, req.body);
        res.json({ success: true });
    } catch (error) {
        console.error("Profile Update Error", error);
        res.status(500).json({ error: "Failed to update profile" });
    }
});

/**
 * 6. 调试接口：查看当前后端内存状态
 * SECURITY: Only enable in development
 */
if (process.env.NODE_ENV !== 'production') {
    app.get('/api/debug/memory', (req, res) => {
        try {
            const memory = getSession(req.sessionId);
            res.json({
                profile: memory.profile,
                contexts: memory.contexts,
                sessionCount: getSessionCount(),
                note: 'Debug endpoint - only available in development'
            });
        } catch (error) {
            console.error("Debug Memory Error", error);
            res.status(500).json({ error: "Failed to get memory" });
        }
    });
}

/**
 * 7. 简历上传与解析
 * Supports DOCX and PDF file parsing
 */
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

        console.log(`[Resume Upload] Processing ${originalname} (${validation.mimeType})`);

        // Parse the resume
        const result = await parseResume(buffer, validation.mimeType);

        res.json({
            success: true,
            parsed: result,
        });
    } catch (error) {
        console.error('[Resume Upload] Error:', error);
        res.status(500).json({ error: error.message || 'Parse failed' });
    }
});

/**
 * 8. 简历评分接口 (Resume Scoring)
 * Five-dimension scoring: ATS, Content, JobMatch, Structure, Language
 * NOTE: Scores are estimates only, NOT from real ATS systems
 */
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
    console.error('Scoring error:', error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * 8.5 PDF Export — overlay AI-optimized text onto original PDF
 * Preserves original document layout, fonts, and formatting.
 */
app.post('/api/resume/export-pdf', upload.single('file'), async (req, res) => {
  try {
    const { modifications } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'Missing PDF file' });
    }

    let mods;
    try {
      mods = typeof modifications === 'string' ? JSON.parse(modifications) : modifications;
    } catch {
      return res.status(400).json({ error: 'Invalid modifications JSON' });
    }

    if (!Array.isArray(mods) || mods.length === 0) {
      // No modifications — just return the original file
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', 'attachment; filename="resume.pdf"');
      return res.send(file.buffer);
    }

    const { editOriginalPdf } = require('./pdfExport');
    const modifiedPdf = await editOriginalPdf(file.buffer, mods);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="resume_optimized.pdf"');
    res.send(modifiedPdf);
  } catch (error) {
    console.error('[pdf-export] Error:', error);
    res.status(500).json({ error: error.message || 'PDF export failed' });
  }
});

/**
 * 9. 生涯规划评估路由 (Career Assessment Routes)
 */
app.use('/api/career', careerAssessmentRoutes);

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = require("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, '..', 'dist', 'index.html'));
    });
  }

  // --- Server Start ---
  // Listen on 0.0.0.0 to ensure availability across network interfaces
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`👉 API ready at http://127.0.0.1:${PORT}/api/health`);
    console.log(`🔒 Security: Helmet enabled, CORS restricted, Rate limiting active`);
  });
}

startServer();
