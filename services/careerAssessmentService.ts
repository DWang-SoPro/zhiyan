import {
  HollandType,
  HollandAssessmentResult,
  CareerValue,
  ValueAssessmentResult,
  CompetencyItem,
  CompetencyAssessmentResult,
  AssessmentState,
  CareerRecommendation,
  GrowthAdvice,
  GrowthDimension,
  RadarScore,
} from '../types/careerAssessment';
import { ResumeData } from '../types/resume';
import { getAuthHeaders } from './authService';

const LOCAL_API_BASE_URL = '/api';
const STORAGE_KEY = 'ccai_career_assessment';
const MAX_RETRIES = 3;
const REQUEST_TIMEOUT = 30000;

const getSessionId = (): string => {
  let sid = localStorage.getItem('ccai_session_id');
  if (!sid) {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    sid = 'sess_' + Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('') + '_' + Date.now();
    localStorage.setItem('ccai_session_id', sid);
  }
  return sid;
};

const getHeaders = () => ({
  'Content-Type': 'application/json',
  'X-Session-Id': getSessionId(),
  ...getAuthHeaders(),
});

interface RetryConfig {
  retries: number;
  backoffMs: number;
}

type JsonRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is JsonRecord => (
  typeof value === 'object' && value !== null && !Array.isArray(value)
);

const getStringField = (source: JsonRecord, keys: string[]): string => {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }

  return '';
};

const getNumberField = (source: JsonRecord, keys: string[]): number | null => {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'number' && Number.isFinite(value)) return value;
    if (typeof value === 'string' && value.trim()) {
      const parsed = Number(value.replace(/[^\d.]/g, ''));
      if (Number.isFinite(parsed)) return parsed;
    }
  }

  return null;
};

const findBalancedJson = (text: string, startIndex: number): string | null => {
  const opening = text[startIndex];
  const closing = opening === '{' ? '}' : ']';
  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let index = startIndex; index < text.length; index += 1) {
    const char = text[index];

    if (escaped) {
      escaped = false;
      continue;
    }

    if (char === '\\') {
      escaped = true;
      continue;
    }

    if (char === '"') {
      inString = !inString;
      continue;
    }

    if (inString) continue;

    if (char === opening) depth += 1;
    if (char === closing) depth -= 1;

    if (depth === 0) {
      return text.slice(startIndex, index + 1);
    }
  }

  return null;
};

const parseJsonFromText = (text: string): unknown | null => {
  const fencedMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidates = fencedMatch ? [fencedMatch[1], text] : [text];

  for (const candidate of candidates) {
    const startIndexes = [candidate.indexOf('{'), candidate.indexOf('[')]
      .filter((index) => index >= 0)
      .sort((left, right) => left - right);

    for (const startIndex of startIndexes) {
      const jsonText = findBalancedJson(candidate, startIndex);
      if (!jsonText) continue;

      try {
        return JSON.parse(jsonText) as unknown;
      } catch (error) {
        console.debug('[CareerAssessment] Ignored malformed JSON candidate:', error);
      }
    }
  }

  return null;
};

const normalizeRecommendation = (value: unknown): CareerRecommendation | null => {
  if (!isRecord(value)) return null;

  const jobTitle = getStringField(value, ['jobTitle', '岗位名称', 'targetJob', 'title', 'name']);
  if (!jobTitle) return null;

  const rawScore = getNumberField(value, ['matchScore', '匹配度分数', 'score', '匹配度']) ?? 0;

  return {
    jobTitle,
    requirements: getStringField(value, ['requirements', '岗位要求', 'requirement']),
    tasks: getStringField(value, ['tasks', '岗位核心任务', '核心任务']),
    matchRationale: getStringField(value, ['matchRationale', '匹配依据', '匹配理由', 'rationale']),
    matchScore: Math.min(100, Math.max(0, Math.round(rawScore))),
  };
};

const parseJsonRecommendations = (text: string): CareerRecommendation[] => {
  const parsed = parseJsonFromText(text);
  const source = isRecord(parsed) ? parsed.recommendations : parsed;
  if (!Array.isArray(source)) return [];

  return source
    .map(normalizeRecommendation)
    .filter((item): item is CareerRecommendation => Boolean(item))
    .slice(0, 5);
};

const normalizeRadarScores = (value: unknown): RadarScore[] => {
  if (Array.isArray(value)) {
    return value
      .map((item): RadarScore | null => {
        if (!isRecord(item)) return null;
        const dimension = item.dimension;
        const score = getNumberField(item, ['score', '分数']);
        if (!Object.values(GrowthDimension).includes(dimension as GrowthDimension) || score === null) return null;

        return {
          dimension: dimension as GrowthDimension,
          score: Math.min(10, Math.max(0, score)),
        };
      })
      .filter((item): item is RadarScore => Boolean(item));
  }

  if (!isRecord(value)) return [];

  return Object.values(GrowthDimension)
    .map((dimension): RadarScore | null => {
      const score = getNumberField(value, [dimension]);
      if (score === null) return null;
      return { dimension, score: Math.min(10, Math.max(0, score)) };
    })
    .filter((item): item is RadarScore => Boolean(item));
};

const parseJsonGrowthAdvice = (text: string): GrowthAdvice | null => {
  const parsed = parseJsonFromText(text);
  const source = isRecord(parsed) && isRecord(parsed.growthAdvice) ? parsed.growthAdvice : parsed;
  if (!isRecord(source)) return null;

  const radarScores = normalizeRadarScores(source.radarScores ?? source.radar ?? source.scores);

  return {
    learning: getStringField(source, ['learning', '学习提升建议', '学习']),
    research: getStringField(source, ['research', '课题研究与学术提升', '课题', '研究']),
    practice: getStringField(source, ['practice', '实践锻炼建议', '实践']),
    internship: getStringField(source, ['internship', '实习方向建议', '实习']),
    longTermPath: getStringField(source, ['longTermPath', '长期职业路径', '长期']),
    radarScores,
  };
};

async function fetchWithRetry<T>(
  endpoint: string,
  options: RequestInit & { responseType?: 'json' | 'stream' | 'text' },
  config: RetryConfig = { retries: 0, backoffMs: 1000 }
): Promise<T> {
  const { responseType = 'json', ...fetchOptions } = options;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(`${LOCAL_API_BASE_URL}${endpoint}`, {
      ...fetchOptions,
      signal: controller.signal,
      headers: getHeaders(),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    if (responseType === 'stream') {
      return await handleStreamResponse(response) as T;
    }

    if (responseType === 'text') {
      return await response.text() as unknown as T;
    }

    return await response.json();
  } catch (error) {
    clearTimeout(timeoutId);

    if (config.retries < MAX_RETRIES) {
      const isNetworkError = error instanceof TypeError && error.message.includes('abort');
      const isServerError = error instanceof Error && error.message.includes('API Error: 5');

      if (isNetworkError || isServerError) {
        const delay = config.backoffMs * Math.pow(2, config.retries);
        await sleep(delay);
        return fetchWithRetry(endpoint, options, {
          retries: config.retries + 1,
          backoffMs: config.backoffMs,
        });
      }
    }

    throw error;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function handleStreamResponse(response: Response): Promise<string> {
  const reader = response.body?.getReader();
  const decoder = new TextDecoder();

  if (!reader) {
    throw new Error('No response body');
  }

  let fullText = '';
  let buffer = '';

  const processLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed.startsWith('data:')) return;
    if (trimmed.includes('[DONE]')) return;

    try {
      const data = JSON.parse(trimmed.replace(/^data:\s*/, ''));
      if (typeof data.error === 'string' && data.error.trim()) {
        throw new Error(data.error.trim());
      }
      if (typeof data.content === 'string') {
        fullText += data.content;
      }
    } catch (error) {
      if (!(error instanceof SyntaxError)) {
        throw error;
      }

      console.debug('[CareerAssessment] Ignored malformed SSE line:', error);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      processLine(line);
    }
  }

  const trailing = buffer + decoder.decode();
  if (trailing.trim()) {
    processLine(trailing);
  }

  return fullText;
}

const getLabelValue = (line: string, labels: string[]): string | null => {
  const trimmed = line.trim();

  for (const label of labels) {
    const bracketed = new RegExp(`^【${label}】\\s*(.*)$`);
    const bracketMatch = trimmed.match(bracketed);
    if (bracketMatch) return bracketMatch[1].trim();

    const colon = new RegExp(`^${label}\\s*[:：]\\s*(.*)$`, 'i');
    const colonMatch = trimmed.match(colon);
    if (colonMatch) return colonMatch[1].trim();
  }

  return null;
};

const cleanListItem = (line: string): string => line
  .trim()
  .replace(/^[-*•]\s*/, '')
  .replace(/^\d+[.、)）\s]+/, '')
  .replace(/^【[^】]+】\s*/, '')
  .replace(/^\[[^\]]+\]\s*/, '')
  .trim();

// --- Holland Interpretation ---
export async function interpretHolland(types: HollandType[]): Promise<HollandAssessmentResult> {
  const text = await fetchWithRetry<string>(
    '/career/holland-interpret',
    {
      method: 'POST',
      body: JSON.stringify({ types }),
      responseType: 'stream',
    }
  );

  const interpretations = text.split('\n').filter(line => line.trim().length > 0);

  return {
    code: types.join(''),
    types: types as HollandType[],
    interpretations,
  };
}

// --- Values Interpretation ---
export async function interpretValues(values: CareerValue[]): Promise<ValueAssessmentResult> {
  const text = await fetchWithRetry<string>(
    '/career/values-interpret',
    {
      method: 'POST',
      body: JSON.stringify({ values }),
      responseType: 'stream',
    }
  );

  const interpretations = text.split('\n').filter(line => line.trim().length > 0);

  return {
    selected: values,
    interpretations,
  };
}

// --- Competency Interpretation ---
export async function interpretCompetency(items: CompetencyItem[]): Promise<CompetencyAssessmentResult> {
  const competencies = items.map(item => ({
    name: item.name,
    category: item.category,
  }));

  const text = await fetchWithRetry<string>(
    '/career/competency-interpret',
    {
      method: 'POST',
      body: JSON.stringify({ competencies }),
      responseType: 'stream',
    }
  );

  const interpretations = text.split('\n').filter(line => line.trim().length > 0);

  // Try to extract profile from first line if it looks like a profile label
  let profile = '综合型';
  const firstLine = interpretations[0] || '';
  if (/思考型|执行型|人际型|领导型|技术型|创意型/.test(firstLine)) {
    profile = firstLine.trim();
    interpretations.shift();
  }

  return {
    selected: items,
    profile,
    interpretations,
  };
}

// --- Generate Career Report ---
export async function generateReport(state: AssessmentState): Promise<CareerRecommendation[]> {
  const text = await fetchWithRetry<string>(
    '/career/generate-report',
    {
      method: 'POST',
      body: JSON.stringify({ assessment: state }),
      responseType: 'stream',
    }
  );

  const jsonRecommendations = parseJsonRecommendations(text);
  if (jsonRecommendations.length > 0) {
    return jsonRecommendations;
  }

  // Parse career recommendations from text
  // Expected format per recommendation:
  // 岗位名称: XXX
  // 岗位要求: XXX
  // 岗位核心任务: XXX
  // 匹配依据: XXX
  // 匹配度分数: XX
  const recommendations: CareerRecommendation[] = [];
  const blocks = text.split(/\n(?=\S)/);

  let currentRec: Partial<CareerRecommendation> = {};

  for (const block of blocks) {
    const lines = block.split('\n');

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      const jobTitle = getLabelValue(trimmed, ['岗位名称', '目标岗位', '推荐岗位']);
      const requirements = getLabelValue(trimmed, ['岗位要求', '任职要求']);
      const tasks = getLabelValue(trimmed, ['岗位核心任务', '核心任务', '岗位任务']);
      const rationale = getLabelValue(trimmed, ['匹配依据', '匹配理由', '推荐理由']);

      if (jobTitle) {
        if (currentRec.jobTitle) {
          recommendations.push(currentRec as CareerRecommendation);
        }
        currentRec = {
          jobTitle,
          requirements: '',
          tasks: '',
          matchRationale: '',
          matchScore: 0,
        };
      } else if (requirements) {
        currentRec.requirements = requirements;
      } else if (tasks) {
        currentRec.tasks = tasks;
      } else if (rationale) {
        currentRec.matchRationale = rationale;
      } else if (trimmed.includes('匹配度') && /\d+/.test(trimmed)) {
        const match = trimmed.match(/(\d+)/);
        if (match) {
          currentRec.matchScore = Math.min(100, Math.max(0, parseInt(match[1], 10)));
        }
      }
    }
  }

  if (currentRec.jobTitle) {
    recommendations.push(currentRec as CareerRecommendation);
  }

  // If parsing failed, return a single recommendation with the raw text
  if (recommendations.length === 0 && text.trim()) {
    recommendations.push({
      jobTitle: '职业推荐',
      requirements: '',
      tasks: '',
      matchRationale: text,
      matchScore: 0,
    });
  }

  return recommendations.slice(0, 5);
}

// --- Generate Growth Advice ---
export async function generateGrowth(
  job: CareerRecommendation,
  state: AssessmentState,
  practiceInfo: string = ''
): Promise<GrowthAdvice> {
  const text = await fetchWithRetry<string>(
    '/career/generate-growth',
    {
      method: 'POST',
      body: JSON.stringify({
        targetJob: job.jobTitle,
        assessment: state,
        practices: practiceInfo,
      }),
      responseType: 'stream',
    }
  );

  const jsonAdvice = parseJsonGrowthAdvice(text);
  if (jsonAdvice) {
    const fallbackScores = Object.values(GrowthDimension).map((dimension) => ({
      dimension,
      score: 5,
    }));

    return {
      ...jsonAdvice,
      radarScores: jsonAdvice.radarScores.length ? jsonAdvice.radarScores : fallbackScores,
    };
  }

  // Parse growth advice from text
  // Expected format:
  // learning: XXX
  // research: XXX
  // practice: XXX
  // internship: XXX
  // longTermPath: XXX
  // radarScores: DRIVE_MATCH: X, KNOWLEDGE_MATCH: X, etc.

  const advice: GrowthAdvice = {
    learning: '',
    research: '',
    practice: '',
    internship: '',
    longTermPath: '',
    radarScores: [],
  };

  const dimensionMap: Record<string, GrowthDimension> = {
    DRIVE_MATCH: GrowthDimension.DRIVE_MATCH,
    KNOWLEDGE_MATCH: GrowthDimension.KNOWLEDGE_MATCH,
    SKILL_MASTERY: GrowthDimension.SKILL_MASTERY,
    CERT_READINESS: GrowthDimension.CERT_READINESS,
    PRACTICE_MATCH: GrowthDimension.PRACTICE_MATCH,
    STRENGTH_FIT: GrowthDimension.STRENGTH_FIT,
  };

  const lines = text.split('\n');
  let currentSection = '';

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    const lower = trimmed.toLowerCase();

    const learning = getLabelValue(trimmed, ['learning', '学习', '学习提升建议']);
    const research = getLabelValue(trimmed, ['research', '研究', '课题', '课题研究与学术提升']);
    const practice = getLabelValue(trimmed, ['practice', '实践', '实践锻炼建议']);
    const internship = getLabelValue(trimmed, ['internship', '实习', '实习方向建议']);
    const longTermPath = getLabelValue(trimmed, ['longTermPath', 'long-term', '长期', '长期职业路径']);

    if (learning) {
      currentSection = 'learning';
      advice.learning = learning;
    } else if (research) {
      currentSection = 'research';
      advice.research = research;
    } else if (practice) {
      currentSection = 'practice';
      advice.practice = practice;
    } else if (internship) {
      currentSection = 'internship';
      advice.internship = internship;
    } else if (longTermPath) {
      currentSection = 'longTermPath';
      advice.longTermPath = longTermPath;
    } else if (Object.keys(dimensionMap).some(d => lower.includes(d.toLowerCase()))) {
      const scoreMatch = trimmed.match(/(\d+(?:\.\d+)?)/);
      if (scoreMatch) {
        const score = Math.min(10, Math.max(0, parseFloat(scoreMatch[1])));
        for (const [key, dimension] of Object.entries(dimensionMap)) {
          if (lower.includes(key.toLowerCase())) {
            advice.radarScores.push({ dimension, score });
            break;
          }
        }
      }
    } else if (currentSection && currentSection !== 'radarScores' && !/[:：]/.test(trimmed) && !/^\d+$/.test(trimmed)) {
      // Append to current section (only string fields)
      const field = advice[currentSection as 'learning' | 'research' | 'practice' | 'internship' | 'longTermPath'];
      if (typeof field === 'string') {
        advice[currentSection as 'learning' | 'research' | 'practice' | 'internship' | 'longTermPath'] = field + ' ' + trimmed;
      }
    }
  }

  // Default radar scores if not parsed
  if (advice.radarScores.length === 0) {
    const dimensions = Object.values(GrowthDimension);
    advice.radarScores = dimensions.map(dimension => ({
      dimension,
      score: 5,
    }));
  }

  return advice;
}

// --- Industry Recommendations ---
export async function getIndustryRecommendations(school: string, major: string): Promise<string[]> {
  const text = await fetchWithRetry<string>(
    '/career/recommend-industries',
    {
      method: 'POST',
      body: JSON.stringify({ school, major }),
      responseType: 'stream',
    }
  );

  // Parse industry names from text
  const industries: string[] = [];
  const lines = text.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    // Match lines that look like industry names (no leading markers, reasonable length)
    if (trimmed && trimmed.length < 30) {
      const cleaned = cleanListItem(trimmed);
      if (cleaned.length > 0) {
        industries.push(cleaned);
      }
    }
  }

  return industries;
}

// --- City Recommendations ---
export async function getCityRecommendations(major: string, industries: string[]): Promise<string[]> {
  const industryText = Array.isArray(industries) ? industries.join('、') : industries;

  const text = await fetchWithRetry<string>(
    '/career/recommend-cities',
    {
      method: 'POST',
      body: JSON.stringify({ major, industry: industryText }),
      responseType: 'stream',
    }
  );

  // Parse city names from text
  const cities: string[] = [];
  const lines = text.split('\n');

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed && trimmed.length < 20) {
      const cleaned = cleanListItem(trimmed);
      if (cleaned.length > 0) {
        cities.push(cleaned);
      }
    }
  }

  return cities;
}

// --- Salary Benchmark ---
export async function getSalaryBenchmark(
  school: string,
  major: string
): Promise<{ min: number; max: number; peerAvg: number }> {
  const text = await fetchWithRetry<string>(
    '/career/salary-benchmark',
    {
      method: 'POST',
      body: JSON.stringify({ school, major }),
      responseType: 'stream',
    }
  );

  // Parse salary numbers from text
  // Looking for patterns like "8-15千元" or "8000-15000"
  const numbers: number[] = [];

  const patterns = [
    /(\d+(?:\.\d+)?)\s*(?:千|千元|K|k)/gi,
    /(\d+)\s*(?:万|万元|W|w)/gi,
    /(\d+)/gi,
  ];

  for (const pattern of patterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      let num = parseFloat(match[1]);
      // Normalize to千元
      if (/万|W/.test(match[0])) {
        num = num * 10; // 万元 to 千元
      }
      if (num > 0 && num < 500) { // Reasonable range for monthly salary in 千元
        numbers.push(num);
      }
    }
  }

  // If we have numbers, use them; otherwise return defaults
  if (numbers.length >= 2) {
    // Sort and take reasonable values
    numbers.sort((a, b) => a - b);
    const min = numbers[0];
    const max = numbers[numbers.length - 1];
    const peerAvg = Math.round((min + max) / 2);
    return { min, max, peerAvg };
  }

  // Default values if parsing fails
  return { min: 8, max: 15, peerAvg: 10 };
}

// --- localStorage Persistence ---
export function saveAssessmentState(state: AssessmentState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('[CareerAssessment] Failed to save state:', error);
  }
}

export function loadAssessmentState(): AssessmentState | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored) as AssessmentState;
    }
  } catch (error) {
    console.error('[CareerAssessment] Failed to load state:', error);
  }
  return null;
}

// --- Migrate to Resume ---
export function migrateToResume(state: AssessmentState): ResumeData {
  const now = Date.now();
  const skills: string[] = [];

  // Extract skills from competency result
  if (state.competencyResult?.selected) {
    skills.push(...state.competencyResult.selected.map(c => c.name));
  }

  // Extract industries from background
  const industries = state.background?.industries || [];

  // Build summary from assessment results
  let summary = '';
  if (state.hollandResult?.code) {
    summary += `霍兰德职业兴趣: ${state.hollandResult.code}。`;
  }
  if (state.valueResult?.selected?.length) {
    const topValues = state.valueResult.selected.slice(0, 3).join('、');
    summary += `核心职业价值观: ${topValues}。`;
  }
  if (state.competencyResult?.profile) {
    summary += `优势能力画像: ${state.competencyResult.profile}。`;
  }

  const resumeData: ResumeData = {
    meta: {
      templateId: 'career-assessment',
      language: 'zh-CN',
      version: 1,
      targetPosition: '',
      targetIndustry: industries[0] || '',
    },
    personalInfo: {
      name: '',
      email: '',
      phone: '',
      location: state.background?.cities?.[0] || '',
    },
    summary: summary.trim() || undefined,
    sections: [
      {
        id: `section-${now}-education`,
        type: 'education',
        title: '教育背景',
        items: state.background?.school
          ? [
              {
                id: `edu-${now}`,
                title: state.background.school,
                subtitle: state.background.major,
                dateRange: state.background.grade ? `${state.background.grade}级` : undefined,
                bullets: [],
              },
            ]
          : [],
      },
      {
        id: `section-${now}-skills`,
        type: 'skills',
        title: '专业技能',
        items: skills.length
          ? [
              {
                id: `skill-${now}`,
                title: '核心技能',
                bullets: skills.map(s => ({
                  id: `bullet-${now}-${s}`,
                  raw: s,
                })),
              },
            ]
          : [],
      },
      {
        id: `section-${now}-assessment`,
        type: 'awards',
        title: '能力评估',
        items: [
          {
            id: `assess-${now}`,
            title: '职业兴趣',
            subtitle: state.hollandResult?.code || '待测评',
            bullets:
              state.hollandResult?.interpretations?.map((i, idx) => ({
                id: `bullet-holland-${now}-${idx}`,
                raw: i,
              })) || [],
          },
        ],
      },
    ],
  };

  // Add certifications if available
  if (state.background?.certifications) {
    resumeData.sections.push({
      id: `section-${now}-cert`,
      type: 'awards',
      title: '证书资质',
      items: [
        {
          id: `cert-${now}`,
          title: state.background.certifications,
          bullets: [],
        },
      ],
    });
  }

  return resumeData;
}
