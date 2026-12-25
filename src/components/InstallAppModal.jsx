import React, { useState } from 'react';
import { usePwa } from '../context/PwaContext';
import { useTranslation } from '../context/LanguageContext';
import { GenzAppIcon } from './GameIcons';
import {
  Download,
  Smartphone,
  Monitor,
  Apple,
  Share2,
  PlusSquare,
  CheckCircle2,
  X,
  Zap,
  ShieldCheck,
  Sparkles,
  ArrowRight,
  ExternalLink,
  Laptop
} from 'lucide-react';

export const InstallAppModal = () => {
  const {
    isModalOpen,
    closeInstallModal,
    promptInstall,
    deferredPrompt,
    isInstalled,
    platform,
    isIOS,
    isAndroid,
    isWindows,
    isMac
  } = usePwa();
  const { isKm, t } = useTranslation();

  // Active platform tab
  const [activeTab, setActiveTab] = useState(isIOS ? 'ios' : (isWindows || isMac ? 'pc' : 'android'));

  if (!isModalOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div
        className="relative w-full max-w-lg rounded-3xl bg-[#0b101d] border border-cyan-500/50 shadow-[0_0_50px_rgba(6,182,212,0.35)] overflow-hidden flex flex-col max-h-[92vh] animate-scale-in animate-cyber-glow"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient background glow orb */}
        <div className="absolute top-0 right-1/4 w-48 h-48 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -z-0" />
        <div className="absolute bottom-0 left-1/4 w-48 h-48 bg-red-500/10 rounded-full blur-3xl pointer-events-none -z-0" />

        {/* Modal Top Glow Header */}
        <div className="relative p-5 bg-gradient-to-r from-[#0d1c38] via-[#0b2447] to-[#0d1c38] border-b border-dark-border flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-3.5">
            {/* Unified GenzAppIcon component with Cyber Halo */}
            <GenzAppIcon className="w-12 h-12" imgClass="w-9 h-9" glow={true} />


            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white tracking-tight">
                  {isKm ? 'ដំឡើងកម្មវិធី MEOW STORE' : 'Install MEOW STORE App'}
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-gradient-to-r from-cyan-400 to-blue-400 text-slate-950 shadow-sm shadow-cyan-400/40 animate-pulse">
                  PC & MOBILE
                </span>
              </div>
              <p className="text-xs text-cyan-300/90 font-medium mt-0.5">
                {isKm ? 'បញ្ចូលលុយហ្គេមលឿន & កាត់ចូលភ្លាមៗ 1-Click' : 'Instant 1-Click Game Reloads & Faster Speed'}
              </p>
            </div>
          </div>

          <button
            onClick={closeInstallModal}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white transition-all duration-200 hover:scale-110 hover:rotate-90 cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5 scrollbar-thin z-10">
          
          {/* Platform Tab Switcher */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-[#070b14] border border-slate-800 shadow-inner">
            <button
              type="button"
              onClick={() => setActiveTab('pc')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                activeTab === 'pc'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-lg shadow-cyan-500/25 scale-[1.02]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Monitor className={`w-4 h-4 transition-transform ${activeTab === 'pc' ? 'scale-110' : ''}`} />
              <span>{isKm ? 'កុំព្យូទ័រ (PC)' : 'PC / Windows'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('android')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                activeTab === 'android'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-lg shadow-cyan-500/25 scale-[1.02]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Smartphone className={`w-4 h-4 transition-transform ${activeTab === 'android' ? 'scale-110' : ''}`} />
              <span>Android</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('ios')}
              className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-200 cursor-pointer ${
                activeTab === 'ios'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 shadow-lg shadow-cyan-500/25 scale-[1.02]'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              <Apple className={`w-4 h-4 transition-transform ${activeTab === 'ios' ? 'scale-110' : ''}`} />
              <span>iPhone / iOS</span>
            </button>
          </div>

          {/* Tab Content: PC / Windows / Mac */}
          {activeTab === 'pc' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-dark-card to-dark-bg border border-cyan-500/40 space-y-3.5 shadow-lg">
                <div className="flex items-center gap-2 text-cyan-300 font-bold text-xs">
                  <Laptop className="w-4 h-4 text-cyan-400 animate-bounce-subtle" />
                  <span>{isKm ? 'ដំឡើងលើ Windows PC ឬ Mac តាម Chrome/Edge' : 'Install on Windows PC or Mac via Chrome / Edge'}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isKm
                    ? 'ចុចប៊ូតុង "ដំឡើងលើ PC ឥឡូវនេះ" ខាងក្រោម ដើម្បីបន្ថែម Meow store ទៅលើ Desktop និង Taskbar របស់អ្នក។ ដំណើរការពេញលេញ 100% ដូចកម្មវិធីកុំព្យូទ័រសុទ្ធ!'
                    : 'Click the button below to install Meow store directly on your Desktop and Taskbar. Runs at ultra-fast native speed!'}
                </p>

                {deferredPrompt ? (
                  <button
                    type="button"
                    onClick={promptInstall}
                    className="relative overflow-hidden w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-400 via-cyan-500 to-blue-600 hover:opacity-95 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/40 transition-all duration-200 hover:scale-[1.02] active:scale-98 cursor-pointer group"
                  >
                    {/* Shimmer sweep */}
                    <div className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 animate-shimmer-sweep pointer-events-none" />
                    <Download className="w-4 h-4 stroke-[3] group-hover:-translate-y-0.5 transition-transform" />
                    <Zap className="w-4 h-4 fill-amber-300 text-amber-300 animate-zap-glow" />
                    <span className="relative z-10">{isKm ? 'ដំឡើងលើ PC ឥឡូវនេះ (1-Click)' : '1-Click Install on PC Desktop'}</span>
                  </button>
                ) : (
                  <div className="p-3.5 rounded-xl bg-dark-bg/80 border border-slate-700/60 space-y-2.5 text-xs">
                    <div className="text-amber-300 font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin-slow" />
                      <span>{isKm ? 'របៀបដំឡើងដោយដៃលើ Browser:' : 'Manual Browser Install Step:'}</span>
                    </div>
                    <ol className="list-decimal list-inside space-y-1.5 text-slate-300 pl-1 leading-relaxed">
                      <li>{isKm ? 'ចុចលើរូប ⊕ (Install App) នៅខាងស្តាំរបារអាសយដ្ឋាន URL នៃ Chrome/Edge' : 'Click the ⊕ (Install App) icon on the right side of your Chrome/Edge address bar.'}</li>
                      <li>{isKm ? 'ជ្រើសរើស "Install" ដើម្បីដាក់ icon លើ Desktop' : 'Click "Install" to place Meow store on your Desktop & Taskbar.'}</li>
                    </ol>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab Content: Android */}
          {activeTab === 'android' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/30 via-dark-card to-dark-bg border border-emerald-500/40 space-y-3.5 shadow-lg">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs">
                  <Smartphone className="w-4 h-4 text-emerald-400 animate-bounce-subtle" />
                  <span>{isKm ? 'ដំឡើងលើទូរស័ព្ទ Android' : 'Install on Android Phone & Tablet'}</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {isKm
                    ? 'បន្ថែម Meow store ទៅលើអេក្រង់ដើម (Home Screen) នៃទូរស័ព្ទរបស់អ្នក ដើម្បីចូលបញ្ចូលពេជ្រភ្លាមៗដោយមិនចាំបាច់វាយឈ្មោះវេបសាយឡើងវិញ។'
                    : 'Add Meow store directly to your Android Home Screen for fast 1-tap diamond reloads anytime.'}
                </p>

                {deferredPrompt ? (
                  <button
                    type="button"
                    onClick={promptInstall}
                    className="relative overflow-hidden w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-500 hover:opacity-95 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/40 transition-all duration-200 hover:scale-[1.02] active:scale-98 cursor-pointer group"
                  >
                    <div className="absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent skew-x-12 animate-shimmer-sweep pointer-events-none" />
                    <Download className="w-4 h-4 stroke-[3] group-hover:-translate-y-0.5 transition-transform" />
                    <Zap className="w-4 h-4 fill-amber-300 text-amber-300 animate-zap-glow" />
                    <span className="relative z-10">{isKm ? 'ដំឡើងលើ Android (1-Click)' : 'Add to Android Home Screen'}</span>
                  </button>
                ) : (
                  <div className="p-3.5 rounded-xl bg-dark-bg/80 border border-slate-700/60 space-y-2.5 text-xs">
                    <div className="text-emerald-300 font-bold flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-spin-slow" />
                      <span>{isKm ? 'របៀបដំឡើងលើ Chrome Android:' : 'How to install on Chrome Android:'}</span>
                    </div>
                    <ol className="list-decimal list-inside space-y-1.5 text-slate-300 pl-1 leading-relaxed">
                      <li>{isKm ? 'ចុចលើសញ្ញាចុចបី ⋮ នៅជ្រុងខាងស្តាំលើនៃ Chrome' : 'Tap the three dots (⋮) menu in Chrome top-right corner.'}</li>
                      <li>{isKm ? 'ជ្រើសរើស "Add to Home screen" ឬ "Install app"' : 'Select "Install app" or "Add to Home screen".'}</li>
                      <li>{isKm ? 'ចុច "Install" ដើម្បីបញ្ចប់' : 'Tap "Install" to place Meow store on your home screen.'}</li>
                    </ol>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab Content: iOS (iPhone / iPad) */}
          {activeTab === 'ios' && (
            <div className="space-y-4 animate-fade-in">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-dark-card to-dark-bg border border-indigo-500/40 space-y-3.5 shadow-lg">
                <div className="flex items-center gap-2 text-indigo-300 font-bold text-xs">
                  <Apple className="w-4 h-4 text-indigo-400 animate-bounce-subtle" />
                  <span>{isKm ? 'របៀបដំឡើងលើ iPhone & iPad (Safari)' : 'Install on iPhone & iPad via Safari'}</span>
                </div>

                <div className="space-y-2.5">
                  {/* Step 1 */}
                  <div className="p-3 rounded-xl bg-[#090d19] border border-indigo-500/20 flex items-start gap-3 hover:border-indigo-500/40 transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-300 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </div>
                    <div className="text-xs text-slate-200">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        {isKm ? 'ចុចប៊ូតុង Share' : 'Tap the Share Button'}
                        <Share2 className="w-3.5 h-3.5 text-blue-400 inline animate-pulse" />
                      </span>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        {isKm ? 'ប៊ូតុងស្ថិតនៅរបារខាងក្រោមនៃកម្មវិធី Safari លើ iPhone របស់អ្នក' : 'Located in the bottom menu bar of Safari browser.'}
                      </p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="p-3 rounded-xl bg-[#090d19] border border-indigo-500/20 flex items-start gap-3 hover:border-indigo-500/40 transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-300 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </div>
                    <div className="text-xs text-slate-200">
                      <span className="font-bold text-white flex items-center gap-1.5">
                        {isKm ? 'ជ្រើសរើស "Add to Home Screen"' : 'Tap "Add to Home Screen"'}
                        <PlusSquare className="w-3.5 h-3.5 text-emerald-400 inline animate-pulse" />
                      </span>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        {isKm ? 'អូសចុះក្រោមបន្តិច រួចចុចលើ "បន្ថែមទៅទំព័រដើម"' : 'Scroll down the share sheet and tap "Add to Home Screen".'}
                      </p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="p-3 rounded-xl bg-[#090d19] border border-indigo-500/20 flex items-start gap-3 hover:border-indigo-500/40 transition-colors">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-300 font-black text-xs flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </div>
                    <div className="text-xs text-slate-200">
                      <span className="font-bold text-white">
                        {isKm ? 'ចុច "Add" នៅជ្រុងខាងស្តាំលើ' : 'Tap "Add" in the top-right corner'}
                      </span>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        {isKm ? 'កម្មវិធី Meow store នឹងបង្ហាញលើអេក្រង់ដើមរបស់អ្នកភ្លាមៗ!' : 'Meow store app icon will be added to your iPhone home screen!'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Key Advantages of App */}
          <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
            <div className="p-3 rounded-2xl bg-dark-card border border-dark-border flex items-center gap-2.5 hover:border-amber-500/40 hover:bg-slate-800/60 transition-all duration-300 group cursor-default">
              <Zap className="w-5 h-5 text-amber-400 shrink-0 animate-zap-glow" />
              <div>
                <div className="font-black text-white text-[11px] group-hover:text-amber-300 transition-colors">{isKm ? 'ល្បឿនលឿន 2X' : '2X Faster Speed'}</div>
                <div className="text-[10px] text-slate-400">{isKm ? 'បើកភ្លាមៗ 0 វិនាទី' : 'Instant 0s loading'}</div>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-dark-card border border-dark-border flex items-center gap-2.5 hover:border-cyan-500/40 hover:bg-slate-800/60 transition-all duration-300 group cursor-default">
              <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 animate-shield-glow" />
              <div>
                <div className="font-black text-white text-[11px] group-hover:text-cyan-300 transition-colors">{isKm ? 'សុវត្ថិភាព 100%' : '100% Secure'}</div>
                <div className="text-[10px] text-slate-400">{isKm ? 'ទូទាត់ CutLuy ស្រួល' : 'Seamless KHQR Checkout'}</div>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-[#070b14] border-t border-dark-border flex items-center justify-between shrink-0 z-10">
          <div className="flex items-center gap-2 text-[11px] text-slate-400 font-medium">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>{isKm ? 'ទំហំ 0 MB (ដំឡើងមិនចំណាយអង្គចងចាំ)' : 'Zero MB size • No app store needed'}</span>
          </div>

          <button
            type="button"
            onClick={closeInstallModal}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-gradient-to-r hover:from-cyan-500 hover:to-blue-600 hover:text-slate-950 text-white text-xs font-bold transition-all duration-200 hover:scale-105 active:scale-95 shadow-sm cursor-pointer"
          >
            {isKm ? 'រួចរាល់' : 'Got it'}
          </button>
        </div>

      </div>
    </div>
  );
};
