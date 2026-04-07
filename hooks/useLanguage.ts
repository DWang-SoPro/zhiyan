import { useState, useEffect } from 'react';

export type Language = 'zh-CN' | 'en-US';

export function useLanguage() {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem('resume-language');
    if (saved === 'zh-CN' || saved === 'en-US') {
      return saved as Language;
    }
    return 'zh-CN';
  });

  useEffect(() => {
    const handleLanguageChange = (e: CustomEvent) => {
      setLanguageState(e.detail);
    };

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'resume-language') {
        setLanguageState(e.newValue as Language || 'zh-CN');
      }
    };

    window.addEventListener('language-change', handleLanguageChange as EventListener);
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('language-change', handleLanguageChange as EventListener);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('resume-language', lang);
    window.dispatchEvent(new CustomEvent('language-change', { detail: lang }));
  };

  return { language, setLanguage };
}

