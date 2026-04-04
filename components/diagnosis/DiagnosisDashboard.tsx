import React, { useState } from 'react';
import { Download, Rocket, AlertTriangle, CheckCircle2, Info, ChevronRight, Loader2 } from 'lucide-react';
import { DiagnosisResult } from '../../types/resume';
import { MatchRadarChart } from './MatchRadarChart';
import { SkillGapMatrix } from './SkillGapMatrix';
import { ExperienceMatch } from './ExperienceMatch';
import { exportDiagnosisReport } from '../../services/exportService';

interface DiagnosisDashboardProps {
  diagnosis: DiagnosisResult;
  onExport?: () => void;
  onOptimize?: () => void;
  className?: string;
}

const getScoreDetails = (score: number) => {
  if (score >= 80) return { 
    text: '优秀 - 竞争力强', 
    color: 'text-emerald-500', 
    bg: 'bg-emerald-500/10', 
    border: 'border-emerald-500/20',
    icon: <CheckCircle2 className="w-6 h-6 text-emerald-500" />
  };
  if (score >= 60) return { 
    text: '良好 - 有提升空间', 
    color: 'text-amber-500', 
    bg: 'bg-amber-500/10', 
    border: 'border-amber-500/20',
    icon: <Info className="w-6 h-6 text-amber-500" />
  };
  if (score >= 40) return { 
    text: '一般 - 需要优化', 
    color: 'text-orange-500', 
    bg: 'bg-orange-500/10', 
    border: 'border-orange-500/20',
    icon: <AlertTriangle className="w-6 h-6 text-orange-500" />
  };
  return { 
    text: '需大幅改进', 
    color: 'text-rose-500', 
    bg: 'bg-rose-500/10', 
    border: 'border-rose-500/20',
    icon: <AlertTriangle className="w-6 h-6 text-rose-500" />
  };
};

export const DiagnosisDashboard: React.FC<DiagnosisDashboardProps> = ({
  diagnosis,
  onExport,
  onOptimize,
  className = ''
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const handleExport = async () => {
    // If external onExport is provided, maybe we still want to call it, but the requirement 
    // says "连接导出报告按钮到 exportDiagnosisReport", so we do it here.
    if (onExport) {
      onExport();
    }
    
    try {
      setIsExporting(true);
      setExportProgress(0);
      await exportDiagnosisReport(diagnosis, '用户', (progress) => {
        setExportProgress(progress);
      });
      // simple success alert
      alert('报告导出成功！');
    } catch (error) {
      console.error('Failed to export report:', error);
      alert('导出失败，请重试');
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  };

  const scoreDetails = getScoreDetails(diagnosis.overallScore);

  return (
    <div className={`flex flex-col gap-6 w-full ${className}`}>
      
      {/* 1. Header section with overall score and actions */}
      <section className={`relative overflow-hidden rounded-2xl border ${scoreDetails.border} ${scoreDetails.bg} p-6 sm:p-8 backdrop-blur-sm transition-all duration-300`}>
        <div className="absolute top-0 right-0 -mt-16 -mr-16 w-64 h-64 opacity-20 bg-gradient-to-br from-current to-transparent blur-3xl rounded-full pointer-events-none" style={{ color: 'inherit' }} />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-center justify-center w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-surface border-2 border-border shadow-inner flex-shrink-0">
              <span className={`text-3xl sm:text-4xl font-bold font-mono tracking-tighter ${scoreDetails.color}`}>
                {diagnosis.overallScore}
              </span>
              <span className="text-[10px] sm:text-xs text-zinc-500 font-medium mt-0.5">/ 100</span>
            </div>
            <div className="flex flex-col gap-1 sm:gap-2">
              <h2 className="text-xl sm:text-2xl font-semibold text-accent tracking-tight">综合评分</h2>
              <div className="flex items-center gap-2 mt-1">
                {scoreDetails.icon}
                <span className={`text-base sm:text-lg font-medium ${scoreDetails.color}`}>
                  {scoreDetails.text}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto mt-4 md:mt-0">
            <button 
              onClick={handleExport}
              disabled={isExporting}
              className="flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-zinc-300 bg-surface border border-border rounded-xl hover:bg-zinc-800 hover:text-accent transition-colors focus:ring-2 focus:ring-border focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isExporting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  导出中 {exportProgress}%
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  导出报告
                </>
              )}
            </button>
            <button 
              onClick={onOptimize}
              className="group flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-black bg-accent rounded-xl hover:bg-zinc-200 transition-colors shadow-lg shadow-white/5 focus:ring-2 focus:ring-accent focus:outline-none"
            >
              <Rocket className="w-4 h-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              开始优化
            </button>
          </div>
        </div>
      </section>

      {/* 2. Grid: Radar & Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="flex flex-col p-6 rounded-2xl border border-border bg-surface/50 backdrop-blur-sm">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-accent">能力维度分析</h3>
            <p className="text-sm text-zinc-400 mt-1">各项核心指标对比</p>
          </div>
          <div className="flex-1 flex justify-center items-center min-h-[320px]">
            <MatchRadarChart data={diagnosis.radarData} />
          </div>
        </section>

        <section className="flex flex-col p-6 rounded-2xl border border-border bg-surface/50 backdrop-blur-sm">
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-accent">技能差距矩阵</h3>
            <p className="text-sm text-zinc-400 mt-1">匹配要求与当前掌握情况</p>
          </div>
          <div className="flex-1">
            <SkillGapMatrix skills={diagnosis.skillGap} />
          </div>
        </section>
      </div>

      {/* 3. Experience Match */}
      <section className="flex flex-col p-6 rounded-2xl border border-border bg-surface/50 backdrop-blur-sm">
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-accent">经历对照</h3>
          <p className="text-sm text-zinc-400 mt-1">JD要求与过往经历关联度</p>
        </div>
        <div className="flex-1">
          <ExperienceMatch matches={diagnosis.experienceCorrelation} />
        </div>
      </section>

      {/* 4. Priority Improvements */}
      <section className="p-6 rounded-2xl border border-rose-500/20 bg-rose-500/5 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 blur-3xl rounded-full pointer-events-none -translate-y-1/2 translate-x-1/2" />
        <div className="relative z-10 flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0">
            <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-500 shadow-inner">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-accent mb-2">优先改进建议</h3>
            <p className="text-sm text-rose-400/80 mb-6">根据当前诊断结果，建议优先优化以下部分以提升竞争力：</p>
            
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {diagnosis.priorityImprovements.map((improvement, index) => (
                <li 
                  key={index} 
                  className="group flex items-start gap-3 p-4 rounded-xl border border-border bg-surface/80 hover:border-rose-500/30 hover:bg-surface transition-all duration-300 relative overflow-hidden"
                >
                  <span className="flex items-center justify-center w-6 h-6 mt-0.5 rounded-full bg-zinc-800 text-xs font-mono text-zinc-400 group-hover:bg-rose-500/10 group-hover:text-rose-400 transition-colors flex-shrink-0">
                    {index + 1}
                  </span>
                  <span className="text-sm text-zinc-300 leading-relaxed flex-1 pr-6">
                    {improvement}
                  </span>
                  <ChevronRight className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600 opacity-0 group-hover:opacity-100 group-hover:text-rose-400 transition-all transform -translate-x-2 group-hover:translate-x-0" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

    </div>
  );
};

export default DiagnosisDashboard;
