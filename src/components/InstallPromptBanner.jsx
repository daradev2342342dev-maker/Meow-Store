import React, { useState, useEffect } from 'react';
import { usePwa } from '../context/PwaContext';
import { useTranslation } from '../context/LanguageContext';
import { GenzAppIcon } from './GameIcons';
import {
  Download,
  Smartphone,
  Monitor,
  X,
  Sparkles,
  Zap,
  ArrowRight
} from 'lucide-react';

export const InstallPromptBanner = () => {
  const { isInstalled, isIOS, isAndroid, isWindows, isMac, openInstallModal, promptInstall, deferredPrompt } = usePwa();
  const { isKm } = useTranslation();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const isDismissed = sessionStorage.getItem('genz_pwa_banner_dismissed');
    if (isDismissed) setDismissed(true);
  }, []);

  const handleDismiss = () => {
    setDismissed(true);
    sessionStorage.setItem('genz_pwa_banner_dismissed', 'true');
  };

  // If already installed as native standalone app or dismissed in this session, don't show floating bar
  if (isInstalled || dismissed) return null;

  return (
    <div className="fixed bottom-3 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-md z-40 animate-fade-in-up">
      <div className="relative p-3.5 rounded-2xl bg-gradient-to-r from-[#09152a]/95 via-[#0c1e3d]/95 to-[#09152a]/95 backdrop-blur-xl border border-cyan-500/40 shadow-[0_10px_35px_rgba(0,0,0,0.6)] flex items-center justify-between gap-3">
        
        {/* App Logo & Details */}
        <div className="flex items-center gap-3 min-w-0">
          <GenzAppIcon className="w-10 h-10" imgClass="w-7 h-7" glow={true} />

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h4 className="text-xs font-black text-white truncate">
                {isKm ? 'ដំឡើង MEOW STORE' : 'Install MEOW STORE'}
              </h4>
              <span className="px-1.5 py-0.5 rounded text-[8px] font-black uppercase bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 shadow-sm animate-pulse">
                {isWindows || isMac ? 'PC' : 'Mobile'}
              </span>
            </div>
            <p className="text-[10px] text-cyan-300 truncate">
              {isKm ? 'ចូលបញ្ចូលពេជ្រភ្លាមៗ 1-Click' : '1-Click Fast Top-Up Experience'}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={promptInstall}
            className="relative overflow-hidden py-1.5 px-3.5 rounded-xl bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-600 hover:opacity-95 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/30 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer group"
          >
            <div className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 animate-shimmer-sweep pointer-events-none" />
            <Download className="w-3.5 h-3.5 stroke-[2.5] group-hover:-translate-y-0.5 transition-transform" />
            <span className="relative z-10">{isKm ? 'ដំឡើង' : 'Install'}</span>
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            className="p-1 rounded-lg hover:bg-slate-800/80 text-slate-400 hover:text-white transition-all duration-200 hover:rotate-90 cursor-pointer"
            title="Dismiss"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Outer Glow */}
        <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-cyan-500/30 via-red-500/20 to-blue-500/30 -z-10 blur-sm animate-pulse-glow" />
      </div>
    </div>
  );
};
