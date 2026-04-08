import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Sparkles, Stethoscope, ArrowRight, Search, Loader2, BarChart2 } from 'lucide-react';
import { recommendResumeFeature } from '../services/llmService';
import { useI18n, TranslationKey } from '../i18n';

const ResumeEntryPage: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useI18n();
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
      titleKey: 'resumeEntry.features.generate.title',
      descriptionKey: 'resumeEntry.features.generate.description',
      targetAudienceKey: 'resumeEntry.features.generate.targetAudience',
      ctaKey: 'resumeEntry.features.generate.cta',
      path: '/resume/generate',
      color: 'from-emerald-500 to-cyan-500',
      activeColor: 'border-emerald-500/50 shadow-emerald-500/20',
    },
    {
      id: 'optimize',
      icon: FileText,
      titleKey: 'resumeEntry.features.optimize.title',
      descriptionKey: 'resumeEntry.features.optimize.description',
      targetAudienceKey: 'resumeEntry.features.optimize.targetAudience',
      ctaKey: 'resumeEntry.features.optimize.cta',
      path: '/resume/optimize',
      color: 'from-blue-500 to-purple-500',
      activeColor: 'border-blue-500/50 shadow-blue-500/20',
    },
    {
      id: 'diagnose',
      icon: Stethoscope,
      titleKey: 'resumeEntry.features.diagnose.title',
      descriptionKey: 'resumeEntry.features.diagnose.description',
      targetAudienceKey: 'resumeEntry.features.diagnose.targetAudience',
      ctaKey: 'resumeEntry.features.diagnose.cta',
      path: '/resume/diagnose',
      color: 'from-pink-500 to-rose-500',
      activeColor: 'border-pink-500/50 shadow-pink-500/20',
    },
  ];

  return (
    <div className="min-h-full flex items-center justify-center bg-background dark:bg-[#09090b] p-6 py-12">
      <div className="max-w-6xl w-full space-y-12">
        {/* Header */}
        <div className="text-center space-y-4 relative">
          <button
            onClick={() => navigate('/resume/analytics')}
            className="absolute right-0 top-0 hidden md:flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-white/5 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 rounded-full text-sm font-medium transition-colors"
          >
            <BarChart2 className="w-4 h-4" />
            {t('common.analytics')}
          </button>
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground dark:text-white">
            {t('resumeEntry.title')}
          </h1>
          <p className="text-lg text-muted-foreground dark:text-neutral-400 max-w-2xl mx-auto">
            {t('resumeEntry.subtitle')}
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
                placeholder={t('resumeEntry.smartRecommend.placeholder')} 
                className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-foreground dark:text-white placeholder:text-muted-foreground/60"
              />
              <button 
                onClick={handleRecommend}
                disabled={isRecommending || !inputText.trim()} 
                className="bg-foreground text-background dark:bg-white dark:text-black px-6 py-3 rounded-xl font-medium disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex items-center justify-center min-w-[80px]"
              >
                {isRecommending ? <Loader2 className="w-5 h-5 animate-spin" /> : t('resumeEntry.smartRecommend.button')}
              </button>
            </div>
          </div>
          <p className="text-xs text-center text-muted-foreground mt-3">
            {t('resumeEntry.smartRecommend.example')}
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
                    {t('resumeEntry.recommended')}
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
                      {t(feature.titleKey as TranslationKey)}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground dark:text-neutral-400">
                      {t(feature.descriptionKey as TranslationKey)}
                    </p>
                  </div>
                  
                  {/* Target Audience */}
                  <div className="inline-block px-3 py-1 rounded-full bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10">
                    <span className="text-xs font-medium text-zinc-600 dark:text-neutral-300">
                      {t(feature.targetAudienceKey as TranslationKey)}
                    </span>
                  </div>

                  {/* Arrow indicator (CTA) */}
                  <div className="pt-2 flex items-center text-sm font-medium text-foreground/80 dark:text-neutral-300 group-hover:text-foreground dark:group-hover:text-white transition-colors">
                    <span>{t(feature.ctaKey as TranslationKey)}</span>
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
