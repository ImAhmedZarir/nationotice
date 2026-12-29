'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { STRINGS, getFeedLabel, translateCategoryName } from '@/lib/i18n';
import { formatDateLocalized, formatNumberLocalized } from '@/lib/dates';

const STORAGE_KEY = 'nn_lang';

const LanguageContext = createContext({
  lang: 'bn',
  setLang: () => {},
  toggleLang: () => {},
  t: STRINGS.bn,
  fmtDate: (v, opts) => formatDateLocalized(v, 'bn', opts),
  fmtNum: (v) => formatNumberLocalized(v, 'bn'),
  feedLabel: (key, fallback) => getFeedLabel(key, 'bn', fallback),
  catLabel: (name) => translateCategoryName(name, 'bn'),
});

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState('bn');

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'en' || saved === 'bn') {
        setLangState(saved);
        document.documentElement.lang = saved;
      }
    } catch {
      // Ignore storage access errors in restricted frames
    }
  }, []);

  const setLang = (next) => {
    if (next !== 'bn' && next !== 'en') return;
    setLangState(next);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = next;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
  };

  const value = useMemo(
    () => ({
      lang,
      setLang,
      toggleLang: () => setLang(lang === 'bn' ? 'en' : 'bn'),
      t: STRINGS[lang] || STRINGS.bn,
      fmtDate: (v, opts) => formatDateLocalized(v, lang, opts),
      fmtNum: (v) => formatNumberLocalized(v, lang),
      feedLabel: (key, fallback) => getFeedLabel(key, lang, fallback),
      catLabel: (name) => translateCategoryName(name, lang),
    }),
    [lang]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
