import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Download, FileText, Plus, Sparkles, Trash2 } from 'lucide-react';
import { TemplateSelector } from '../components/TemplateSelector';
import { ResumePreview } from '../components/ResumePreview';
import { useLanguage } from '../hooks/useLanguage';
import { useResumeData } from '../hooks/useResumeData';
import { ResumeData, ResumeItem, ResumeSection } from '../types/resume';
import { exportResume } from '../services/exportService';
import { buildPreviewResumeData } from '../services/resumeInputService';

type StepId = 'template' | 'personal' | 'education' | 'experience' | 'skills' | 'awards' | 'finish';

const STEPS: Array<{ id: StepId; title: string; description: string }> = [
  { id: 'template', title: '选择模板', description: '确定简历视觉结构' },
  { id: 'personal', title: '基础信息', description: '填写姓名、联系方式与目标岗位' },
  { id: 'education', title: '教育经历', description: '补充学校、专业和时间' },
  { id: 'experience', title: '项目经历', description: '填写工作经历或项目经历' },
  { id: 'skills', title: '技能摘要', description: '整理技能与个人摘要' },
  { id: 'awards', title: '认证荣誉', description: '填写证书与获奖情况' },
  { id: 'finish', title: '完成生成', description: '检查预览并导出' },
];

const emptyItem = (id: string): ResumeItem => ({ id, title: '', subtitle: '', dateRange: '', location: '', bullets: [{ id: `${id}-bullet-1`, raw: '' }] });

const findOrCreateSection = (data: ResumeData, type: ResumeSection['type'], title: string): ResumeSection => (
  data.sections.find((section) => section.type === type) || { id: type, type, title, items: [emptyItem(`${type}-1`)] }
);

const upsertSection = (data: ResumeData, nextSection: ResumeSection): ResumeData => {
  const exists = data.sections.some((section) => section.type === nextSection.type);
  return {
    ...data,
    sections: exists
      ? data.sections.map((section) => (section.type === nextSection.type ? nextSection : section))
      : [...data.sections, nextSection],
  };
};

const updateFirstItem = (
  data: ResumeData,
  type: ResumeSection['type'],
  title: string,
  updater: (item: ResumeItem) => ResumeItem,
): ResumeData => {
  const section = findOrCreateSection(data, type, title);
  const firstItem = section.items[0] || emptyItem(`${type}-1`);
  return upsertSection(data, {
    ...section,
    title,
    items: [updater(firstItem), ...section.items.slice(1)],
  });
};

const getFirstItem = (data: ResumeData, type: ResumeSection['type'], title: string) => (
  findOrCreateSection(data, type, title).items[0] || emptyItem(`${type}-1`)
);

const getSection = (data: ResumeData, type: ResumeSection['type'], title: string): ResumeSection => (
  data.sections.find((section) => section.type === type) || { id: type, type, title, items: [] }
);

const addItem = (data: ResumeData, type: ResumeSection['type'], title: string): ResumeData => {
  const section = getSection(data, type, title);
  const newId = `${type}-${Date.now()}`;
  return upsertSection(data, {
    ...section,
    title,
    items: [...section.items, emptyItem(newId)],
  });
};

const removeItem = (data: ResumeData, type: ResumeSection['type'], title: string, itemId: string): ResumeData => {
  const section = getSection(data, type, title);
  return upsertSection(data, {
    ...section,
    title,
    items: section.items.filter((item) => item.id !== itemId),
  });
};

const updateItem = (
  data: ResumeData,
  type: ResumeSection['type'],
  title: string,
  itemId: string,
  updater: (item: ResumeItem) => ResumeItem,
): ResumeData => {
  const section = getSection(data, type, title);
  return upsertSection(data, {
    ...section,
    title,
    items: section.items.map((item) => (item.id === itemId ? updater(item) : item)),
  });
};

const FormField = ({
  label,
  value,
  onChange,
  placeholder,
  multiline = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) => (
  <label className="block">
    <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">{label}</span>
    {multiline ? (
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        rows={4}
        className="mt-2 w-full resize-none rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-white/10 dark:bg-black/30 dark:text-white dark:focus:ring-emerald-500/20"
      />
    ) : (
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="mt-2 w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-white/10 dark:bg-black/30 dark:text-white dark:focus:ring-emerald-500/20"
      />
    )}
  </label>
);

const yearOptions = Array.from({ length: 41 }, (_, i) => {
  const year = String(2030 - i);
  return { value: year, label: year };
});

const monthOptions = Array.from({ length: 12 }, (_, i) => {
  const month = String(i + 1).padStart(2, '0');
  return { value: month, label: month };
});

const presentOption = { value: 'present', label: '至今' };

const formatDateRange = (
  startYear: string,
  startMonth: string,
  endYear: string,
  endMonth: string,
  isPresent: boolean,
) => {
  if (!startYear) return '';
  const start = startMonth ? `${startYear}.${startMonth}` : startYear;
  if (isPresent || !endYear) return `${start} - 至今`;
  const end = endMonth ? `${endYear}.${endMonth}` : endYear;
  return `${start} - ${end}`;
};

const parseDateRange = (dateRange: string = '') => {
  const presentMatch = dateRange.match(/^(\d{4})(?:\.(\d{2}))?\s*-\s*至今$/);
  if (presentMatch) {
    return {
      startYear: presentMatch[1],
      startMonth: presentMatch[2] || '',
      endYear: '',
      endMonth: '',
      isPresent: true,
    };
  }
  const match = dateRange.match(/^(\d{4})(?:\.(\d{2}))?\s*-\s*(\d{4})(?:\.(\d{2}))?$/);
  if (match) {
    return {
      startYear: match[1],
      startMonth: match[2] || '',
      endYear: match[3],
      endMonth: match[4] || '',
      isPresent: false,
    };
  }
  return { startYear: '', startMonth: '', endYear: '', endMonth: '', isPresent: false };
};

const DateSelect = ({
  label,
  value,
  options,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
  disabled?: boolean;
}) => (
  <label className="block">
    <span className="text-[10px] font-medium text-zinc-400 dark:text-zinc-500">{label}</span>
    <select
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
      className="mt-1 w-full rounded-xl border border-zinc-200 bg-white px-2 py-2 text-sm text-zinc-900 outline-none transition focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-400 dark:border-white/10 dark:bg-black/30 dark:text-white dark:focus:ring-emerald-500/20 dark:disabled:bg-zinc-800/50 dark:disabled:text-zinc-500"
    >
      <option value="">{label}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </label>
);

const DateRangeFields = ({
  dateRange,
  onChange,
}: {
  dateRange?: string;
  onChange: (dateRange: string) => void;
}) => {
  const { startYear, startMonth, endYear, endMonth, isPresent } = parseDateRange(dateRange);

  return (
    <div className="sm:col-span-2">
      <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">时间</span>
      <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <DateSelect
          label="起始年份"
          value={startYear}
          options={yearOptions}
          onChange={(value) => onChange(formatDateRange(value, startMonth, endYear, endMonth, isPresent))}
        />
        <DateSelect
          label="起始月份"
          value={startMonth}
          options={monthOptions}
          onChange={(value) => onChange(formatDateRange(startYear, value, endYear, endMonth, isPresent))}
        />
        <DateSelect
          label="截止年份"
          value={isPresent ? 'present' : endYear}
          options={[presentOption, ...yearOptions]}
          onChange={(value) => {
            const nextPresent = value === 'present';
            onChange(
              formatDateRange(
                startYear,
                startMonth,
                nextPresent ? '' : value,
                nextPresent ? '' : endMonth,
                nextPresent,
              ),
            );
          }}
        />
        <DateSelect
          label="截止月份"
          value={endMonth}
          options={monthOptions}
          disabled={isPresent}
          onChange={(value) => onChange(formatDateRange(startYear, startMonth, endYear, value, false))}
        />
      </div>
    </div>
  );
};

const ResumeGeneratePage: React.FC = () => {
  const { language } = useLanguage();
  const { data, setData } = useResumeData();
  const [stepIndex, setStepIndex] = useState(0);
  const [isExporting, setIsExporting] = useState(false);
  const currentStep = STEPS[stepIndex];
  const selectedTemplate = data.meta.templateId || 'classic';
  const skills = getFirstItem(data, 'skills', '技能摘要');

  const previewData = useMemo(
    () => buildPreviewResumeData({ ...data, meta: { ...data.meta, language } }, selectedTemplate),
    [data, language, selectedTemplate],
  );

  const updateData = (updater: (current: ResumeData) => ResumeData) => {
    setData(updater({ ...data, meta: { ...data.meta, language } }));
  };

  const handleTemplateChange = (templateId: string) => {
    updateData((current) => ({ ...current, meta: { ...current.meta, templateId } }));
  };

  const handleGenerate = () => {
    updateData((current) => {
      const skillsTitle = current.sections.find((section) => section.type === 'skills')?.items[0]?.title;
      const awardsSection = current.sections.find((section) => section.type === 'awards');
      const awardsSummary = awardsSection?.items?.length
        ? `认证荣誉：${awardsSection.items.map((item) => item.title).filter(Boolean).join('、')}`
        : '';
      return {
        ...current,
        summary: current.summary || [
          current.meta.targetPosition ? `目标岗位：${current.meta.targetPosition}` : '',
          skillsTitle ? `核心技能：${skillsTitle}` : '',
          awardsSummary,
        ].filter(Boolean).join('。'),
      };
    });
    setStepIndex(STEPS.length - 1);
  };

  const handleExport = async (format: 'pdf' | 'docx') => {
    setIsExporting(true);
    try {
      await exportResume(format, data, selectedTemplate);
    } finally {
      setIsExporting(false);
    }
  };

  const renderStep = () => {
    if (currentStep.id === 'template') {
      return (
        <div className="space-y-4">
          <TemplateSelector selected={selectedTemplate} onSelect={handleTemplateChange} />
          <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-200">
            选择模板后可以直接进入下一步。右侧是结构化预览，填写内容后会替换为你的真实简历。
          </p>
        </div>
      );
    }

    if (currentStep.id === 'personal') {
      return (
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="姓名" value={data.personalInfo.name || ''} onChange={(name) => updateData((current) => ({ ...current, personalInfo: { ...current.personalInfo, name } }))} placeholder="例如：李雷" />
          <FormField label="目标岗位" value={data.meta.targetPosition || ''} onChange={(targetPosition) => updateData((current) => ({ ...current, meta: { ...current.meta, targetPosition } }))} placeholder="例如：产品经理" />
          <FormField label="邮箱" value={data.personalInfo.email || ''} onChange={(email) => updateData((current) => ({ ...current, personalInfo: { ...current.personalInfo, email } }))} placeholder="name@example.com" />
          <FormField label="电话" value={data.personalInfo.phone || ''} onChange={(phone) => updateData((current) => ({ ...current, personalInfo: { ...current.personalInfo, phone } }))} placeholder="手机号" />
          <FormField label="城市" value={data.personalInfo.location || ''} onChange={(location) => updateData((current) => ({ ...current, personalInfo: { ...current.personalInfo, location } }))} placeholder="例如：上海" />
          <FormField label="作品集 / 主页" value={data.personalInfo.portfolio || ''} onChange={(portfolio) => updateData((current) => ({ ...current, personalInfo: { ...current.personalInfo, portfolio } }))} placeholder="可选" />
        </div>
      );
    }

    if (currentStep.id === 'education') {
      const educationSection = getSection(data, 'education', '教育经历');

      const renderEducationCard = (item: ResumeItem) => (
        <div
          key={item.id}
          className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black/30"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">教育经历</span>
            <button
              type="button"
              onClick={() => updateData((current) => removeItem(current, 'education', '教育经历', item.id))}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
            >
              <Trash2 className="h-3 w-3" />
              删除
            </button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="学校" value={item.title || ''} onChange={(title) => updateData((current) => updateItem(current, 'education', '教育经历', item.id, (it) => ({ ...it, title })))} placeholder="例如：示例大学" />
            <FormField label="专业 / 学历" value={item.subtitle || ''} onChange={(subtitle) => updateData((current) => updateItem(current, 'education', '教育经历', item.id, (it) => ({ ...it, subtitle })))} placeholder="例如：信息管理与信息系统 / 本科" />
            <DateRangeFields
              dateRange={item.dateRange}
              onChange={(dateRange) => updateData((current) => updateItem(current, 'education', '教育经历', item.id, (it) => ({ ...it, dateRange })))}
            />
            <div className="flex flex-col justify-between">
              <FormField label="地点" value={item.location || ''} onChange={(location) => updateData((current) => updateItem(current, 'education', '教育经历', item.id, (it) => ({ ...it, location })))} placeholder="可选" />
              <FormField label="绩点成绩" value={item.gpa || ''} onChange={(gpa) => updateData((current) => updateItem(current, 'education', '教育经历', item.id, (it) => ({ ...it, gpa })))} placeholder="例如：3.8 / 4.0" />
            </div>
            <FormField label="专业课程内容" value={item.courses || ''} onChange={(courses) => updateData((current) => updateItem(current, 'education', '教育经历', item.id, (it) => ({ ...it, courses })))} placeholder="例如：数据结构、算法、操作系统、数据库原理" multiline />
          </div>
        </div>
      );

      return (
        <div className="space-y-4">
          {educationSection.items.length === 0 && (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center dark:border-white/10 dark:bg-white/5">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">还没有教育经历，点击右上角按钮添加</p>
            </div>
          )}

          {educationSection.items.map((item) => renderEducationCard(item))}
        </div>
      );
    }

    if (currentStep.id === 'experience') {
      const projectSection = getSection(data, 'projects', '项目经历');

      const renderProjectCard = (item: ResumeItem) => (
        <div
          key={item.id}
          className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-white/10 dark:bg-black/30"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400">项目经历</span>
              <button
                type="button"
                onClick={() => updateData((current) => removeItem(current, 'projects', '项目经历', item.id))}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
              >
                <Trash2 className="h-3 w-3" />
                删除
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FormField
                label="项目名称"
                value={item.title || ''}
                onChange={(title) =>
                  updateData((current) => updateItem(current, 'projects', '项目经历', item.id, (it) => ({ ...it, title })))
                }
                placeholder="例如：校园二手交易平台"
              />
              <FormField
                label="项目角色"
                value={item.subtitle || ''}
                onChange={(subtitle) =>
                  updateData((current) => updateItem(current, 'projects', '项目经历', item.id, (it) => ({ ...it, subtitle })))
                }
                placeholder="例如：前端负责人"
              />
              <DateRangeFields
                dateRange={item.dateRange}
                onChange={(dateRange) =>
                  updateData((current) => updateItem(current, 'projects', '项目经历', item.id, (it) => ({ ...it, dateRange })))
                }
              />
              <div className="sm:col-span-2">
                <FormField
                  label="经历描述"
                  value={item.description || ''}
                  onChange={(description) =>
                    updateData((current) =>
                      updateItem(current, 'projects', '项目经历', item.id, (it) => ({ ...it, description }))
                    )
                  }
                  placeholder="例如：独立负责前端开发，使用 React + TypeScript 完成全栈功能"
                  multiline
                />
              </div>
              <div className="sm:col-span-2">
                <FormField
                  label="项目描述"
                  value={item.bullets[0]?.raw || ''}
                  onChange={(raw) =>
                    updateData((current) =>
                      updateItem(current, 'projects', '项目经历', item.id, (it) => ({
                        ...it,
                        bullets: [{ id: `${item.id}-bullet-1`, raw }],
                      }))
                    )
                  }
                  placeholder="写真实项目内容，不需要编造指标"
                  multiline
                />
              </div>
            </div>
          </div>
        );
      ;

      return (
        <div className="space-y-4">
          {projectSection.items.length === 0 && (
            <div className="rounded-xl border border-dashed border-zinc-300 bg-zinc-50 p-6 text-center dark:border-white/10 dark:bg-white/5">
              <p className="text-sm text-zinc-500 dark:text-zinc-400">还没有项目经历，点击右上角按钮添加</p>
            </div>
          )}

          {projectSection.items.map((item) => renderProjectCard(item))}
        </div>
      );
    }

    if (currentStep.id === 'skills') {
      return (
        <div className="space-y-4">
          <FormField label="技能摘要" value={skills.title || ''} onChange={(title) => updateData((current) => updateFirstItem(current, 'skills', '技能摘要', (item) => ({ ...item, title, bullets: [] })))} placeholder="例如：React、TypeScript、用户访谈、SQL" />
          <FormField label="个人摘要" value={data.summary || ''} onChange={(summary) => updateData((current) => ({ ...current, summary }))} placeholder="用 1-2 句话总结你的真实背景和目标" multiline />
        </div>
      );
    }

    if (currentStep.id === 'awards') {
      const awardsSection = getSection(data, 'awards', '认证证书/奖项荣誉');
      const certificatesItem = awardsSection.items.find((item) => item.title === '职业资格证书') || { ...emptyItem('awards-certificates'), title: '职业资格证书', bullets: [] };
      const honorsItem = awardsSection.items.find((item) => item.title === '奖项荣誉') || { ...emptyItem('awards-honors'), title: '奖项荣誉', bullets: [] };

      const updateAwardsItem = (title: string, rawText: string) => {
        updateData((current) => {
          const section = getSection(current, 'awards', '认证证书/奖项荣誉');
          const existingIndex = section.items.findIndex((item) => item.title === title);
          const bullets = rawText.split('\n').filter((line) => line.trim()).map((line, i) => ({ id: `awards-${title}-${i}`, raw: line.trim() }));
          const updatedItem = { ...emptyItem(`awards-${title}`), title, bullets };
          const nextItems = existingIndex >= 0
            ? section.items.map((item, idx) => (idx === existingIndex ? updatedItem : item))
            : [...section.items, updatedItem];
          return upsertSection(current, { ...section, items: nextItems });
        });
      };

      return (
        <div className="space-y-4">
          <FormField
            label="职业资格证书"
            value={certificatesItem.bullets.map((b) => b.raw).join('\n')}
            onChange={(value) => updateAwardsItem('职业资格证书', value)}
            placeholder="每行一项，例如：计算机二级Python - 2024年3月 - 教育部考试中心"
            multiline
          />
          <FormField
            label="奖项荣誉"
            value={honorsItem.bullets.map((b) => b.raw).join('\n')}
            onChange={(value) => updateAwardsItem('奖项荣誉', value)}
            placeholder="每行一项，例如：全国大学生数学竞赛省级二等奖 - 2024年5月 - 中国数学会 - 省级"
            multiline
          />
        </div>
      );
    }

    return (
      <div className="space-y-5">
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-100">
          <div className="flex items-center gap-2 font-semibold">
            <CheckCircle2 className="h-5 w-5" />
            简历已根据你填写的内容生成
          </div>
          <p className="mt-2 text-sm leading-6">请检查右侧预览。导出按钮只会导出当前这份简历，不会使用模板样张。</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => void handleExport('pdf')} disabled={isExporting} className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-zinc-900">
            <Download className="h-4 w-4" />
            导出 PDF
          </button>
          <button type="button" onClick={() => void handleExport('docx')} disabled={isExporting} className="inline-flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-semibold text-zinc-800 transition hover:bg-zinc-50 disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100">
            <FileText className="h-4 w-4" />
            导出 DOCX
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="grid h-full grid-cols-1 overflow-hidden bg-zinc-50 dark:bg-[#09090b] lg:grid-cols-[minmax(420px,0.9fr)_1.1fr]">
      <section className="flex min-h-0 flex-col overflow-y-auto border-r border-zinc-200 bg-white p-5 dark:border-white/10 dark:bg-black/30 md:p-6">
        <div className="mb-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
            <Sparkles className="h-3.5 w-3.5" />
            简历生成向导
          </div>
          <h1 className="mt-3 text-2xl font-bold text-zinc-900 dark:text-white">一步步生成你的真实简历</h1>
          <p className="mt-2 text-sm leading-6 text-zinc-500 dark:text-zinc-400">每一步都有明确按钮，右侧预览会同步展示当前填写内容。</p>
        </div>

        <div className="mb-5 grid grid-cols-3 gap-2">
          {STEPS.map((step, index) => (
            <button
              key={step.id}
              type="button"
              onClick={() => setStepIndex(index)}
              className={`rounded-xl border px-3 py-2 text-left transition ${
                index === stepIndex
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100'
                  : index < stepIndex
                    ? 'border-zinc-200 bg-zinc-50 text-zinc-600 dark:border-white/10 dark:bg-white/5 dark:text-zinc-300'
                    : 'border-zinc-200 bg-white text-zinc-400 dark:border-white/10 dark:bg-transparent dark:text-zinc-500'
              }`}
            >
              <div className="text-xs font-bold">{index + 1}. {step.title}</div>
            </button>
          ))}
        </div>

        <div className="flex-1 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5 dark:border-white/10 dark:bg-white/5">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white">{currentStep.title}</h2>
              <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{currentStep.description}</p>
            </div>
            {(currentStep.id === 'experience' || currentStep.id === 'education') && (
              <button
                type="button"
                onClick={() =>
                  updateData((current) => addItem(current, currentStep.id === 'experience' ? 'projects' : 'education', currentStep.title))
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-zinc-900 px-3 py-2 text-xs font-semibold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
              >
                <Plus className="h-3.5 w-3.5" />
                添加更多经历
              </button>
            )}
          </div>
          {renderStep()}
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
            disabled={stepIndex === 0}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100"
          >
            <ArrowLeft className="h-4 w-4" />
            上一步
          </button>

          {currentStep.id === 'awards' ? (
            <button
              type="button"
              onClick={handleGenerate}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
            >
              完成生成
              <CheckCircle2 className="h-4 w-4" />
            </button>
          ) : currentStep.id !== 'finish' ? (
            <button
              type="button"
              onClick={() => setStepIndex((prev) => Math.min(STEPS.length - 1, prev + 1))}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-100"
            >
              下一步
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStepIndex(0)}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-50 dark:border-white/10 dark:bg-white/5 dark:text-zinc-100"
            >
              返回模板
            </button>
          )}
        </div>
      </section>

      <aside className="min-h-0">
        <ResumePreview data={previewData} templateId={selectedTemplate} />
      </aside>
    </div>
  );
};

export default ResumeGeneratePage;
