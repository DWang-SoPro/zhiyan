import { describe, expect, it } from 'vitest';
import { buildDiagnosisFromInputs } from '../../services/diagnosisParser';
import { ResumeData } from '../../types/resume';

const resumeData: ResumeData = {
  meta: { templateId: 'classic', language: 'zh-CN', version: 1 },
  personalInfo: { name: '韩梅梅', email: 'han@example.com' },
  summary: '两年前端开发经验，关注可访问性和组件工程。',
  sections: [
    {
      id: 'experience',
      type: 'experience',
      title: '工作经历',
      items: [
        {
          id: 'exp-1',
          title: '前端开发工程师',
          subtitle: '真实科技',
          bullets: [
            { id: 'b-1', raw: '使用 React 和 TypeScript 搭建设计系统组件库' },
            { id: 'b-2', raw: '负责用户权限页面的可访问性改造' },
          ],
        },
      ],
    },
  ],
};

describe('buildDiagnosisFromInputs', () => {
  it('uses real JD requirements and real resume experiences', () => {
    const diagnosis = buildDiagnosisFromInputs(
      resumeData,
      '岗位职责：负责 React 组件库建设，要求熟悉 TypeScript、可访问性、设计系统协作经验。',
    );

    expect(diagnosis.experienceCorrelation[0].requirement).toContain('React');
    expect(diagnosis.experienceCorrelation[0].experiences.join('\n')).toContain('设计系统组件库');
    expect(diagnosis.skillGap.matched.map((item) => item.name)).toContain('React');
    expect(JSON.stringify(diagnosis)).not.toContain('某某公司');
    expect(JSON.stringify(diagnosis)).not.toContain('固定样例');
  });
});
