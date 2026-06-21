import { describe, expect, it } from 'vitest';
import {
  buildOptimizationSuggestionStubs,
  buildOptimizationSuggestions,
  convertParsedResumeToResumeData,
  resolveOptimizationSuggestion,
} from '../../services/resumeInputService';

describe('resume input service', () => {
  const parsedResume = {
    structuredData: {
      personalInfo: {
        name: '李雷',
        email: 'lilei@example.com',
        phone: '13900001111',
      },
      sections: [
        {
          title: '工作经历',
          items: ['负责移动端小程序开发，优化用户登录流程'],
        },
        {
          title: '项目经历',
          items: ['校园二手交易平台，使用 React 和 Node.js 完成商品发布模块'],
        },
        {
          title: '技能',
          items: ['React、TypeScript、Node.js'],
        },
      ],
      rawText: '李雷\nlilei@example.com\n工作经历\n负责移动端小程序开发，优化用户登录流程',
    },
  };

  it('converts uploaded parsed content into resume data without sample placeholders', () => {
    const resumeData = convertParsedResumeToResumeData(parsedResume, {
      templateId: 'modern',
      language: 'zh-CN',
    });

    expect(resumeData.personalInfo.name).toBe('李雷');
    expect(resumeData.personalInfo.email).toBe('lilei@example.com');
    expect(JSON.stringify(resumeData)).toContain('负责移动端小程序开发');
    expect(JSON.stringify(resumeData)).not.toContain('张三');
    expect(resumeData.meta.templateId).toBe('modern');
  });

  it('builds optimization suggestions from real resume lines without inventing metrics', async () => {
    const resumeData = convertParsedResumeToResumeData(parsedResume);
    const mockRewrite = async (original: string) => `${original}。建议补充具体指标。`;
    const suggestions = await buildOptimizationSuggestions(resumeData, mockRewrite);

    expect(suggestions.length).toBeGreaterThan(0);
    expect(suggestions[0].original).toContain('负责移动端小程序开发');
    expect(suggestions.some((item) => item.original.includes('负责公司网站的前端开发工作'))).toBe(false);
    expect(suggestions.map((item) => item.suggested).join('\n')).not.toMatch(/提升40%|增长25%|日均10万|99\.9%/);
    expect(suggestions[0].reason).toContain('改写');
  });

  it('creates pending suggestion stubs before resolving a single AI rewrite', async () => {
    const resumeData = convertParsedResumeToResumeData(parsedResume);
    const stubs = buildOptimizationSuggestionStubs(resumeData);

    expect(stubs.length).toBeGreaterThan(0);
    expect(stubs[0].rewriteStatus).toBe('pending');
    expect(stubs[0].suggested).toBe('');

    const resolved = await resolveOptimizationSuggestion(
      stubs[0],
      async (original) => `${original}。已按 STAR 改写。`,
    );

    expect(resolved.rewriteStatus).toBe('ready');
    expect(resolved.suggested).toContain('已按 STAR 改写');
  });
});
