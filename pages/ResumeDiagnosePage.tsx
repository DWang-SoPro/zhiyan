import React, { useState, useMemo } from 'react';
import { FileText, Briefcase, ChevronRight, Stethoscope, Loader2, CheckCircle2, AlertCircle, Sparkles, LayoutDashboard, AlignLeft } from 'lucide-react';
import { FileUpload } from '../components/shared/FileUpload';
import { sendMessageToBackend } from '../services/llmService';
import { AgentId } from '../types';
import Markdown from 'react-markdown';
import DiagnosisDashboard from '../components/diagnosis/DiagnosisDashboard';
import { buildDiagnosisFromInputs, buildDiagnosisMarkdown, parseDiagnosisResult } from '../services/diagnosisParser';
import { useNavigate } from 'react-router-dom';
import { trackFeatureUse } from '../services/analyticsService';
import { ResumeData } from '../types/resume';
import { convertParsedResumeToResumeData } from '../services/resumeInputService';

const ResumeDiagnosePage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState<1 | 2>(1);
  const [file, setFile] = useState<File | null>(null);
  const [jdText, setJdText] = useState('');
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [result, setResult] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'visual' | 'text'>('visual');
  const [resumeData, setResumeData] = useState<ResumeData | null>(null);
  const [visualDiagnosis, setVisualDiagnosis] = useState<ReturnType<typeof buildDiagnosisFromInputs> | null>(null);

  const diagnosisResult = useMemo(() => {
    if (visualDiagnosis) return visualDiagnosis;
    if (!result) return null;
    return parseDiagnosisResult(result);
  }, [result, visualDiagnosis]);

  const handleUpload = (uploadedFile: File) => {
    setFile(uploadedFile);
    setError(null);
  };

  const handleStartDiagnosis = async () => {
    if (!file || jdText.trim().length < 50) {
      setError('请确保已上传简历，并填写至少 50 个字符的职位描述。');
      return;
    }

    trackFeatureUse('diagnose');
    setIsDiagnosing(true);
    setError(null);
    setResult('');

    try {
      // 1. Upload & Parse File
      const formData = new FormData();
      formData.append('file', file);
      
      const uploadRes = await fetch('/api/resume/upload', {
        method: 'POST',
        body: formData
      });
      const uploadData = await uploadRes.json();
      
      if (!uploadRes.ok) {
        throw new Error(uploadData.error || '解析简历失败，请重试');
      }
      const parsedResume = convertParsedResumeToResumeData(uploadData.parsed);
      const localDiagnosis = buildDiagnosisFromInputs(parsedResume, jdText);
      const localMarkdown = buildDiagnosisMarkdown(localDiagnosis);
      setResumeData(parsedResume);
      setVisualDiagnosis(localDiagnosis);
      setResult(localMarkdown);

      // 2. Start Diagnosis Stream
      const contextData = {
        resumeData: parsedResume,
        targetJobDescription: jdText
      };

      await sendMessageToBackend(
        [{ id: '1', role: 'user', content: '请根据我提供的简历和职位描述（JD），进行深度的匹配度诊断，指出简历中的亮点和不足，并给出具体的修改建议。', timestamp: Date.now() }],
        AgentId.RESUME_DIAGNOSTICIAN,
        contextData,
        (partial) => {
          setResult(partial || localMarkdown);
        },
        '/resume/diagnose'
      );
      
    } catch (err: any) {
      setError(err.message || '诊断过程中发生错误，请稍后重试。');
    } finally {
      setIsDiagnosing(false);
    }
  };

  const isValid = file !== null && jdText.trim().length > 50;

  return (
    <div className="h-full flex flex-col p-6 max-w-4xl mx-auto animate-fade-in overflow-hidden pb-4">
      {/* Header */}
      <div className="flex flex-col items-center justify-center space-y-2 mb-4 mt-2">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center shadow-lg shadow-rose-500/20">
          <Stethoscope className="w-8 h-8 text-white" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-bold text-zinc-900 dark:text-white tracking-tight">
            AI 简历诊断
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 max-w-lg">
            上传你的简历并粘贴目标岗位描述，AI 将为你深度分析匹配度，并提供专业的改进建议。
          </p>
        </div>
      </div>

      {result ? (
        <div className="bg-white dark:bg-surface border border-zinc-200 dark:border-white/10 rounded-2xl p-6 shadow-sm w-full">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
            <h3 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
              诊断结果
            </h3>
            
            <div className="flex bg-zinc-100 dark:bg-zinc-800/50 p-1 rounded-xl">
              <button
                onClick={() => setViewMode('visual')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'visual'
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300'
                }`}
              >
                <LayoutDashboard size={16} />
                可视化仪表盘
              </button>
              <button
                onClick={() => setViewMode('text')}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  viewMode === 'text'
                    ? 'bg-white dark:bg-zinc-700 text-zinc-900 dark:text-white shadow-sm'
                    : 'text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-300'
                }`}
              >
                <AlignLeft size={16} />
                详细报告
              </button>
            </div>
          </div>

          <div className="mt-4">
            {viewMode === 'visual' && diagnosisResult ? (
              <DiagnosisDashboard 
                diagnosis={diagnosisResult} 
                onOptimize={() => navigate('/resume/optimize', { state: { rawReport: result, jdText, resumeData } })}
              />
            ) : (
              <div className="prose dark:prose-invert max-w-none text-zinc-700 dark:text-zinc-300">
                <Markdown>{result}</Markdown>
              </div>
            )}
          </div>

          {!isDiagnosing && (
            <button
              onClick={() => { setResult(''); setStep(1); setFile(null); setJdText(''); setViewMode('visual'); setVisualDiagnosis(null); setResumeData(null); }}
              className="mt-8 w-full py-3 px-4 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/5 dark:hover:bg-white/10 text-zinc-900 dark:text-white rounded-xl transition-colors font-medium"
            >
              重新诊断
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Progress Indicators */}
          <div className="flex items-center justify-center w-full max-w-md mx-auto mb-4">
            <div className={`flex flex-col items-center ${step >= 1 ? 'text-rose-500' : 'text-zinc-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mb-1 transition-colors ${
                step >= 1 ? 'bg-rose-500 text-white' : 'bg-zinc-200 dark:bg-white/10 text-zinc-500'
              }`}>
                1
              </div>
              <span className="text-sm font-medium">上传简历</span>
            </div>
            
            <div className={`flex-1 h-1 mx-4 rounded-full transition-colors ${
              step >= 2 ? 'bg-rose-500' : 'bg-zinc-200 dark:bg-white/10'
            }`} />
            
            <div className={`flex flex-col items-center ${step >= 2 ? 'text-rose-500' : 'text-zinc-400'}`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mb-1 transition-colors ${
                step >= 2 ? 'bg-rose-500 text-white' : 'bg-zinc-200 dark:bg-white/10 text-zinc-500'
              }`}>
                2
              </div>
              <span className="text-sm font-medium">输入 JD</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Step 1: Upload Resume */}
            <div className={`p-4 rounded-2xl border transition-all duration-300 ${
              step === 1 
                ? 'border-rose-500/50 bg-white dark:bg-surface shadow-sm' 
                : 'border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-surface/50 opacity-70'
            }`}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-rose-100 dark:bg-rose-500/20 flex items-center justify-center text-rose-500">
                  <FileText size={15} />
                </div>
                <h3 className="text-base font-semibold text-zinc-900 dark:text-white">上传你的简历</h3>
              </div>
              
              <FileUpload
                accept=".pdf,.docx"
                maxSize={10 * 1024 * 1024} // 10MB
                onUpload={(f) => {
                  handleUpload(f);
                  setStep(2);
                }}
              />
              {file && (
                <div className="mt-4 flex justify-end">
                  <button 
                    onClick={() => setStep(2)}
                    className="text-sm font-medium text-rose-500 hover:text-rose-600 flex items-center gap-1"
                  >
                    下一步 <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>

            {/* Step 2: JD Input */}
            <div className={`p-4 rounded-2xl border transition-all duration-300 ${
              step === 2 
                ? 'border-rose-500/50 bg-white dark:bg-surface shadow-sm' 
                : 'border-zinc-200 dark:border-white/10 bg-zinc-50/50 dark:bg-surface/50 opacity-70'
            }`}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-500/20 flex items-center justify-center text-indigo-500">
                  <Briefcase size={15} />
                </div>
                <h3 className="text-base font-semibold text-zinc-900 dark:text-white">输入岗位描述 (JD)</h3>
              </div>
              
              <div className="relative">
                <textarea
                  value={jdText}
                  onChange={(e) => setJdText(e.target.value)}
                  onFocus={() => setStep(2)}
                  placeholder="在此粘贴目标岗位的职责要求与职位描述..."
                  className="w-full h-[140px] p-3 rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-black/50 text-zinc-900 dark:text-white placeholder-zinc-400 focus:ring-2 focus:ring-rose-500/50 focus:border-rose-500 outline-none resize-none transition-all"
                />
                <div className="absolute bottom-3 right-3 text-xs text-zinc-400">
                  {jdText.length} 字符
                </div>
              </div>
              {jdText.length > 0 && jdText.length <= 50 && (
                <p className="text-xs text-rose-500 mt-2">JD 描述过短，请至少输入 50 个字符以获得准确诊断。</p>
              )}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
              <p className="text-sm text-rose-600 dark:text-rose-400">{error}</p>
            </div>
          )}

          {/* Action Area */}
          <div className="flex flex-col items-center justify-center pt-2 pb-2">
            <button
              onClick={handleStartDiagnosis}
              disabled={isDiagnosing}
              className={`
                relative overflow-hidden group w-full sm:w-80 h-14 rounded-2xl font-bold text-lg transition-all duration-300
                flex items-center justify-center gap-2
                ${isValid && !isDiagnosing
                  ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:scale-105 shadow-xl shadow-zinc-900/20 dark:shadow-white/10'
                  : 'bg-zinc-200 dark:bg-white/10 text-zinc-500 dark:text-zinc-400 hover:bg-zinc-300 dark:hover:bg-white/15'
                }
              `}
            >
              {isDiagnosing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>AI 正在分析匹配度...</span>
                </>
              ) : (
                <>
                  <Sparkles className={`w-5 h-5 ${isValid ? 'text-amber-400' : ''}`} />
                  <span>开始诊断</span>
                </>
              )}
              {isValid && !isDiagnosing && (
                <div className="absolute inset-0 bg-white/20 dark:bg-black/10 translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300 rounded-2xl" />
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeDiagnosePage;
