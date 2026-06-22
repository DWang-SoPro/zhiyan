import { createRequire } from 'node:module';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);

function loadParser() {
  const parserPath = require.resolve('../../server/resumeParser');
  delete require.cache[parserPath];
  return require('../../server/resumeParser');
}

describe('resume parser', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('preserves DOCX paragraph and list boundaries when extracting text from mammoth HTML', async () => {
    const mammoth = require('mammoth');
    vi.spyOn(mammoth, 'convertToHtml').mockResolvedValue({
      value: '<h2>教育经历</h2><p>北京大学 软件工程 本科</p><h2>项目经历</h2><ul><li>负责 React 项目开发</li><li>搭建组件库</li></ul>',
    });
    const { parseDocx } = loadParser();

    const result = await parseDocx(Buffer.from('PK\x03\x04mock'));

    expect(result.success).toBe(true);
    expect(result.text).toBe([
      '教育经历',
      '北京大学 软件工程 本科',
      '项目经历',
      '负责 React 项目开发',
      '搭建组件库',
    ].join('\n'));
  });

  it('recognizes Chinese resume sections when parsing extracted text', () => {
    const { parseResumeText } = loadParser();

    const structured = parseResumeText([
      '李雷',
      'lilei@example.com',
      '教育经历',
      '北京大学 软件工程 本科',
      '工作经历',
      '负责 React 项目开发',
      '项目经历',
      '校园二手交易平台',
      '技能专长',
      'React TypeScript Node.js',
    ].join('\n'));

    expect(structured.personalInfo.name).toBe('李雷');
    expect(structured.sections.map((section: { title: string }) => section.title)).toEqual([
      '教育经历',
      '工作经历',
      '项目经历',
      '技能专长',
    ]);
    expect(structured.sections[1].items).toEqual(['负责 React 项目开发']);
  });
});
