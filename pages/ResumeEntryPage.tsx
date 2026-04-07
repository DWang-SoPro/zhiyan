import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Sparkles, Stethoscope, ArrowRight, Search, Loader2 } from 'lucide-react';
import { recommendResumeFeature } from '../services/llmService';

const ResumeEntryPage: React.FC = () => {
  const navigate = useNavigate();
  const [inputText, setInputText] = useState('');
  const [isRecommending, setIsRecommending] = useState(false);
  const [recommendedFeature, setRecommendedFeature] = useState<'generate' | 'optimize' | 'diagnose' | null>(null);

  const handleRecommend = async () => {
    if (!inputText.trim()) return;
    setIsRecommending(true);
    setRecommendedFeature(null);
    
    try {
      const result = await recommendResumeFeature(inputText);
      setRecommendedFeature(result);
    } catch (error) {
      console.error('Failed to get recommendation:', error);
    } finally {
      setIsRecommending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleRecommend();
    }
  };

  const features = [
    {
      id: 'generate',
      icon: Sparkles,
      title: 'AI 简历生成',
      description: '从零开始创建专业简历，AI 引导对话式信息收集',
      targetAudience: '适合应届毕业生、转行者',
      cta: '开始创建',
      path: '/resume/generate',
      color: 'from-emerald-500 to-cyan-500',
      activeColor: 'border-emerald-500/50 shadow-emerald-500/20',
    },
    {
      id: 'optimize',
      icon: FileText,
      title: 'AI 简历优化',
      description: '上传现有简历，AI 智能优化表达与结构',
      targetAudience: '适合有简历基础，需要精进的求职者',
      cta: '优化简历',
      path: '/resume/optimize',
      color: 'from-blue-500 to-purple-500',
      activeColor: 'border-blue-500/50 shadow-blue-500/20',
    },
    {
      id: 'diagnose',
      icon: Stethoscope,
      title: 'AI 简历诊断',
      description: '对比目标岗位 JD，全面诊断匹配度与改进空间',
      targetAudience: '适合准备投递特定岗位的求职者',
      cta: '诊断匹配度',
      path: '/resume/diagnose',
      color: 'from-pink-500 to-rose-500',
      activeColor: 'border-pink-500/50 shadow-pink-500/20',
    },
  ];

  return (
    <div className="min-h-full flex items-center justify-center bg-background dark:bg-[#09090b] p-6 py-12">
      <div className="max-w-6xl w-full space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground dark:text-white">
            欢迎来到 AI 简历工坊
          </h1>
          <p className="text-lg text-muted-foreground dark:text-neutral-400 max-w-2xl mx-auto">
            智能简历生成、优化与诊断，助力你的职业发展
          </p>
        </div>

        {/* Smart Recommendation Section */}
        <div className="max-w-2xl mx-auto">
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-xl group-hover:blur-2xl transition-all duration-300 opacity-0 group-hover:opacity-100"></div>
            <div className="relative flex items-center bg-white dark:bg-[#18181b] border border-zinc-200 dark:border-white/10 rounded-2xl p-2 shadow-sm focus-within:ring-2 focus-within:ring-blue-500/50 transition-all">
              <Search className="w-5 h-5 text-muted-foreground ml-3" />
              <input 
                type="text" 
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="描述你的情况，AI 推荐适合的功能..." 
                className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-foreground dark:text-white placeholder:text-muted-foreground/60"
              />
              <button 
                onClick={handleRecommend}
                disabled={isRecommending || !inputText.trim()} 
                className="bg-foreground text-background dark:bg-white dark:text-black px-6 py-3 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex items-center justify-center min-w-[80px]"
              >
                {isRecommending ? <Loader2 className="w-5 h-5 animate-spin" /> : '推荐'}
              </button>
            </div>
          </div>
          <p className="text-xs text-center text-muted-foreground mt-3">
            例如：我是应届生，想找产品经理工作
          </p>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature) => {
            const isRecommended = recommendedFeature === feature.id;
            return (
              <button
                key={feature.path}
                onClick={() => navigate(feature.path)}
                className={`group relative overflow-hidden rounded-3xl border bg-white dark:bg-[#18181b] p-8 text-left transition-all duration-300 hover:border-zinc-300 dark:hover:border-white/20 hover:shadow-xl hover:shadow-black/5 dark:hover:shadow-black/50 hover:-translate-y-1 ${
                  isRecommended 
                    ? `border-blue-500 dark:border-blue-400 shadow-lg shadow-blue-500/20 scale-[1.02] ring-2 ring-blue-500/20` 
                    : 'border-zinc-200 dark:border-white/10'
                }`}
              >
                {/* Gradient accent */}
                <div className={`absolute inset-0 opacity-0 group-hover:opacity-[0.03] dark:group-hover:opacity-[0.05] ${isRecommended ? 'opacity-[0.05] dark:opacity-[0.1]' : ''} bg-gradient-to-br ${feature.color} transition-opacity duration-300`} />
                
                {isRecommended && (
                  <div className="absolute top-0 right-0 bg-blue-500 text-white text-xs font-bold px-3 py-1 rounded-bl-xl z-10">
                    AI 推荐
                  </div>
                )}
                
                <div className="relative space-y-6">
                  {/* Icon */}
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center shadow-lg ${isRecommended ? 'animate-pulse-slow' : ''}`}>
                    <feature.icon className="w-7 h-7 text-white" />
                  </div>

                  {/* Text */}
                  <div className="space-y-3">
                    <h3 className="text-xl font-semibold text-foreground dark:text-white group-hover:text-black dark:group-hover:text-white transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground dark:text-neutral-400">
                      {feature.description}
                    </p>
                  </div>
                  
                  {/* Target Audience */}
                  <div className="inline-block px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10">
                    <span className="text-xs font-medium text-zinc-600 dark:text-neutral-300">
                      {feature.targetAudience}
                    </span>
                  </div>

                  {/* Arrow indicator (CTA) */}
                  <div className="pt-2 flex items-center text-sm font-medium text-foreground/80 dark:text-neutral-300 group-hover:text-foreground dark:group-hover:text-white transition-colors">
                    <span>{feature.cta}</span>
                    <ArrowRight size={16} className={`ml-1.5 transition-transform ${isRecommended ? 'translate-x-2' : 'group-hover:translate-x-1'}`} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ResumeEntryPage;
