import {
  OptimizationSuggestion,
  ResumeData,
  ResumeScore,
  ResumeSection,
  ResumeSection as ResumeSectionType,
} from '../types/resume';
import { sendMessageToBackend } from './llmService';
import { AgentId } from '../types';

type ParsedSection = {
  title?: string;
  items?: Array<string | { title?: string; subtitle?: string; bullets?: Array<string | { raw?: string }> }>;
};

type ParsedResumePayload = {
  rawText?: string;
  text?: string;
  structuredData?: {
    personalInfo?: {
      name?: string;
      email?: string;
      phone?: string;
      location?: string;
    };
    sections?: ParsedSection[];
    rawText?: string;
  };
};

const SECTION_TYPE_BY_TITLE: Array<[RegExp, ResumeSection['type'], string]> = [
  [/教育|学历|education/i, 'education', '教育经历'],
  [/工作|实习|经历|experience|employment/i, 'experience', '工作经历'],
  [/项目|project/i, 'projects', '项目经历'],
  [/技能|skill/i, 'skills', '技能专长'],
  [/奖|荣誉|award/i, 'awards', '奖项荣誉'],
  [/志愿|volunteer/i, 'volunteer', '志愿经历'],
  [/自我评价|个人摘要|个人总结|summary|objective|profile/i, 'summary', '个人摘要'],
];

const DEFAULT_SECTION_TITLES: Record<ResumeSection['type'], string> = {
  education: '教育经历',
  experience: '工作经历',
  projects: '项目经历',
  skills: '技能专长',
  awards: '奖项荣誉',
  volunteer: '志愿经历',
  summary: '个人摘要',
};

const cleanText = (value: unknown): string => (
  typeof value === 'string'
    ? value.replace(/\s+/g, ' ').trim()
    : ''
);

// Strip AI preamble, reasoning, and multi-sentence fluff from rewrite output
const cleanSuggestionText = (text: string): string => {
  let cleaned = text;
  // Remove common preamble patterns
  cleaned = cleaned.replace(/^(?:改写后|建议改写|优化后|修改后|改写|建议|推荐)[：:]\s*/i, '');
  cleaned = cleaned.replace(/^(?:以下是|这里是|我认为|我建议|你可以)[^。：:]{0,30}[：:]\s*/i, '');
  // Remove everything after a paragraph break (explanatory follow-up)
  cleaned = cleaned.split(/\n{2,}/)[0];
  // Take only the first sentence if multi-sentence
  const firstSentence = cleaned.split(/[。！？\n]/).filter(s => s.trim().length > 5)[0];
  if (firstSentence && firstSentence.trim().length > 3) {
    return firstSentence.trim();
  }
  return cleaned.trim() || text.trim();
};

// Extract common date range patterns (e.g., 2021.10 — 2025.10, 2021年10月 — 至今)
const DATE_RANGE_PATTERN = /(\d{4}[年.\/\-]\s*\d{1,2}[月]?\s*[—-]\s*(?:\d{4}[年.\/\-]\s*\d{1,2}[月]?|至今|现在|present))|(\d{4}[年.\/\-]\s*\d{1,2}[月]?\s*[—-]\s*\d{4}[年.\/\-]\s*\d{1,2}[月]?)|(\d{4}[年.\/\-]\s*\d{1,2}[月]?\s*[—-]\s*至今)|(\d{4}\.\d{1,2}\s*[—-]\s*\d{4}\.\d{1,2})|(\d{4}\.\d{1,2}\s*[—-]\s*至今)|(\d{4}\.\d{1,2}\s*[—-]\s*现在)/i;

const extractDateRange = (text: string): string | undefined => {
  const match = text.match(DATE_RANGE_PATTERN);
  return match ? match[0].replace(/\s+/g, '') : undefined;
};

// Extract location patterns (e.g., 中国，上海, 英国，伦敦, 美国)
const LOCATION_PATTERN = /(?:中国|美国|英国|加拿大|澳大利亚|新加坡|日本|德国|法国|[一-龥]{2,}(?:省|市|区|县))(?:[，,]\s*[一-龥]{2,}(?:市|区|县))?/;

const extractLocation = (text: string): string | undefined => {
  const match = text.match(LOCATION_PATTERN);
  return match ? match[0].trim() : undefined;
};

// Parse a raw text line into structured item fields for better template alignment
const parseItemText = (text: string): {
  title: string;
  subtitle?: string;
  dateRange?: string;
  location?: string;
  bullets: Array<{ id: string; raw: string }>;
} => {
  let remaining = text;

  // Pull out date range
  const dateRange = extractDateRange(remaining);
  if (dateRange) {
    remaining = remaining.replace(dateRange, ' ').replace(/\s+/g, ' ').trim();
  }

  // Pull out location
  const location = extractLocation(remaining);
  if (location) {
    remaining = remaining.replace(location, ' ').replace(/\s+/g, ' ').trim();
  }

  // Split remaining by common separators to get title/subtitle
  const parts = remaining.split(/[|·•,，]/).map(cleanText).filter(Boolean);
  const title = parts[0] || remaining.slice(0, 60);
  const subtitle = parts.length > 1 ? parts.slice(1).join(' · ').slice(0, 80) : undefined;

  return {
    title,
    subtitle,
    dateRange,
    location,
    bullets: [],
  };
};

const normalizeLines = (text: string): string[] => text
  .split(/\r?\n|[。；;]/)
  .map((line) => cleanText(line))
  .filter((line) => line.length > 0);

const inferSection = (title = ''): { type: ResumeSection['type']; title: string } => {
  const match = SECTION_TYPE_BY_TITLE.find(([pattern]) => pattern.test(title));
  if (!match) return { type: 'experience', title: title || '经历' };
  return { type: match[1], title: match[2] };
};

const makeId = (prefix: string, index: number) => `${prefix}-${index + 1}`;

const parseRawTextFallback = (rawText: string): ParsedSection[] => {
  const lines = normalizeLines(rawText);
  if (lines.length === 0) return [];

  const sections: ParsedSection[] = [];
  let current: ParsedSection | null = null;

  for (const line of lines.slice(1)) {
    const inferred = SECTION_TYPE_BY_TITLE.find(([pattern]) => pattern.test(line));
    if (inferred && line.length <= 40) {
      current = { title: line, items: [] };
      sections.push(current);
      continue;
    }

    if (!current) {
      current = { title: '工作经历', items: [] };
      sections.push(current);
    }
    current.items?.push(line);
  }

  return sections;
};

export const convertParsedResumeToResumeData = (
  parsed: ParsedResumePayload,
  options: { templateId?: string; language?: 'zh-CN' | 'en-US' } = {},
): ResumeData => {
  const source = parsed?.structuredData ?? {};
  const rawText = (source.rawText || parsed?.rawText || parsed?.text || '')
  .replace(/\r\n/g, '\n')
  .replace(/[ \t]+/g, ' ')
  .replace(/\n{3,}/g, '\n\n')
  .trim();
  const lines = normalizeLines(rawText);
  const personalInfo = source.personalInfo ?? {};
  const sectionsSource = source.sections?.length ? source.sections : parseRawTextFallback(rawText);

  const sectionsMap = new Map<ResumeSectionType['type'], ResumeSectionType>();

  sectionsSource.forEach((section, sectionIndex) => {
    const inferred = inferSection(section.title);
    const existing = sectionsMap.get(inferred.type);

    const items = (section.items || [])
      .map((item, itemIndex) => {
        if (typeof item === 'string') {
          const text = cleanText(item);
          if (!text) return null;

          // 技能类直接作为标题标签展示，避免重复
          if (inferred.type === 'skills') {
            return {
              id: makeId(`${inferred.type}-item-${sectionIndex}`, itemIndex),
              title: text,
              bullets: [],
            };
          }

          // 其他类型：若包含日期或地点则解析为结构化条目，否则作为 bullet 避免标题化普通描述
          const parsed = parseItemText(text);
          if (parsed.dateRange || parsed.location || parsed.subtitle) {
            return {
              id: makeId(`${inferred.type}-item-${sectionIndex}`, itemIndex),
              title: parsed.title,
              subtitle: parsed.subtitle,
              dateRange: parsed.dateRange,
              location: parsed.location,
              bullets: parsed.bullets,
            };
          }

          return {
            id: makeId(`${inferred.type}-item-${sectionIndex}`, itemIndex),
            title: '',
            bullets: [{ id: makeId(`${inferred.type}-bullet-${sectionIndex}-${itemIndex}`, 0), raw: text, _originalRaw: text }],
          };
        }

        const title = cleanText(item.title);
        const bullets = (item.bullets || [])
          .map((bullet, bulletIndex) => {
            const raw = cleanText(typeof bullet === 'string' ? bullet : bullet.raw);
            return {
              id: makeId(`${inferred.type}-bullet-${sectionIndex}-${itemIndex}`, bulletIndex),
              raw,
              _originalRaw: raw,
            };
          })
          .filter((bullet) => bullet.raw);

        if (!title && bullets.length === 0) return null;
        return {
          id: makeId(`${inferred.type}-item-${sectionIndex}`, itemIndex),
          title: title || bullets[0]?.raw.slice(0, 42) || DEFAULT_SECTION_TITLES[inferred.type],
          subtitle: cleanText(item.subtitle) || undefined,
          bullets,
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    if (items.length === 0) return;

    if (existing) {
      // Merge items from duplicate sections to avoid duplication in UI
      existing.items.push(...items);
    } else {
      sectionsMap.set(inferred.type, {
        id: `${inferred.type}-${sectionIndex}`,
        type: inferred.type,
        title: inferred.title,
        items,
      });
    }
  });

  const sections = Array.from(sectionsMap.values());

  const firstLine = lines.find((line) => !/@/.test(line) && !/\d{7,}/.test(line));

  const rawName = cleanText(personalInfo.name);
  const fallbackName = firstLine || '';
  const name = (rawName && rawName.length <= 40 ? rawName : fallbackName).slice(0, 40);

  return {
    meta: {
      templateId: options.templateId || 'classic',
      language: options.language || 'zh-CN',
      version: 1,
    },
    personalInfo: {
      name,
      email: cleanText(personalInfo.email) || rawText.match(/[\w.-]+@[\w.-]+\.\w+/)?.[0] || '',
      phone: cleanText(personalInfo.phone) || rawText.match(/(?:\+?86[-\s]?)?1[3-9]\d{9}/)?.[0] || '',
      location: cleanText(personalInfo.location),
    },
    summary: '',
    sections,
  };
};

export const hasMeaningfulResumeContent = (resumeData: ResumeData | null | undefined): boolean => {
  if (!resumeData) return false;
  return Boolean(
    cleanText(resumeData.personalInfo?.name)
    || cleanText(resumeData.summary)
    || resumeData.sections.some((section) => section.items.length > 0),
  );
};

/**
 * 将个人摘要作为独立章节追加到简历预览中，采用与技能摘要等章节相同的标题样式。
 * 这样在简历生成向导中，“个人摘要”会以独立章节展示，而不是单独渲染在简历顶部。
 */
const appendSummarySection = (resumeData: ResumeData): ResumeData => {
  const summaryText = resumeData.summary?.trim();
  if (!summaryText) return resumeData;

  const summarySection: ResumeSection = {
    id: 'personal-summary',
    type: 'summary',
    title: '个人摘要',
    items: [{ id: 'personal-summary-item', title: summaryText, bullets: [] }],
  };

  const skillsIndex = resumeData.sections.findIndex((section) => section.type === 'skills');
  if (skillsIndex >= 0) {
    const insertIndex = skillsIndex + 1;
    return {
      ...resumeData,
      summary: '',
      sections: [
        ...resumeData.sections.slice(0, insertIndex),
        summarySection,
        ...resumeData.sections.slice(insertIndex),
      ],
    };
  }

  return {
    ...resumeData,
    summary: '',
    sections: [...resumeData.sections, summarySection],
  };
};

export const buildPreviewResumeData = (resumeData: ResumeData, templateId?: string): ResumeData => {
  const previewData = appendSummarySection(resumeData);

  if (hasMeaningfulResumeContent(resumeData)) {
    return {
      ...previewData,
      meta: { ...previewData.meta, templateId: templateId || previewData.meta.templateId || 'classic' },
    };
  }

  return {
    ...previewData,
    meta: { ...previewData.meta, templateId: templateId || previewData.meta.templateId || 'classic' },
    personalInfo: {
      name: '姓名（待填写）',
      email: '邮箱（待填写）',
      phone: '电话（待填写）',
      location: '城市（待填写）',
    },
    summary: '个人摘要将在你填写基础信息和经历后生成预览。',
    sections: [
      {
        id: 'education',
        type: 'education',
        title: '教育经历',
        items: [{ id: 'education-placeholder', title: '学校 / 专业 / 学历', dateRange: '时间', bullets: [] }],
      },
      {
        id: 'experience',
        type: 'experience',
        title: '工作经历',
        items: [{ id: 'experience-placeholder', title: '职位或项目名称', subtitle: '组织或公司', bullets: [{ id: 'experience-placeholder-bullet', raw: '填写后这里会展示你的真实经历。' }] }],
      },
    ],
  };
};

const collectOptimizableLines = (resumeData: ResumeData) => {
  const lines: Array<{ sectionId: string; section: string; itemIndex: number; bulletIndex?: number; original: string }> = [];

  if (resumeData.summary?.trim()) {
    lines.push({ sectionId: 'summary', section: '自我评价', itemIndex: 0, original: resumeData.summary.trim() });
  }

  resumeData.sections.forEach((section) => {
    section.items.forEach((item, itemIndex) => {
      if (item.bullets.length > 0) {
        item.bullets.forEach((bullet, bulletIndex) => {
          const original = cleanText(bullet.raw);
          if (original.length >= 8) {
            lines.push({ sectionId: section.id, section: section.title, itemIndex, bulletIndex, original });
          }
        });
      } else {
        const original = cleanText([item.title, item.subtitle].filter(Boolean).join(' · '));
        if (original.length >= 6) {
          lines.push({ sectionId: section.id, section: section.title, itemIndex, original });
        }
      }
    });
  });

  return lines;
};

const hasMetric = (text: string) => /\d+%|\d+\s*(人|次|个|万|千|小时|天|月|年|元|k|K)|GPA|DAU|UV|PV/i.test(text);

async function requestResumeBulletRewrite(
  original: string,
  section: string,
  context?: { targetIndustry?: string; targetPosition?: string; resumeData?: ResumeData },
): Promise<string> {
  const industryLine = context?.targetIndustry
    ? `\n目标行业：${context.targetIndustry}`
    : '';
  const positionLine = context?.targetPosition
    ? `\n目标职位：${context.targetPosition}`
    : '';

  const prompt = `将以下简历内容改写为一句话。使用强动词，保留原文核心事实，不编造经历或数据。如可量化，用[具体数字]占位。只输出改写文本。改写长度不超过原文的120%（原文${original.length}字）。${industryLine}${positionLine}

原文（${section}章节）：
${original}

改写：`;

  const response = await sendMessageToBackend(
    [{ id: 'resume-optimizer-prompt', role: 'user', content: prompt, timestamp: Date.now() }],
    AgentId.RESUME_OPTIMIZER,
    context ? {
      targetIndustry: context.targetIndustry,
      targetPosition: context.targetPosition,
      resumeData: context.resumeData,
    } : undefined,
    undefined,
    '/chat',
  );

  if (response.error) {
    throw new Error(response.error);
  }

  const raw = cleanText(response.reply);
  return raw ? cleanSuggestionText(raw) : fallbackSuggestion(original, section);
};

// Use LLM to rewrite a resume bullet into a more specific, impactful version.
// This legacy API keeps returning a safe fallback so existing callers never
// receive transport error text as resume content.
export const rewriteResumeBullet = async (
  original: string,
  section: string,
  context?: { targetIndustry?: string; targetPosition?: string; resumeData?: ResumeData },
): Promise<string> => {
  try {
    return await requestResumeBulletRewrite(original, section, context);
  } catch (error) {
    console.error('LLM rewrite failed:', error);
    return fallbackSuggestion(original, section);
  }
};

const fallbackSuggestion = (original: string, _section: string): string => {
  return `${original} [请补充具体行动与可验证结果]`;
};

export const buildOptimizationSuggestions = async (
  resumeData: ResumeData,
  rewriteFn: (original: string, section: string, context?: { targetIndustry?: string; targetPosition?: string; resumeData?: ResumeData }) => Promise<string> = rewriteResumeBullet,
): Promise<OptimizationSuggestion[]> => {
  const stubs = buildOptimizationSuggestionStubs(resumeData);
  const context = {
    targetIndustry: resumeData.meta.targetIndustry,
    targetPosition: resumeData.meta.targetPosition,
    resumeData,
  };
  const suggestions: OptimizationSuggestion[] = [];

  for (const stub of stubs) {
    suggestions.push(await resolveOptimizationSuggestion(stub, rewriteFn, context));
  }

  return suggestions;
};

export const buildOptimizationSuggestionStubs = (
  resumeData: ResumeData,
): OptimizationSuggestion[] => {
  const lines = collectOptimizableLines(resumeData).slice(0, 8);

  return lines.map((line, index): OptimizationSuggestion => ({
    id: `real-suggestion-${index + 1}`,
    priority: (index < 2 ? 'high' : index < 5 ? 'medium' : 'low') as OptimizationSuggestion['priority'],
    section: line.section,
    sectionId: line.sectionId,
    itemIndex: line.itemIndex,
    bulletIndex: line.bulletIndex,
    original: line.original,
    suggested: '',
    reason: hasMetric(line.original)
      ? '原文已经包含可验证信息，优化重点是补清个人贡献和业务语境。'
      : '原文来自你的简历，但缺少可验证结果；将使用行动动词和具体维度改写，请用真实数字替换[具体数字]占位符。',
    rewriteStatus: 'pending',
  }));
};

export const resolveOptimizationSuggestion = async (
  suggestion: OptimizationSuggestion,
  rewriteFn: (original: string, section: string, context?: { targetIndustry?: string; targetPosition?: string; resumeData?: ResumeData }) => Promise<string> = requestResumeBulletRewrite,
  context?: { targetIndustry?: string; targetPosition?: string; resumeData?: ResumeData },
): Promise<OptimizationSuggestion> => {
  if (suggestion.rewriteStatus === 'ready' && suggestion.suggested.trim()) {
    return suggestion;
  }

  try {
    const suggested = await rewriteFn(suggestion.original, suggestion.section, context);
    return {
      ...suggestion,
      suggested,
      rewriteStatus: 'ready',
      errorMessage: undefined,
      reason: suggestion.reason.replace('将使用行动动词和具体维度改写', '已使用行动动词和具体维度改写'),
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      ...suggestion,
      suggested: '',
      rewriteStatus: 'error',
      errorMessage: errorMessage || 'AI 改写失败，请手动修改或跳过。',
    };
  }
};

export const calculateResumeScore = (resumeData: ResumeData, jobDescription = ''): ResumeScore => {
  const lines = collectOptimizableLines(resumeData);
  const text = JSON.stringify(resumeData).toLowerCase();
  const hasEducation = resumeData.sections.some((section) => section.type === 'education');
  const hasExperience = resumeData.sections.some((section) => ['experience', 'projects'].includes(section.type));
  const hasSkills = resumeData.sections.some((section) => section.type === 'skills');
  const metricCount = lines.filter((line) => hasMetric(line.original)).length;
  const ats = Math.min(100, 30 + (hasEducation ? 20 : 0) + (hasExperience ? 25 : 0) + (hasSkills ? 15 : 0) + Math.min(lines.length, 10));
  const content = Math.min(100, 45 + Math.min(lines.length * 4, 25) + Math.min(metricCount * 10, 30));
  const structure = Math.min(100, 50 + Math.min(resumeData.sections.length * 12, 40));
  const language = Math.max(50, Math.min(95, 85 - lines.filter((line) => line.original.length > 120).length * 5));

  const jdKeywords = Array.from(new Set(jobDescription.toLowerCase().split(/[^\p{L}\p{N}+#.]+/u).filter((word) => word.length >= 2))).slice(0, 30);
  const matched = jdKeywords.filter((word) => text.includes(word)).length;
  const jobMatch = jdKeywords.length ? Math.round((matched / jdKeywords.length) * 100) : 50;

  return {
    ats,
    content,
    jobMatch,
    structure,
    language,
    overall: Math.round(ats * 0.25 + content * 0.25 + jobMatch * 0.2 + structure * 0.15 + language * 0.15),
  };
};

const MAX_BULLET_CHARS = 200;
const MAX_TITLE_CHARS = 100;

export const applySuggestionToResume = (resumeData: ResumeData, suggestion: OptimizationSuggestion, value: string): ResumeData => {
  // Truncate excessively long text to prevent layout overflow
  const limit = typeof suggestion.bulletIndex === 'number' ? MAX_BULLET_CHARS : MAX_TITLE_CHARS;
  const bounded = value.length > limit ? value.slice(0, limit) : value;

  if (suggestion.sectionId === 'summary') {
    return { ...resumeData, summary: bounded, _originalSummary: (resumeData as any)._originalSummary ?? resumeData.summary };
  }

  return {
    ...resumeData,
    sections: resumeData.sections.map((section) => {
      if (section.id !== suggestion.sectionId && section.title !== suggestion.section) return section;

      return {
        ...section,
        items: section.items.map((item, index) => {
          if (index !== suggestion.itemIndex) return item;

          if (typeof suggestion.bulletIndex === 'number' && item.bullets[suggestion.bulletIndex]) {
            return {
              ...item,
              bullets: item.bullets.map((bullet, bulletIndex) => (
                bulletIndex === suggestion.bulletIndex
                  ? { ...bullet, raw: bounded, _originalRaw: bullet._originalRaw ?? bullet.raw }
                  : bullet
              )),
            };
          }

          return { ...item, title: bounded, _originalTitle: item._originalTitle ?? item.title };
        }),
      };
    }),
  };
};
