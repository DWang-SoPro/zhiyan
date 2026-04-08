import React, { createContext, useContext, useCallback, useMemo } from 'react';
import { useLanguage, Language } from '../hooks/useLanguage';
import zhCN from './zh-CN.json';
import enUS from './en-US.json';

// Translation resources
const resources = {
  'zh-CN': zhCN,
  'en-US': enUS,
} as const;

type Resources = typeof resources;
type LanguageKey = keyof Resources;

// Deep path type helper
type PathImpl<T, Key extends keyof T> = Key extends string
  ? T[Key] extends Record<string, any>
    ? T[Key] extends ArrayLike<any>
      ? Key | `${Key}.${PathImpl<T[Key], Exclude<keyof T[Key], keyof any[]>>}`
      : Key | `${Key}.${PathImpl<T[Key], keyof T[Key]>}`
    : Key
  : never;

type TranslationKey = PathImpl<Resources['zh-CN'], keyof Resources['zh-CN']>;

// Context type
interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: TranslationKey, params?: Record<string, string | number>) => string;
}

// Create context
const I18nContext = createContext<I18nContextType | undefined>(undefined);

// Helper to get nested value from object by dot-notation path
function getNestedValue(obj: any, path: string): any {
  const keys = path.split('.');
  let value = obj;
  
  for (const key of keys) {
    if (value === null || value === undefined) {
      return undefined;
    }
    value = value[key];
  }
  
  return value;
}

// Provider component
export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language, setLanguage } = useLanguage();

  // Translation function
  const t = useCallback(
    (key: TranslationKey, params?: Record<string, string | number>): string => {
      const translations = resources[language as LanguageKey] || resources['zh-CN'];
      let value = getNestedValue(translations, key);

      // Fallback to Chinese if key not found
      if (value === undefined) {
        value = getNestedValue(resources['zh-CN'], key);
      }

      // If still not found, return the key
      if (value === undefined) {
        console.warn(`[i18n] Translation key not found: ${key}`);
        return key;
      }

      // If value is not a string, return the key
      if (typeof value !== 'string') {
        console.warn(`[i18n] Translation value is not a string for key: ${key}`);
        return key;
      }

      // Replace parameters
      if (params) {
        return Object.entries(params).reduce((result, [paramKey, paramValue]) => {
          return result.replace(new RegExp(`{${paramKey}}`, 'g'), String(paramValue));
        }, value);
      }

      return value;
    },
    [language]
  );

  const contextValue = useMemo(
    () => ({
      language,
      setLanguage,
      t,
    }),
    [language, setLanguage, t]
  );

  return (
    <I18nContext.Provider value={contextValue}>
      {children}
    </I18nContext.Provider>
  );
};

// Hook to use i18n
export function useI18n(): I18nContextType {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error('useI18n must be used within an I18nProvider');
  }
  return context;
}

// Re-export types
export type { TranslationKey, Language };
