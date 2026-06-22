import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { I18nProvider } from '../../i18n';
import ResumeOptimizePage from '../../pages/ResumeOptimizePage';
import { ResumeData } from '../../types/resume';

const resumeData: ResumeData = {
  meta: { templateId: 'classic', language: 'zh-CN', version: 1 },
  personalInfo: {
    name: '李雷',
    email: 'lilei@example.com',
    phone: '13900001111',
    location: '上海',
  },
  sections: [
    {
      id: 'experience-1',
      type: 'experience',
      title: '工作经历',
      items: [
        {
          id: 'exp-item-1',
          title: '',
          bullets: [{ id: 'bullet-1', raw: '负责 React TypeScript 项目开发' }],
        },
      ],
    },
  ],
};

describe('ResumeOptimizePage route state', () => {
  it('starts from the score report when diagnosis passes resume data through router state', async () => {
    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: '/resume/optimize',
            state: {
              resumeData,
              jdText: '招聘前端工程师，需要 React、TypeScript、组件库建设经验。',
              rawReport: '诊断报告',
            },
          },
        ]}
      >
        <I18nProvider>
          <Routes>
            <Route path="/resume/optimize" element={<ResumeOptimizePage />} />
          </Routes>
        </I18nProvider>
      </MemoryRouter>,
    );

    expect(await screen.findByRole('heading', { name: '简历评分报告' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /开始逐条优化/ })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'AI 简历优化' })).not.toBeInTheDocument();
  });
});
