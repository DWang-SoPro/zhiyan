import React from 'react';
import { Globe } from 'lucide-react';
import { useI18n } from '../i18n';

export const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage, t } = useI18n();

  const toggleLanguage = () => {
    setLanguage(language === 'zh-CN' ? 'en-US' : 'zh-CN');
  };

  return (
    <button
      onClick={toggleLanguage}
      className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors shadow-sm text-xs font-medium text-zinc-600 dark:text-zinc-300 group"
      title={language === 'zh-CN' ? t('languageSwitcher.switchToEnglish') : t('languageSwitcher.switchToChinese')}
    >
      <Globe size={14} className="text-zinc-400 group-hover:text-black dark:group-hover:text-white transition-colors" />
      <span>{language === 'zh-CN' ? t('languageSwitcher.chinese') : t('languageSwitcher.english')}</span>
    </button>
  );
};
