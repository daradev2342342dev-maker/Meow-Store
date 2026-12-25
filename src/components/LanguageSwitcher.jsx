import React from 'react';
import { useTranslation } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export const LanguageSwitcher = ({ className = '', size = 'md' }) => {
  const { lang, setLang } = useTranslation();
  const { isDark } = useTheme();

  return (
    <div className={`flex items-center rounded-xl p-0.5 text-xs font-semibold transition-colors ${
      isDark
        ? 'bg-[#0d1424] border border-slate-700/80 shadow-inner'
        : 'bg-slate-100 border border-slate-300 shadow-sm'
    } ${className}`}>
      <button
        type="button"
        onClick={() => setLang('en')}
        className={`px-2.5 py-1 rounded-lg transition-all duration-200 flex items-center gap-1.5 cursor-pointer text-xs ${
          lang === 'en'
            ? 'bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-950 font-black shadow-md shadow-cyan-500/20'
            : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
        }`}
        title="English"
      >
        <span className="text-xs">🇺🇸</span>
        <span className="font-bold">EN</span>
      </button>
      <button
        type="button"
        onClick={() => setLang('km')}
        className={`px-2.5 py-1 rounded-lg transition-all duration-200 flex items-center gap-1.5 cursor-pointer text-xs ${
          lang === 'km'
            ? 'bg-gradient-to-r from-cyan-500 to-cyan-400 text-slate-950 font-black shadow-md shadow-cyan-500/20'
            : isDark ? 'text-slate-400 hover:text-white' : 'text-slate-600 hover:text-slate-900'
        }`}
        title="ភាសាខ្មែរ (Khmer)"
      >
        <span className="text-xs">🇰🇭</span>
        <span className="font-bold">ខ្មែរ</span>
      </button>
    </div>
  );
};
