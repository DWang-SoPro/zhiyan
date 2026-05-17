import React, { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import AssessmentEngine from './AssessmentEngine';
import CareerReport from './CareerReport';
import { CareerPlanningReportData } from '../../types/careerAssessment';

const CAREER_REPORT_STORAGE_KEY = 'ccai_career_planning_report';
const CAREER_ASSESSMENT_STORAGE_KEY = 'ccai_career_assessment';

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

const isValidStoredReport = (value: unknown): value is CareerPlanningReportData => {
  if (!value || typeof value !== 'object') return false;

  const payload = value as CareerPlanningReportData;
  return Boolean(
    payload.report?.jobTitle
    && typeof payload.report.matchScore === 'number'
    && payload.assessmentState?.background
    && isStringArray(payload.assessmentState.background.cities)
    && isStringArray(payload.assessmentState.background.industries),
  );
};

const safeRemoveItem = (key: string) => {
  if (typeof window === 'undefined') return;

  try {
    localStorage.removeItem(key);
  } catch {
    // ignore storage cleanup failures
  }
};

const loadStoredReport = (): CareerPlanningReportData | null => {
  if (typeof window === 'undefined') return null;

  try {
    const raw = localStorage.getItem(CAREER_REPORT_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as unknown;
    if (!isValidStoredReport(parsed)) {
      safeRemoveItem(CAREER_REPORT_STORAGE_KEY);
      return null;
    }

    return parsed;
  } catch {
    safeRemoveItem(CAREER_REPORT_STORAGE_KEY);
    return null;
  }
};

export const CareerPlanningPage: React.FC = () => {
  const location = useLocation();
  const focusPhase = (location.state as { assessmentPhase?: 'holland' | 'values' } | null)?.assessmentPhase;
  const [storedReport, setStoredReport] = useState<CareerPlanningReportData | null>(() => loadStoredReport());
  const [engineKey, setEngineKey] = useState(0);

  const mode = useMemo(() => (storedReport && !focusPhase ? 'report' : 'assessment'), [focusPhase, storedReport]);

  const handleViewReport = (payload: CareerPlanningReportData) => {
    try {
      localStorage.setItem(CAREER_REPORT_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // fall back to in-memory state only
    }
    setStoredReport(payload);
  };

  const handleRestart = () => {
    safeRemoveItem(CAREER_REPORT_STORAGE_KEY);
    safeRemoveItem(CAREER_ASSESSMENT_STORAGE_KEY);
    setStoredReport(null);
    setEngineKey((prev) => prev + 1);
  };

  if (mode === 'report' && storedReport) {
    return <CareerReport data={storedReport} onRestart={handleRestart} />;
  }

  return (
    <div className="h-full overflow-y-auto bg-zinc-50 px-4 py-5 dark:bg-[#09090b] md:px-6 md:py-6">
      <div className="mx-auto w-full max-w-7xl">
        <AssessmentEngine key={`${engineKey}-${focusPhase || 'default'}`} onViewReport={handleViewReport} focusPhase={focusPhase} />
      </div>
    </div>
  );
};

export default CareerPlanningPage;
