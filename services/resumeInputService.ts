import {
  OptimizationSuggestion,
  ResumeData,
  ResumeScore,
  ResumeSection,
  ResumeSection as ResumeSectionType,
} from '../types/resume';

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

  const sections = sectionsSource
    .map((section, sectionIndex): ResumeSectionType | null => {
      const inferred = inferSection(section.title);
      const items = (section.items || [])
        .map((item, itemIndex) => {
          if (typeof item === 'string') {
            const text = cleanText(item);
            if (!text) return null;

            // 技能类直接作为标题标签展示，避免重复
            if (inferred.type === 'skills') {
              return {
                id: makeId(`${inferred.type}-item`, itemIndex),
                title: text,
                bullets: [],
              };
            }

            // 其他类型将整行作为单条 bullet，避免 title + bullet 重复显示
            return {
              id: makeId(`${inferred.type}-item`, itemIndex),
              title: '',
              bullets: [{ id: makeId(`${inferred.type}-bullet-${itemIndex}`, 0), raw: text }],
            };
          }

          const title = cleanText(item.title);
          const bullets = (item.bullets || [])
            .map((bullet, bulletIndex) => ({
              id: makeId(`${inferred.type}-bullet-${itemIndex}`, bulletIndex),
              raw: cleanText(typeof bullet === 'string' ? bullet : bullet.raw),
            }))
            .filter((bullet) => bullet.raw);

          if (!title && bullets.length === 0) return null;
          return {
            id: makeId(`${inferred.type}-item`, itemIndex),
            title: title || bullets[0]?.raw.slice(0, 42) || DEFAULT_SECTION_TITLES[inferred.type],
            subtitle: cleanText(item.subtitle) || undefined,
            bullets,
          };
        })
        .filter((item): item is NonNullable<typeof item> => Boolean(item));

      if (items.length === 0) return null;

      return {
        id: inferred.type,
        type: inferred.type,
        title: inferred.title,
        items,
      };
    })
    .filter((section): section is ResumeSectionType => Boolean(section));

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

export const buildOptimizationSuggestions = (resumeData: ResumeData): OptimizationSuggestion[] => (
  collectOptimizableLines(resumeData).slice(0, 8).map((line, index) => {
    const metricAwareSuggestion = hasMetric(line.original)
      ? `${line.original}。建议进一步补充你的具体角色、使用的方法和该结果对应的业务场景。`
      : `${line.original}。建议补充具体行动、使用工具、协作对象和可验证结果；如有真实指标，再写入性能提升比例、用户增长或转化变化。`;

    return {
      id: `real-suggestion-${index + 1}`,
      priority: index < 2 ? 'high' : index < 5 ? 'medium' : 'low',
      section: line.section,
      sectionId: line.sectionId,
      itemIndex: line.itemIndex,
      bulletIndex: line.bulletIndex,
      original: line.original,
      suggested: metricAwareSuggestion,
      reason: hasMetric(line.original)
        ? '原文已经包含可验证信息，优化重点是补清个人贡献和业务语境。'
        : '原文来自你的简历，但缺少可验证结果；应提示补充真实指标，而不是替你编造数字。',
    };
  })
);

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

export const applySuggestionToResume = (resumeData: ResumeData, suggestion: OptimizationSuggestion, value: string): ResumeData => {
  if (suggestion.sectionId === 'summary') {
    return { ...resumeData, summary: value };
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
                bulletIndex === suggestion.bulletIndex ? { ...bullet, raw: value } : bullet
              )),
            };
          }

          return { ...item, title: value };
        }),
      };
    }),
  };
};
