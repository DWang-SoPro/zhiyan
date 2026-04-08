import React, { useState, useEffect } from 'react';
import { ArrowLeft, BarChart3, PieChart, LineChart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AnalyticsData, getAnalyticsData } from '../services/analyticsService';

const ResumeAnalyticsPage: React.FC = () => {
  const navigate = useNavigate();
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    setData(getAnalyticsData());
  }, []);

  if (!data) return null;

  const totalUsage = data.featureUsage.generate + data.featureUsage.optimize + data.featureUsage.diagnose;

  return (
    <div className="min-h-screen bg-background dark:bg-[#09090b] text-foreground dark:text-neutral-200 p-6 md:p-10 font-sans">
      <div className="max-w-6xl mx-auto space-y-10">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 dark:border-white/10 pb-6">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => navigate('/resume')}
              className="p-2 -ml-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-white/5 transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-zinc-600 dark:text-neutral-400" />
            </button>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">数据看板</h1>
              <p className="text-zinc-500 dark:text-neutral-500 mt-1">你的简历工具使用分析</p>
            </div>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white dark:bg-[#18181b] rounded-2xl border border-zinc-200 dark:border-white/10 p-6 shadow-sm">
            <div className="text-sm font-medium text-zinc-500 dark:text-neutral-400">总使用次数</div>
            <div className="text-4xl font-bold mt-2">{totalUsage}</div>
          </div>
          <div className="bg-white dark:bg-[#18181b] rounded-2xl border border-zinc-200 dark:border-white/10 p-6 shadow-sm">
            <div className="text-sm font-medium text-zinc-500 dark:text-neutral-400">生成简历</div>
            <div className="text-4xl font-bold mt-2 text-emerald-500">{data.featureUsage.generate}</div>
          </div>
          <div className="bg-white dark:bg-[#18181b] rounded-2xl border border-zinc-200 dark:border-white/10 p-6 shadow-sm">
            <div className="text-sm font-medium text-zinc-500 dark:text-neutral-400">优化简历</div>
            <div className="text-4xl font-bold mt-2 text-blue-500">{data.featureUsage.optimize}</div>
          </div>
          <div className="bg-white dark:bg-[#18181b] rounded-2xl border border-zinc-200 dark:border-white/10 p-6 shadow-sm">
            <div className="text-sm font-medium text-zinc-500 dark:text-neutral-400">诊断简历</div>
            <div className="text-4xl font-bold mt-2 text-pink-500">{data.featureUsage.diagnose}</div>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* Feature Usage Bar Chart */}
          <div className="bg-white dark:bg-[#18181b] rounded-3xl border border-zinc-200 dark:border-white/10 p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                <BarChart3 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h2 className="text-xl font-semibold">功能使用分布</h2>
            </div>
            <div className="relative h-64 w-full">
              <svg width="100%" height="100%" viewBox="0 0 400 200" preserveAspectRatio="none">
                {/* Axes */}
                <line x1="40" y1="180" x2="380" y2="180" stroke="currentColor" strokeWidth="1" className="text-zinc-200 dark:text-white/10" />
                <line x1="40" y1="20" x2="40" y2="180" stroke="currentColor" strokeWidth="1" className="text-zinc-200 dark:text-white/10" />
                
                {/* Bars */}
                {(() => {
                  const max = Math.max(data.featureUsage.generate, data.featureUsage.optimize, data.featureUsage.diagnose, 1);
                  const h1 = (data.featureUsage.generate / max) * 140;
                  const h2 = (data.featureUsage.optimize / max) * 140;
                  const h3 = (data.featureUsage.diagnose / max) * 140;
                  
                  return (
                    <>
                      <rect x="80" y={180 - h1} width="40" height={h1} fill="#10b981" rx="4" />
                      <rect x="180" y={180 - h2} width="40" height={h2} fill="#3b82f6" rx="4" />
                      <rect x="280" y={180 - h3} width="40" height={h3} fill="#ec4899" rx="4" />
                      
                      <text x="100" y="195" textAnchor="middle" fill="currentColor" fontSize="12" className="text-zinc-500 dark:text-neutral-400">生成</text>
                      <text x="200" y="195" textAnchor="middle" fill="currentColor" fontSize="12" className="text-zinc-500 dark:text-neutral-400">优化</text>
                      <text x="300" y="195" textAnchor="middle" fill="currentColor" fontSize="12" className="text-zinc-500 dark:text-neutral-400">诊断</text>
                      
                      <text x="100" y={170 - h1} textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="bold" className="text-zinc-700 dark:text-neutral-200">{data.featureUsage.generate}</text>
                      <text x="200" y={170 - h2} textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="bold" className="text-zinc-700 dark:text-neutral-200">{data.featureUsage.optimize}</text>
                      <text x="300" y={170 - h3} textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="bold" className="text-zinc-700 dark:text-neutral-200">{data.featureUsage.diagnose}</text>
                    </>
                  );
                })()}
              </svg>
            </div>
          </div>

          {/* Mode Preference Pie Chart */}
          <div className="bg-white dark:bg-[#18181b] rounded-3xl border border-zinc-200 dark:border-white/10 p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-500/10 flex items-center justify-center">
                <PieChart className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              </div>
              <h2 className="text-xl font-semibold">模式偏好</h2>
            </div>
            <div className="flex items-center justify-center h-64">
              {(() => {
                const copilot = data.modePreference.copilot;
                const autopilot = data.modePreference.autopilot;
                const total = copilot + autopilot || 1; // avoid / 0
                const copilotPercent = Math.round((copilot / total) * 100);
                const autopilotPercent = Math.round((autopilot / total) * 100);
                
                // SVG Pie Chart logic
                const getCoordinatesForPercent = (percent: number) => {
                  const x = Math.cos(2 * Math.PI * percent);
                  const y = Math.sin(2 * Math.PI * percent);
                  return [x, y];
                };

                // For a 2 slice pie chart
                const cumulativePercent = autopilot / total;
                const [startX, startY] = getCoordinatesForPercent(0);
                const [endX, endY] = getCoordinatesForPercent(cumulativePercent);
                const largeArcFlag = cumulativePercent > .5 ? 1 : 0;
                const pathData = [
                  `M 0 0`,
                  `L ${startX} ${startY}`,
                  `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
                  `L 0 0`,
                ].join(' ');

                return (
                  <div className="flex items-center gap-12 w-full px-8">
                    <svg viewBox="-1 -1 2 2" className="w-48 h-48 transform -rotate-90">
                      {/* Copilot background (full circle) */}
                      <circle cx="0" cy="0" r="1" fill="#3b82f6" />
                      {/* Autopilot slice */}
                      <path d={pathData} fill="#a855f7" />
                    </svg>
                    
                    <div className="space-y-6 flex-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-4 h-4 rounded-full bg-blue-500"></div>
                          <span className="font-medium">Copilot (副驾)</span>
                        </div>
                        <span className="text-lg font-bold">{copilotPercent}% ({copilot})</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-4 h-4 rounded-full bg-purple-500"></div>
                          <span className="font-medium">Autopilot (全托)</span>
                        </div>
                        <span className="text-lg font-bold">{autopilotPercent}% ({autopilot})</span>
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Average Scores Line Chart */}
          <div className="bg-white dark:bg-[#18181b] rounded-3xl border border-zinc-200 dark:border-white/10 p-8 shadow-sm lg:col-span-2">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
                <LineChart className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              </div>
              <h2 className="text-xl font-semibold">简历得分趋势 (最近 10 次)</h2>
            </div>
            
            <div className="relative h-64 w-full">
              {data.averageScores.length > 0 ? (
                <svg width="100%" height="100%" viewBox="0 0 800 200" preserveAspectRatio="none">
                  {/* Grid Lines */}
                  {[0, 25, 50, 75, 100].map((val, i) => (
                    <g key={i}>
                      <line x1="40" y1={180 - (val * 1.6)} x2="780" y2={180 - (val * 1.6)} stroke="currentColor" strokeWidth="1" strokeDasharray="4" className="text-zinc-200 dark:text-white/10" />
                      <text x="30" y={185 - (val * 1.6)} textAnchor="end" fill="currentColor" fontSize="12" className="text-zinc-500 dark:text-neutral-500">{val}</text>
                    </g>
                  ))}
                  
                  {/* Score Line */}
                  {(() => {
                    const scores = data.averageScores.slice(-10); // Take last 10
                    const stepX = 740 / Math.max(scores.length - 1, 1);
                    
                    const points = scores.map((s, i) => {
                      const x = 40 + i * stepX;
                      const y = 180 - (s.scores.overall * 1.6);
                      return `${x},${y}`;
                    }).join(' ');

                    return (
                      <>
                        {/* Line path */}
                        <polyline fill="none" stroke="#f59e0b" strokeWidth="3" points={points} />
                        
                        {/* Data points */}
                        {scores.map((s, i) => {
                          const x = 40 + i * stepX;
                          const y = 180 - (s.scores.overall * 1.6);
                          return (
                            <g key={i}>
                              <circle cx={x} cy={y} r="5" fill="#f59e0b" className="transition-all hover:r-7" />
                              <text x={x} y={y - 15} textAnchor="middle" fill="currentColor" fontSize="12" fontWeight="bold" className="text-zinc-700 dark:text-neutral-200">
                                {Math.round(s.scores.overall)}
                              </text>
                            </g>
                          );
                        })}
                      </>
                    );
                  })()}
                </svg>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-zinc-500 dark:text-neutral-500">
                  暂无得分数据，去诊断或优化一份简历吧！
                </div>
              )}
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default ResumeAnalyticsPage;
