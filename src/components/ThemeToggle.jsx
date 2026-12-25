import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export const ThemeToggle = ({ className = '', showLabel = false, size = 'md' }) => {
  const { theme, toggleTheme, isDark } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title={isDark ? 'Switch to Light (Day) Mode' : 'Switch to Night (Dark) Mode'}
      aria-label="Toggle Theme"
      className={`relative inline-flex items-center justify-center rounded-xl border transition-all duration-300 group cursor-pointer ${
        isDark
          ? 'bg-slate-900/90 border-slate-700/80 text-amber-400 hover:border-amber-400/50 hover:bg-slate-800 shadow-sm'
          : 'bg-white border-slate-300 text-indigo-600 hover:border-indigo-400 hover:bg-slate-50 shadow-sm shadow-slate-200'
      } ${
        size === 'sm' ? 'p-1.5 text-xs gap-1.5' : 'p-2 text-xs sm:text-sm gap-2'
      } ${className}`}
    >
      <div className="relative w-4 h-4 flex items-center justify-center">
        {isDark ? (
          <Moon className="w-4 h-4 text-amber-400 transition-transform duration-500 rotate-0 group-hover:-rotate-12 group-hover:scale-110" />
        ) : (
          <Sun className="w-4 h-4 text-amber-500 transition-transform duration-500 rotate-0 group-hover:rotate-45 group-hover:scale-110" />
        )}
      </div>

      {showLabel && (
        <span className={`font-bold tracking-tight text-[11px] select-none ${
          isDark ? 'text-slate-300 group-hover:text-amber-300' : 'text-slate-700 group-hover:text-indigo-600'
        }`}>
          {isDark ? 'Night' : 'Light'}
        </span>
      )}
    </button>
  );
};
