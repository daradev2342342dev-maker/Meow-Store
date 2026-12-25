import React, { createContext, useContext, useState, useEffect } from 'react';
import en from '../i18n/en.json';
import km from '../i18n/km.json';

const translations = { en, km };

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(() => {
    const saved = localStorage.getItem('genz_lang') || localStorage.getItem('daratopup_lang');
    return (saved === 'km' || saved === 'en') ? saved : 'en';
  });

  const setLang = (newLang) => {
    const valid = newLang === 'km' ? 'km' : 'en';
    setLangState(valid);
    localStorage.setItem('genz_lang', valid);
    localStorage.setItem('daratopup_lang', valid);
  };

  const toggleLanguage = () => {
    setLang(lang === 'en' ? 'km' : 'en');
  };

  const t = (path) => {
    const keys = path.split('.');
    let current = translations[lang] || translations.en;
    for (const k of keys) {
      if (!current || current[k] === undefined) {
        // Fallback to English
        let fallback = translations.en;
        for (const fb of keys) {
          if (!fallback || fallback[fb] === undefined) return path;
          fallback = fallback[fb];
        }
        return fallback;
      }
      current = current[k];
    }
    return current;
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLanguage, t, isKm: lang === 'km' }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useTranslation = () => useContext(LanguageContext);
