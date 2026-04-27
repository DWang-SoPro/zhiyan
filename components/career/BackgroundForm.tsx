import React, { useEffect, useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  GraduationCap,
  MapPin,
  School,
  Sparkles,
  Wallet,
  Wrench,
} from 'lucide-react';
import {
  CITY_INDUSTRY_CLUSTERS,
  INDUSTRIES,
  SALARY_RANGES,
  SALARY_REFERENCES,
} from '../../constants/careerData';
import {
  getCityRecommendations,
  getIndustryRecommendations,
  getSalaryBenchmark,
} from '../../services/careerAssessmentService';
import { BackgroundInfo } from '../../types/careerAssessment';

interface BackgroundFormProps {
  initialValue?: BackgroundInfo | null;
  onComplete: (result: BackgroundInfo) => void | Promise<void>;
}

const GRADE_OPTIONS = ['大一', '大二', '大三', '大四', '研一', '研二', '研三', '博士'];
const DEFAULT_SALARY_REFERENCE = SALARY_REFERENCES.regular_bachelor;

type FieldErrorState = {
  school?: string;
  major?: string;
};

export const BackgroundForm: React.FC<BackgroundFormProps> = ({ initialValue, onComplete }) => {
  const [school, setSchool] = useState(initialValue?.school ?? '');
  const [grade, setGrade] = useState(initialValue?.grade ?? '');
  const [major, setMajor] = useState(initialValue?.major ?? '');
  const [industries, setIndustries] = useState<string[]>(initialValue?.industries ?? []);
  const [cities, setCities] = useState<string[]>(initialValue?.cities ?? []);
  const [salaryRange, setSalaryRange] = useState<[number, number]>([
    initialValue?.salaryRange?.[0] ?? DEFAULT_SALARY_REFERENCE.min / 1000,
    initialValue?.salaryRange?.[1] ?? DEFAULT_SALARY_REFERENCE.max / 1000,
  ]);
  const [skills, setSkills] = useState(initialValue?.skills ?? '');
  const [certifications, setCertifications] = useState(initialValue?.certifications ?? '');
  const [errors, setErrors] = useState<FieldErrorState>({});
  const [submitting, setSubmitting] = useState(false);
  const [loadingIndustries, setLoadingIndustries] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingSalary, setLoadingSalary] = useState(false);
  const [industryRecommendations, setIndustryRecommendations] = useState<string[]>([]);
  const [cityRecommendations, setCityRecommendations] = useState<string[]>([]);
  const [salaryReference, setSalaryReference] = useState({
    min: DEFAULT_SALARY_REFERENCE.min / 1000,
    max: DEFAULT_SALARY_REFERENCE.max / 1000,
    peerAvg: DEFAULT_SALARY_REFERENCE.median / 1000,
  });

  const availableCities = useMemo(
    () => Array.from(new Set([...Object.keys(CITY_INDUSTRY_CLUSTERS), ...cityRecommendations])),
    [cityRecommendations],
  );

  const availableIndustries = useMemo(
    () => Array.from(new Set([...industryRecommendations, ...INDUSTRIES])),
    [industryRecommendations],
  );

  useEffect(() => {
    const trimmedSchool = school.trim();
    const trimmedMajor = major.trim();

    if (!trimmedSchool || !trimmedMajor) {
      setIndustryRecommendations([]);
      setLoadingIndustries(false);
      return;
    }

    let cancelled = false;
    setLoadingIndustries(true);

    void getIndustryRecommendations(trimmedSchool, trimmedMajor)
      .then((result) => {
        if (cancelled) return;
        setIndustryRecommendations(Array.from(new Set(result.filter(Boolean))).slice(0, 6));
      })
      .catch(() => {
        if (!cancelled) setIndustryRecommendations([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingIndustries(false);
      });

    return () => {
      cancelled = true;
    };
  }, [school, major]);

  useEffect(() => {
    const trimmedMajor = major.trim();
    const sourceIndustries = industries.length > 0 ? industries : industryRecommendations;

    if (!trimmedMajor || sourceIndustries.length === 0) {
      setCityRecommendations([]);
      setLoadingCities(false);
      return;
    }

    let cancelled = false;
    setLoadingCities(true);

    void getCityRecommendations(trimmedMajor, sourceIndustries)
      .then((result) => {
        if (cancelled) return;
        setCityRecommendations(Array.from(new Set(result.filter(Boolean))).slice(0, 6));
      })
      .catch(() => {
        if (!cancelled) setCityRecommendations([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingCities(false);
      });

    return () => {
      cancelled = true;
    };
  }, [major, industries, industryRecommendations]);

  useEffect(() => {
    const trimmedSchool = school.trim();
    const trimmedMajor = major.trim();

    if (!trimmedSchool || !trimmedMajor) {
      setSalaryReference({
        min: DEFAULT_SALARY_REFERENCE.min / 1000,
        max: DEFAULT_SALARY_REFERENCE.max / 1000,
        peerAvg: DEFAULT_SALARY_REFERENCE.median / 1000,
      });
      setLoadingSalary(false);
      return;
    }

    let cancelled = false;
    setLoadingSalary(true);

    void getSalaryBenchmark(trimmedSchool, trimmedMajor)
      .then((result) => {
        if (cancelled) return;
        setSalaryReference(result);
      })
      .catch(() => {
        if (!cancelled) {
          setSalaryReference({
            min: DEFAULT_SALARY_REFERENCE.min / 1000,
            max: DEFAULT_SALARY_REFERENCE.max / 1000,
            peerAvg: DEFAULT_SALARY_REFERENCE.median / 1000,
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingSalary(false);
      });

    return () => {
      cancelled = true;
    };
  }, [school, major]);

  const toggleMultiValue = (value: string, selected: string[], setter: (next: string[]) => void, limit?: number) => {
    if (selected.includes(value)) {
      setter(selected.filter((item) => item !== value));
      return;
    }

    if (limit && selected.length >= limit) return;
    setter([...selected, value]);
  };

  const setSalaryBoundary = (index: 0 | 1, value: string) => {
    const numericValue = Number(value);

    setSalaryRange((prev) => {
      const next: [number, number] = [...prev] as [number, number];
      next[index] = Number.isFinite(numericValue) ? Math.max(0, numericValue) : 0;
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (submitting) return;

    const nextErrors: FieldErrorState = {};
    if (!school.trim()) nextErrors.school = '请输入学校名称';
    if (!major.trim()) nextErrors.major = '请输入所学专业名称';
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    const normalizedSalaryRange: [number, number] = [
      Math.min(salaryRange[0], salaryRange[1]),
      Math.max(salaryRange[0], salaryRange[1]),
    ];

    setSubmitting(true);
    try {
      await onComplete({
        school: school.trim(),
        grade,
        major: major.trim(),
        industries,
        cities,
        salaryRange: normalizedSalaryRange,
        skills: skills.trim(),
        certifications: certifications.trim(),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const selectSalaryPreset = (value: string) => {
    if (value === '50000_plus') {
      setSalaryRange([50, 60]);
      return;
    }

    const [min, max] = value.split('_').map(Number);
    if (Number.isFinite(min) && Number.isFinite(max)) {
      setSalaryRange([min / 1000, max / 1000]);
    }
  };

  return (
    <section className="relative overflow-hidden rounded-[28px] border border-zinc-200 bg-white/95 p-5 shadow-xl shadow-zinc-900/5 backdrop-blur-sm dark:border-white/10 dark:bg-[#09090b]/95 sm:p-6">
      <div className="pointer-events-none absolute -right-14 top-0 h-36 w-36 rounded-full bg-emerald-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-10 bottom-0 h-32 w-32 rounded-full bg-sky-400/10 blur-3xl" />

      <div className="relative z-10 mb-6">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
          <Sparkles className="h-3.5 w-3.5" />
          职业胜任力 2 · 专业背景信息收集
        </div>
        <p className="max-w-4xl text-sm leading-7 text-zinc-600 dark:text-zinc-300">
          恭喜你完成职业兴趣、职业驱动力、职业胜任力1-优势能力的全面探索！兴趣告诉你喜欢做什么，驱动力告诉你做什么更有动力，优势能力告诉你做什么更容易成功。现在我们将结合你的专业背景，把前三步结果与真实可从事行业与岗位、就业方向做最终匹配，帮你锁定最适合、最易上岸、最能长期发展的职业路径。请按真实情况填写，信息越准确，岗位匹配越精准。
        </p>
      </div>

      <form onSubmit={handleSubmit} className="relative z-10 space-y-5">
        <div className="grid gap-5 lg:grid-cols-2">
          <FieldBlock label="学校名称" required icon={School} error={errors.school}>
            <input
              value={school}
              onChange={(event) => {
                setSchool(event.target.value);
                if (errors.school) setErrors((prev) => ({ ...prev, school: undefined }));
              }}
              placeholder="请输入学校名称"
              className={inputClassName(Boolean(errors.school))}
            />
          </FieldBlock>

          <FieldBlock label="当前年级" icon={GraduationCap}>
            <select
              value={grade}
              onChange={(event) => setGrade(event.target.value)}
              className={inputClassName(false)}
            >
              <option value="">请选择当前年级</option>
              {GRADE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </FieldBlock>
        </div>

        <FieldBlock label="所学专业名称" required icon={Building2} error={errors.major}>
          <input
            value={major}
            onChange={(event) => {
              setMajor(event.target.value);
              if (errors.major) setErrors((prev) => ({ ...prev, major: undefined }));
            }}
            placeholder="请输入专业名称"
            className={inputClassName(Boolean(errors.major))}
          />
        </FieldBlock>

        <FieldBlock label="可接受就业行业" helper={`最多选择 6 项，当前已选 ${industries.length}/6`} icon={Briefcase}>
          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-white/10 dark:bg-white/5">
            <RecommendationRow
              title="AI 推荐行业"
              loading={loadingIndustries}
              emptyText="填写学校与专业后，将为你生成行业推荐"
              values={industryRecommendations}
              onClick={(value) => toggleMultiValue(value, industries, setIndustries, 6)}
              selected={industries}
            />

            <div className="flex flex-wrap gap-2">
              {availableIndustries.map((industry) => {
                const active = industries.includes(industry);
                const locked = !active && industries.length >= 6;

                return (
                  <button
                    key={industry}
                    type="button"
                    onClick={() => toggleMultiValue(industry, industries, setIndustries, 6)}
                    disabled={locked}
                    className={chipClassName(active, locked)}
                  >
                    {industry}
                  </button>
                );
              })}
            </div>
          </div>
        </FieldBlock>

        <FieldBlock label="意向工作城市" icon={MapPin}>
          <div className="space-y-3 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-white/10 dark:bg-white/5">
            <RecommendationRow
              title="AI 推荐城市"
              loading={loadingCities}
              emptyText="填写专业并选择行业后，将为你生成城市推荐"
              values={cityRecommendations}
              onClick={(value) => toggleMultiValue(value, cities, setCities)}
              selected={cities}
            />

            <div className="flex flex-wrap gap-2">
              {availableCities.map((city) => {
                const active = cities.includes(city);

                return (
                  <button
                    key={city}
                    type="button"
                    onClick={() => toggleMultiValue(city, cities, setCities)}
                    className={chipClassName(active, false)}
                  >
                    {city}
                  </button>
                );
              })}
            </div>
          </div>
        </FieldBlock>

        <FieldBlock label="期望薪资区间" icon={Wallet} helper="单位：k/月，可直接输入或点选参考区间">
          <div className="space-y-4 rounded-2xl border border-zinc-200 bg-zinc-50/80 p-4 dark:border-white/10 dark:bg-white/5">
            <div className="rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
              <div className="flex items-center gap-2 font-medium">
                <Sparkles className="h-4 w-4" />
                薪资参考
                {loadingSalary && <span className="text-xs font-normal opacity-70">生成中...</span>}
              </div>
              <p className="mt-1 leading-6">
                同类型院校与专业的参考范围约为 {formatSalary(salaryReference.min)} - {formatSalary(salaryReference.max)}，同侪平均约 {formatSalary(salaryReference.peerAvg)}。
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {SALARY_RANGES.map((range) => {
                const active = isPresetSelected(range.value, salaryRange);

                return (
                  <button
                    key={range.value}
                    type="button"
                    onClick={() => selectSalaryPreset(range.value)}
                    className={chipClassName(active, false)}
                  >
                    {range.label}
                  </button>
                );
              })}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">最低期望</label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={salaryRange[0]}
                  onChange={(event) => setSalaryBoundary(0, event.target.value)}
                  className={inputClassName(false)}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-500 dark:text-zinc-400">最高期望</label>
                <input
                  type="number"
                  min={0}
                  step={1}
                  value={salaryRange[1]}
                  onChange={(event) => setSalaryBoundary(1, event.target.value)}
                  className={inputClassName(false)}
                />
              </div>
            </div>
          </div>
        </FieldBlock>

        <FieldBlock label="已掌握技能" icon={Wrench} helper="填写与目标岗位相关的软件、工具、语言或专业技能">
          <input
            value={skills}
            onChange={(event) => setSkills(event.target.value)}
            placeholder="如：Python / SQL / 数据分析 / 用户访谈"
            className={inputClassName(false)}
          />
        </FieldBlock>

        <FieldBlock label="证书/认证" icon={Wrench} helper="如暂无证书可留空，不会影响报告生成">
          <input
            value={certifications}
            onChange={(event) => setCertifications(event.target.value)}
            placeholder="如：教师资格证 / CFA 一级 / 普通话二甲 / 英语六级"
            className={inputClassName(false)}
          />
        </FieldBlock>

        <div className="flex items-center justify-between gap-4 border-t border-zinc-200 pt-4 dark:border-white/10">
          <p className="text-xs leading-6 text-zinc-500 dark:text-zinc-400">
            学校名称、所学专业名称为必填项，完成后即可进入报告生成。
          </p>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-w-[128px] items-center justify-center rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? '生成中...' : '生成报告'}
          </button>
        </div>
      </form>
    </section>
  );
};

interface FieldBlockProps {
  label: string;
  required?: boolean;
  helper?: string;
  error?: string;
  icon: React.ElementType;
  children: React.ReactNode;
}

const FieldBlock: React.FC<FieldBlockProps> = ({
  label,
  required = false,
  helper,
  error,
  icon: Icon,
  children,
}) => (
  <div className="space-y-2">
    <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
      <Icon className="h-4 w-4 text-emerald-500 dark:text-emerald-300" />
      <span>
        {label}
        {required && <span className="ml-1 text-rose-500">*</span>}
      </span>
    </div>
    {children}
    {(helper || error) && (
      <p className={`text-xs ${error ? 'text-rose-500' : 'text-zinc-500 dark:text-zinc-400'}`}>
        {error || helper}
      </p>
    )}
  </div>
);

interface RecommendationRowProps {
  title: string;
  values: string[];
  selected: string[];
  loading: boolean;
  emptyText: string;
  onClick: (value: string) => void;
}

const RecommendationRow: React.FC<RecommendationRowProps> = ({
  title,
  values,
  selected,
  loading,
  emptyText,
  onClick,
}) => (
  <div className="rounded-2xl border border-dashed border-emerald-200 bg-white/80 p-3 dark:border-emerald-500/20 dark:bg-black/20">
    <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
      <Sparkles className="h-3.5 w-3.5" />
      {title}
    </div>

    {values.length > 0 ? (
      <div className="flex flex-wrap gap-2">
        {values.map((value) => (
          <button
            key={value}
            type="button"
            onClick={() => onClick(value)}
            className={chipClassName(selected.includes(value), false, true)}
          >
            {value}
          </button>
        ))}
      </div>
    ) : (
      <p className="text-xs leading-6 text-zinc-500 dark:text-zinc-400">
        {loading ? 'AI 正在生成推荐...' : emptyText}
      </p>
    )}
  </div>
);

const inputClassName = (hasError: boolean) =>
  `w-full rounded-2xl border bg-white px-4 py-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 dark:bg-zinc-900/80 dark:text-zinc-100 dark:placeholder:text-zinc-500 ${
    hasError
      ? 'border-rose-300 focus:border-rose-400 dark:border-rose-500/50'
      : 'border-zinc-200 focus:border-emerald-400 dark:border-white/10 dark:focus:border-emerald-400'
  }`;

const chipClassName = (active: boolean, disabled: boolean, ai = false) =>
  `rounded-full border px-3 py-1.5 text-xs font-medium transition ${
    active
      ? 'border-emerald-500 bg-emerald-500 text-white shadow-sm shadow-emerald-500/20'
      : disabled
        ? 'cursor-not-allowed border-zinc-200 bg-zinc-100 text-zinc-400 dark:border-white/10 dark:bg-white/5 dark:text-zinc-600'
        : ai
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:border-emerald-300 hover:bg-emerald-100 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300'
          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-white/20 dark:hover:bg-white/5'
  }`;

const formatSalary = (value: number) => `${value}k/月`;

const isPresetSelected = (preset: string, salaryRange: [number, number]) => {
  if (preset === '50000_plus') {
    return salaryRange[0] === 50 && salaryRange[1] === 60;
  }

  const [min, max] = preset.split('_').map(Number);
  return salaryRange[0] === min / 1000 && salaryRange[1] === max / 1000;
};

export default BackgroundForm;
