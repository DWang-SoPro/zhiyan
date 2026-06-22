const { AGENT_PROMPTS } = require('./agents');
const fetch = globalThis.fetch || require('node-fetch');

// Config - Load from environment variables
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEFAULT_DASHSCOPE_URL = 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions';
const DEFAULT_DEEPSEEK_URL = 'https://api.deepseek.com/chat/completions';

function getLLMConfig() {
    const explicitProvider = (process.env.DEEPSEEK_PROVIDER || '').trim().toLowerCase();
    const explicitUrl = (process.env.DEEPSEEK_URL || '').trim();

    if (explicitUrl) {
        const provider = explicitUrl.includes('api.deepseek.com') ? 'deepseek' : 'dashscope';
        return {
            provider,
            url: explicitUrl,
            model: (process.env.DEEPSEEK_MODEL || '').trim() || (provider === 'deepseek' ? 'deepseek-v4-flash' : 'deepseek-v3')
        };
    }

    const provider = explicitProvider === 'deepseek' ? 'deepseek' : 'dashscope';
    return {
        provider,
        url: provider === 'deepseek' ? DEFAULT_DEEPSEEK_URL : DEFAULT_DASHSCOPE_URL,
        model: (process.env.DEEPSEEK_MODEL || '').trim() || (provider === 'deepseek' ? 'deepseek-v4-flash' : 'deepseek-v3')
    };
}

const LLM_CONFIG = getLLMConfig();

if (!DEEPSEEK_API_KEY) {
    console.error('[LLM] DEEPSEEK_API_KEY environment variable is missing. Chat requests will return a configuration error.');
}

// Memory Storage with TTL
const sessions = new Map();
const SESSION_TTL_MS = parseInt(process.env.SESSION_TTL_HOURS || '24', 10) * 60 * 60 * 1000;
const MAX_SESSIONS = parseInt(process.env.SESSION_MAX_COUNT || '1000', 10);

// Session cleanup job
setInterval(() => {
    const now = Date.now();
    let cleaned = 0;
    for (const [sessionId, session] of sessions.entries()) {
        if (now - session.lastAccess > SESSION_TTL_MS) {
            sessions.delete(sessionId);
            cleaned++;
        }
    }
    if (cleaned > 0) {
        console.log(`[Session Cleanup] Removed ${cleaned} expired sessions`);
    }
}, 60 * 60 * 1000); // Run every hour

function getSession(sessionId) {
    if (!sessionId) return getDefaultMemory(); 
    if (!sessions.has(sessionId)) {
        // Check session limit
        if (sessions.size >= MAX_SESSIONS) {
            // Remove oldest session
            const oldest = sessions.entries().next().value;
            if (oldest) {
                sessions.delete(oldest[0]);
                console.log(`[Session Limit] Removed oldest session: ${oldest[0]}`);
            }
        }
        sessions.set(sessionId, getDefaultMemory());
    }
    const session = sessions.get(sessionId);
    session.lastAccess = Date.now();
    return session;
}

function getSessionCount() {
    return sessions.size;
}

function getDefaultMemory() {
    return {
        profile: {}, // Shared User Profile (The Context)
        contexts: {
            career_planner: [],
            resume_coach: [],
            job_matcher: [],
            treehole_listener: []
        },
        lastAccess: Date.now()
    };
}

function updateUserProfile(sessionId, profileData) {
  const memory = getSession(sessionId);
  if (profileData.skills && memory.profile.skills) {
      const mergedSkills = Array.from(new Set([...memory.profile.skills, ...profileData.skills]));
      profileData.skills = mergedSkills;
  }
  memory.profile = { ...memory.profile, ...profileData };
  console.log(`[Memory] Updated profile for ${sessionId}:`);
}

function getOptimalMaxTokens(agentId) {
    switch (agentId) {
        case 'resume_coach': return 4000;
        case 'resume_generator': return 4096;
        case 'resume_optimizer': return 4096;
        case 'resume_diagnostician': return 8192;
        case 'career_planner': return 4096; 
        case 'treehole_listener': return 1024;
        default: return 2048;
    }
}

function getOptimalTemperature(agentId) {
    switch (agentId) {
        case 'resume_coach': return 0.2;
        case 'resume_generator': return 0.7;
        case 'resume_optimizer': return 0.3;
        case 'resume_diagnostician': return 0.2;
        case 'treehole_listener': return 1.3;
        default: return 1.0;
    }
}

function buildUpstreamErrorMessage(status, errText) {
    const compactError = (errText || '').replace(/\s+/g, ' ').trim();
    const isAuthError = status === 401 || /invalid_api_key|Incorrect API key/i.test(compactError);

    if (isAuthError) {
        if (LLM_CONFIG.provider === 'dashscope') {
            return 'LLM 认证失败：当前后端正在使用 DashScope。请确认 `.env` 中的 `DEEPSEEK_API_KEY` 来自 DashScope；如果你要使用 DeepSeek 官方接口，请在 `.env` 中设置 `DEEPSEEK_PROVIDER=deepseek`，并可选配置 `DEEPSEEK_URL` 与 `DEEPSEEK_MODEL=deepseek-chat`。';
        }

        return 'LLM 认证失败：当前后端正在使用 DeepSeek 官方接口。请确认 `.env` 中的 `DEEPSEEK_API_KEY` 来自 DeepSeek 官方平台；如果你要使用 DashScope，请在 `.env` 中设置 `DEEPSEEK_PROVIDER=dashscope`，并使用 DashScope key。';
    }

    return `LLM 请求失败（${status}）：${compactError.slice(0, 300)}`;
}

/**
 * Sanitize user input to prevent prompt injection
 * @param {string} input - User input string
 * @returns {string} - Sanitized string
 */
function sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    // Remove potentially harmful XML-like tags that could confuse the AI
    return input
        .replace(/<\/?(system|user|assistant|data_mindmap|update_profile|suggestions|search_params|data_persona)[^>]*>/gi, '')
        .replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F]/g, '') // Remove control characters
        .trim();
}

/**
 * Validate message array structure
 * @param {Array} messages - Array of message objects
 * @returns {boolean} - Whether messages are valid
 */
function validateMessages(messages) {
    if (!Array.isArray(messages) || messages.length === 0) {
        return false;
    }
    // Limit conversation length to prevent token abuse
    if (messages.length > 50) {
        return false;
    }
    return messages.every(msg => {
        if (!msg || typeof msg !== 'object') return false;
        if (!['user', 'assistant'].includes(msg.role)) return false;
        if (typeof msg.content !== 'string') return false;
        // Limit individual message length
        if (msg.content.length > 10000) return false;
        return true;
    });
}

/**
 * Call DeepSeek (Primary Engine) - Supporting Stream
 * 重构版：增加 Buffer 处理和 TextDecoder，解决 Node.js fetch 流解析问题
 */
async function streamDeepSeek(systemPrompt, messages, agentId, res, skipReasoning = false) {
    console.log(`[LLM] Stream requested via ${LLM_CONFIG.provider} (${agentId})...`);
    const writeStreamError = (message) => {
        res.write(`data: ${JSON.stringify({ error: message })}\n\n`);
        res.end();
    };
    
    if (!DEEPSEEK_API_KEY) {
        writeStreamError('LLM 未配置：缺少 `.env` 中的 `DEEPSEEK_API_KEY`。');
        return;
    }

    const payload = {
        model: LLM_CONFIG.model,
        messages: [
            { role: "system", content: systemPrompt },
            ...messages 
        ],
        temperature: getOptimalTemperature(agentId),
        max_tokens: getOptimalMaxTokens(agentId),
        stream: true 
    };

    try {
        const response = await fetch(LLM_CONFIG.url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${DEEPSEEK_API_KEY}`
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errText = await response.text();
            const message = buildUpstreamErrorMessage(response.status, errText);
            console.error(`[LLM] Upstream error from ${LLM_CONFIG.provider}:`, response.status, errText);
            writeStreamError(message);
            return;
        }

        // --- Robust Stream Handler (Buffer + Decoder) ---
        const stream = response.body;
        // 兼容不同 Node 环境的 TextDecoder
        const TextDecoder = globalThis.TextDecoder || require('util').TextDecoder;
        const decoder = new TextDecoder("utf-8");
        let buffer = "";

        // 处理数据块的核心逻辑
        const processChunk = (chunk) => {
             // 1. 解码：确保二进制数据正确转为字符串
             const text = typeof chunk === 'string' ? chunk : decoder.decode(chunk, { stream: true });
             buffer += text;
             
             // 2. 分割：按行分割 SSE 消息
             const lines = buffer.split('\n');
             // 保留最后一行（可能是半截数据），等待下一个 chunk 拼接
             buffer = lines.pop(); 

             for (const line of lines) {
                 const trimmed = line.trim();
                 if (!trimmed) continue;
                 
                 if (trimmed === 'data: [DONE]') {
                     res.write('data: [DONE]\n\n');
                     return;
                 }
                 
                 if (trimmed.startsWith('data: ')) {
                     try {
                         const jsonStr = trimmed.replace('data: ', '');
                         const json = JSON.parse(jsonStr);
                         
                         // 3. 字段兼容：同时获取 content 和 reasoning_content (针对 R1 模型)
                         const content = json.choices[0]?.delta?.content || "";
                         const reasoning = json.choices[0]?.delta?.reasoning_content || "";
                         
                         // 逐条优化等场景不需要思考过程，只推送正文
                         const output = skipReasoning ? content : (content || reasoning);
                         
                         if (output) {
                             res.write(`data: ${JSON.stringify({ content: output })}\n\n`);
                         }
                      } catch (e) {
                          console.warn('[LLM] Ignored malformed SSE line:', e.message);
                      }
                  }
             }
        };

        // 兼容 Node-fetch (Stream) 和 Native Fetch (Async Iterator)
        if (stream.on) {
            stream.on('data', (chunk) => processChunk(chunk));
            stream.on('end', () => res.end());
            stream.on('error', (err) => {
                console.error("Stream Error", err);
                res.end();
            });
        } else {
            // Node 18+ 原生 fetch
            try {
                for await (const chunk of stream) {
                    processChunk(chunk);
                }
                res.end();
            } catch (err) {
                console.error("Async Iterator Error", err);
                res.end();
            }
        }
        
    } catch (e) {
        console.error("DeepSeek Connection Error", e);
        writeStreamError("Error: " + e.message);
    }
}

/**
 * Unified Chat Handler (Supports Stream)
 */
async function handleChatRequest(messages, agentId, contextData, sessionId, res) {
    // Validate input
    if (!validateMessages(messages)) {
        res.status(400).json({ error: "Invalid messages format or length exceeded" });
        return;
    }

    // Validate agentId
    const validAgents = ['career_planner', 'resume_coach', 'job_matcher', 'treehole_listener', 'resume_generator', 'resume_optimizer', 'resume_diagnostician'];
    if (!validAgents.includes(agentId)) {
        res.status(400).json({ error: "Invalid agentId" });
        return;
    }

    const memory = getSession(sessionId);

    // 1. Context Engineering
    let systemPrompt = AGENT_PROMPTS[agentId] || "You are a helpful assistant.";
    
    // Inject Profile Context (sanitized)
    const p = memory.profile;
    const hasProfile = Object.keys(p).length > 0;
    
    if (hasProfile) {
        systemPrompt += `\n\n【当前用户画像 (实时记忆)】\n`;
        if (p.name) systemPrompt += `- 姓名: ${sanitizeInput(p.name)}\n`;
        if (p.gender) systemPrompt += `- 性别: ${sanitizeInput(p.gender)}\n`;
        if (p.school || p.major || p.education) {
            systemPrompt += `- 学历: ${sanitizeInput(p.school || '')} ${sanitizeInput(p.major || '')} ${sanitizeInput(p.education || '')}\n`;
        }
        if (p.skills && p.skills.length) {
            const sanitizedSkills = p.skills.map(s => sanitizeInput(s)).join(', ');
            systemPrompt += `- 技能栈: ${sanitizedSkills}\n`;
        }
        if (p.careerGoal) systemPrompt += `- 职业目标: ${sanitizeInput(p.careerGoal)}\n`;
        if (p.mbti) systemPrompt += `- MBTI: ${sanitizeInput(p.mbti)}\n`;
    }

    // Inject Task Specific Context (sanitized)
    if (contextData) {
        if (agentId === 'resume_coach' && contextData.latex) {
            const sanitizedLatex = sanitizeInput(contextData.latex);
            systemPrompt += `\n\n[Current Resume LaTeX Code]\n${sanitizedLatex.substring(0, 5000)}`; // Limit length
            if (contextData.targetJob) {
                systemPrompt += `\n\n[Target Job]\n${sanitizeInput(contextData.targetJob)}`;
            }
        }
        if (agentId === 'job_matcher' && contextData.resumeContext) {
            systemPrompt += `\n\n[Resume Summary]\n${sanitizeInput(contextData.resumeContext)}`;
        }
        
        // Inject context for new resume agents
        if (agentId.startsWith('resume_') && agentId !== 'resume_coach') {
            // Inject ResumeData JSON
            if (contextData.resumeData) {
                const resumeDataStr = typeof contextData.resumeData === 'string' 
                    ? contextData.resumeData 
                    : JSON.stringify(contextData.resumeData, null, 2);
                systemPrompt += `\n\n[Current Resume Data (JSON)]\n${sanitizeInput(resumeDataStr.substring(0, 8000))}`;
            }
            
            // Inject Target Job Description
            if (contextData.targetJobDescription) {
                systemPrompt += `\n\n[Target Job Description]\n${sanitizeInput(contextData.targetJobDescription.substring(0, 5000))}`;
            }
            
            // Inject Mode (copilot/autopilot)
            if (contextData.mode) {
                const mode = contextData.mode === 'autopilot' ? 'autopilot' : 'copilot';
                systemPrompt += `\n\n[Current Mode]\n${mode.toUpperCase()} MODE - ${mode === 'autopilot' ? 'Apply changes automatically without user confirmation' : 'Show suggestions and wait for user confirmation before applying changes'}`;
            }

            // Inject Industry / Position context for resume_optimizer
            if (agentId === 'resume_optimizer') {
                if (contextData.targetIndustry) {
                    systemPrompt += `\n\n[目标行业]\n${sanitizeInput(contextData.targetIndustry)}`;
                }
                if (contextData.targetPosition) {
                    systemPrompt += `\n\n[目标职位]\n${sanitizeInput(contextData.targetPosition)}`;
                }
            }
        }
    }

    // Sanitize user messages before sending to AI
    const sanitizedMessages = messages.map(msg => ({
        role: msg.role,
        content: sanitizeInput(msg.content)
    }));

    // 2. Stream using DeepSeek
    if (res) {
        // Set headers for SSE
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
        
        await streamDeepSeek(systemPrompt, sanitizedMessages, agentId, res, agentId === 'resume_optimizer');
    } else {
        res.status(400).json({ error: "Please use streaming" });
    }
}

async function getDynamicPrompts(sessionId, agentId) { return []; } 
async function updateJobFilters(sessionId, criteria) { return { success: true }; }
async function searchJobs(location, role, personaTags, resumeSummary) { return []; }

module.exports = { 
    handleChatRequest, 
    handleDiagnoseRequest: handleChatRequest,
    updateUserProfile, 
    getDynamicPrompts, 
    updateJobFilters, 
    searchJobs, 
    getSession,
    getSessionCount,
    streamDeepSeek,
    sanitizeInput
};
