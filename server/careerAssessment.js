const express = require('express');
const { streamDeepSeek, sanitizeInput } = require('./api');

const router = express.Router();

function setSSEHeaders(res) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
}

/**
 * 1. Holland Type Interpretation
 * POST /api/career/holland-interpret
 * Body: { types: string[] } — 3个霍兰德类型代码
 */
router.post('/holland-interpret', async (req, res) => {
    try {
        const { types } = req.body;
        if (!Array.isArray(types) || types.length !== 3) {
            return res.status(400).json({ error: '需要提供3个霍兰德类型代码' });
        }

        const systemPrompt = `你是一名专业的职业规划师。用户提供了3个霍兰德职业兴趣类型代码，请对它们进行专业解读。

要求：
1. 分别解释每个字母代码的含义（兴趣特质 + 典型职业方向）
2. 解释三字母组合的综合含义（代码组合代表的职业倾向 + 适配方向）
3. 语言温暖、专业、适配大学生群体
4. 输出为纯文本，不使用Markdown代码块`;

        const messages = [
            { role: 'user', content: `我的霍兰德职业兴趣代码是：${types.map(t => sanitizeInput(t)).join('→')}，请帮我解读。` }
        ];

        setSSEHeaders(res);
        await streamDeepSeek(systemPrompt, messages, 'career_planner', res);
    } catch (error) {
        console.error('[Holland Interpret] Error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: error.message });
        }
    }
});

/**
 * 2. Values Interpretation
 * POST /api/career/values-interpret
 * Body: { values: string[] } — 5个职业价值观，按重要性排序
 */
router.post('/values-interpret', async (req, res) => {
    try {
        const { values } = req.body;
        if (!Array.isArray(values) || values.length !== 5) {
            return res.status(400).json({ error: '需要提供5个职业价值观' });
        }

        const systemPrompt = `你是一名专业的职业规划师。用户提供了5个按重要性排序的职业价值观，请对它们进行专业解读。

要求：
1. 对每条价值观进行特质解读（为什么这条对他重要、在职场中如何体现）
2. 总结前3条核心价值观，提炼用户的职业驱动力画像
3. 语言温暖、专业、适配大学生群体
4. 输出为纯文本，不使用Markdown代码块`;

        const valuesText = values.map((v, i) => `${i + 1}. ${sanitizeInput(v)}`).join('\n');
        const messages = [
            { role: 'user', content: `我的核心职业价值观排序如下：\n${valuesText}\n\n请帮我解读。` }
        ];

        setSSEHeaders(res);
        await streamDeepSeek(systemPrompt, messages, 'career_planner', res);
    } catch (error) {
        console.error('[Values Interpret] Error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: error.message });
        }
    }
});

/**
 * 3. Competency Interpretation
 * POST /api/career/competency-interpret
 * Body: { competencies: Array<{name: string, category?: string}> } — 5个优势能力项
 */
router.post('/competency-interpret', async (req, res) => {
    try {
        const { competencies } = req.body;
        if (!Array.isArray(competencies) || competencies.length !== 5) {
            return res.status(400).json({ error: '需要提供5个优势能力项' });
        }

        const systemPrompt = `你是一名专业的职业规划师。用户提供了5个按重要性排序的优势能力项，请对它们进行专业解读。

要求：
1. 对每项能力进行特质解读（该能力的具体表现、适合发挥的场景）
2. 给出综合优势画像（如"思考型"/"执行型"/"人际型"/"领导型"）
3. 分析这5项能力的组合优势
4. 语言温暖、专业、适配大学生群体
5. 输出为纯文本，不使用Markdown代码块`;

        const compText = competencies.map((c, i) => {
            const name = typeof c === 'string' ? c : (c.name || '');
            const category = typeof c === 'object' && c.category ? `（${c.category}）` : '';
            return `${i + 1}. ${sanitizeInput(name)}${sanitizeInput(category)}`;
        }).join('\n');

        const messages = [
            { role: 'user', content: `我的核心优势能力排序如下：\n${compText}\n\n请帮我解读并给出综合优势画像。` }
        ];

        setSSEHeaders(res);
        await streamDeepSeek(systemPrompt, messages, 'career_planner', res);
    } catch (error) {
        console.error('[Competency Interpret] Error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: error.message });
        }
    }
});

/**
 * 4. Generate Career Report
 * POST /api/career/generate-report
 * Body: { assessment: AssessmentState } — 完整测评数据
 */
router.post('/generate-report', async (req, res) => {
    try {
        const { assessment } = req.body;
        if (!assessment) {
            return res.status(400).json({ error: '需要提供完整的测评数据' });
        }

        const systemPrompt = `你是一名顶级的职业架构师。请根据用户的完整测评数据，生成5个匹配的职业方向推荐。

要求：
1. 每个推荐必须包含：岗位名称、岗位要求、岗位核心任务、匹配依据、匹配度分数（0-100）
2. 匹配依据必须结合用户的霍兰德代码、价值观、能力、专业背景说明为什么适合
3. 推荐要有差异性（不要5个都类似）
4. 语言温暖、专业、适配大学生群体
5. 只输出合法 JSON，不使用 Markdown 代码块，不输出额外解释

JSON Schema：
{
  "recommendations": [
    {
      "jobTitle": "岗位名称",
      "requirements": "岗位要求，80-160字",
      "tasks": "岗位核心任务，80-160字",
      "matchRationale": "匹配依据，必须结合兴趣、价值观、能力和背景，120-220字",
      "matchScore": 0
    }
  ]
}`;

        const assessmentStr = JSON.stringify(assessment, null, 2);
        const messages = [
            { role: 'user', content: `以下是我的完整测评数据，请为我生成5个匹配的职业方向推荐：\n\n${sanitizeInput(assessmentStr.substring(0, 8000))}` }
        ];

        setSSEHeaders(res);
        await streamDeepSeek(systemPrompt, messages, 'career_planner', res);
    } catch (error) {
        console.error('[Generate Report] Error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: error.message });
        }
    }
});

/**
 * 5. Generate Growth Advice
 * POST /api/career/generate-growth
 * Body: { targetJob: string, assessment: AssessmentState, practices?: string }
 */
router.post('/generate-growth', async (req, res) => {
    try {
        const { targetJob, assessment, practices } = req.body;
        if (!targetJob || !assessment) {
            return res.status(400).json({ error: '需要提供目标岗位和测评数据' });
        }

        const systemPrompt = `你是一名顶级的职业发展顾问。请根据用户的目标岗位和完整测评数据，生成6维雷达分数和5项成长建议。

雷达图6个维度（每个0-10分）：
1. DRIVE_MATCH: 职业驱动力匹配度 — 对比用户价值观与岗位要求的契合度
2. KNOWLEDGE_MATCH: 专业知识匹配度 — 对比用户专业背景与岗位知识要求的契合度
3. SKILL_MASTERY: 技能工具掌握度 — 评估用户已具备技能与岗位需求的差距
4. CERT_READINESS: 证书资质完备度 — 评估用户证书与岗位要求的匹配度
5. PRACTICE_MATCH: 实践经历匹配度 — 评估用户实践/实习经历与岗位的相关性
6. STRENGTH_FIT: 优势能力契合度 — 对比用户优势能力与岗位核心能力的匹配度

5项成长建议：
1. learning: 学习提升建议
2. research: 课题研究与学术提升建议
3. practice: 实践锻炼建议
4. internship: 实习方向建议
5. longTermPath: 长期职业路径规划

要求：
1. 雷达分数要有计算逻辑说明
2. 成长建议要与雷达图短板一一对应
3. 语言温暖、专业、适配大学生群体
4. 只输出合法 JSON，不使用 Markdown 代码块，不输出额外解释

JSON Schema：
{
  "learning": "学习提升建议，80-160字",
  "research": "课题研究与学术提升建议，80-160字",
  "practice": "实践锻炼建议，80-160字",
  "internship": "实习方向建议，80-160字",
  "longTermPath": "长期职业路径规划，80-160字",
  "radarScores": [
    { "dimension": "DRIVE_MATCH", "score": 0 },
    { "dimension": "KNOWLEDGE_MATCH", "score": 0 },
    { "dimension": "SKILL_MASTERY", "score": 0 },
    { "dimension": "CERT_READINESS", "score": 0 },
    { "dimension": "PRACTICE_MATCH", "score": 0 },
    { "dimension": "STRENGTH_FIT", "score": 0 }
  ]
}`;

        const context = [
            `目标岗位：${sanitizeInput(targetJob)}`,
            `测评数据：${sanitizeInput(JSON.stringify(assessment, null, 2).substring(0, 6000))}`
        ];
        if (practices) {
            context.push(`实践经历：${sanitizeInput(practices)}`);
        }

        const messages = [
            { role: 'user', content: context.join('\n\n') }
        ];

        setSSEHeaders(res);
        await streamDeepSeek(systemPrompt, messages, 'career_planner', res);
    } catch (error) {
        console.error('[Generate Growth] Error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: error.message });
        }
    }
});

/**
 * 6. Recommend Industries
 * POST /api/career/recommend-industries
 * Body: { school: string, major: string }
 */
router.post('/recommend-industries', async (req, res) => {
    try {
        const { school, major } = req.body;
        if (!school || !major) {
            return res.status(400).json({ error: '需要提供学校和专业' });
        }

        const systemPrompt = `你是一名专业的职业规划师。请根据用户的学校和专业，推荐适合的行业方向。

要求：
1. 推荐5-8个行业
2. 每个行业简要说明推荐理由（结合专业背景）
3. 语言温暖、专业、适配大学生群体
4. 输出为纯文本，不使用Markdown代码块`;

        const messages = [
            { role: 'user', content: `我就读于${sanitizeInput(school)}，专业是${sanitizeInput(major)}，请推荐适合我的行业方向。` }
        ];

        setSSEHeaders(res);
        await streamDeepSeek(systemPrompt, messages, 'career_planner', res);
    } catch (error) {
        console.error('[Recommend Industries] Error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: error.message });
        }
    }
});

/**
 * 7. Recommend Cities
 * POST /api/career/recommend-cities
 * Body: { major: string, industry: string }
 */
router.post('/recommend-cities', async (req, res) => {
    try {
        const { major, industry } = req.body;
        if (!major || !industry) {
            return res.status(400).json({ error: '需要提供专业和行业' });
        }

        const systemPrompt = `你是一名专业的职业规划师。请根据用户的专业和目标行业，推荐适合就业的产业集群城市。

要求：
1. 推荐5-8个城市
2. 每个城市简要说明推荐理由（产业集群优势、就业机会等）
3. 语言温暖、专业、适配大学生群体
4. 输出为纯文本，不使用Markdown代码块`;

        const messages = [
            { role: 'user', content: `我的专业是${sanitizeInput(major)}，目标行业是${sanitizeInput(industry)}，请推荐适合就业的产业集群城市。` }
        ];

        setSSEHeaders(res);
        await streamDeepSeek(systemPrompt, messages, 'career_planner', res);
    } catch (error) {
        console.error('[Recommend Cities] Error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: error.message });
        }
    }
});

/**
 * 8. Salary Benchmark
 * POST /api/career/salary-benchmark
 * Body: { school: string, major: string }
 */
router.post('/salary-benchmark', async (req, res) => {
    try {
        const { school, major } = req.body;
        if (!school || !major) {
            return res.status(400).json({ error: '需要提供学校和专业' });
        }

        const systemPrompt = `你是一名专业的职业规划师。请根据用户的学校层次和专业，提供薪资参考范围。

要求：
1. 提供应届生、1-3年、3-5年的薪资范围（单位：千元/月）
2. 区分一线城市和新一线/二线城市
3. 说明数据来源为市场参考，非绝对标准
4. 语言温暖、专业、适配大学生群体
5. 输出为纯文本，不使用Markdown代码块`;

        const messages = [
            { role: 'user', content: `我就读于${sanitizeInput(school)}，专业是${sanitizeInput(major)}，请提供薪资参考范围。` }
        ];

        setSSEHeaders(res);
        await streamDeepSeek(systemPrompt, messages, 'career_planner', res);
    } catch (error) {
        console.error('[Salary Benchmark] Error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: error.message });
        }
    }
});

module.exports = router;
