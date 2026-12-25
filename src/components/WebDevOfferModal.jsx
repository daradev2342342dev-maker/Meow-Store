import React, { useState } from 'react';
import {
  X,
  Sparkles,
  CheckCircle2,
  Zap,
  Globe,
  Send,
  MessageCircle,
  ExternalLink,
  Copy,
  Check,
  Gamepad2,
  ShieldCheck,
  CreditCard,
  Gift,
  Server,
  Layers,
  PhoneCall,
  Flame,
  ArrowRight,
  Sparkle
} from 'lucide-react';
import { KHQRBadge, ABAPayBadge } from './GameIcons';

export const WebDevOfferModal = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientContact, setClientContact] = useState('');
  const [selectedPlan, setSelectedPlan] = useState('deposit_100'); // 'deposit_100' or 'full_150'
  const [webName, setWebName] = useState('');
  const [selectedGames, setSelectedGames] = useState([
    'Free Fire (FF)',
    'Mobile Legends (MLBB)'
  ]);

  if (!isOpen) return null;

  const standardGames = [
    {
      name: 'Free Fire (FF)',
      tag: 'Included',
      ready: true,
      image: '/assets/games/free-fire-kh.png',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    },
    {
      name: 'Mobile Legends (MLBB)',
      tag: 'Included',
      ready: true,
      image: '/assets/games/mobile-legends.png',
      badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
    }
  ];

  const customGames = [
    {
      name: 'PUBG Mobile',
      tag: 'Add-on',
      image: '/assets/games/pubg-mobile.png',
      badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
    },
    {
      name: 'Roblox (Robux)',
      tag: 'Add-on',
      image: '/assets/games/roblox.png',
      badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
    },
    {
      name: 'Honor of Kings (HoK)',
      tag: 'Add-on',
      image: '/assets/games/honor-of-kings.webp',
      badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
    },
    {
      name: 'Magic Chess Go Go',
      tag: 'Add-on',
      image: '/assets/games/magic-chest-gogo-s8.webp',
      badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
    },
    {
      name: 'ផ្សេងៗទៀតតាមចិត្ត',
      tag: 'Custom',
      icon: '✨',
      badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/30'
    }
  ];

  const toggleGame = (gameName) => {
    if (selectedGames.includes(gameName)) {
      if (selectedGames.length > 1) {
        setSelectedGames(selectedGames.filter((g) => g !== gameName));
      }
    } else {
      setSelectedGames([...selectedGames, gameName]);
    }
  };

  const handleCopyTelegram = () => {
    navigator.clipboard.writeText('@darazzdev');
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleSendToTelegram = (e) => {
    e.preventDefault();
    const planText = selectedPlan === 'deposit_100' ? 'កក់ 100$ (Deposit)' : 'ទូទាត់ពេញ 150$ (Full Payment)';
    const gamesList = selectedGames.join(', ');
    const msg = 
`🚀 *សំណើកក់សេវាកម្មបង្កើត Website Topup ហ្គេម*
👤 *ឈ្មោះអតិថិជន:* ${clientName || 'មិនបានបញ្ជាក់'}
📞 *ទំនាក់ទំនង:* ${clientContact || 'មិនបានបញ្ជាក់'}
🌐 *ឈ្មោះ Web ដែលចង់បាន:* ${webName || 'តាមការប្រឹក្សា'}
💰 *កញ្ចប់ដែលជ្រើសរើស:* ${planText}
🎮 *ហ្គេមដែលត្រូវការ:* ${gamesList}

សួស្តីបង @darazzdev ខ្ញុំចង់ពិភាក្សាលម្អិតអំពីការបង្កើត Web Topup នេះបាទ/ចាស!`;

    const encodedMsg = encodeURIComponent(msg);
    window.open(`https://t.me/DaraApi?text=${encodedMsg}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-slate-950/85 backdrop-blur-md overflow-y-auto animate-fadeIn">
      <div 
        className="relative w-full max-w-3xl my-auto rounded-3xl bg-gradient-to-b from-[#0e1628] via-[#0a0f1d] to-[#070b14] border border-cyan-500/40 shadow-[0_0_50px_rgba(6,182,212,0.25)] overflow-hidden text-slate-100 transition-all duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow Header Ambient Background */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-32 bg-gradient-to-r from-cyan-500/20 via-blue-500/30 to-purple-600/20 blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-all border border-slate-700/60 shadow-lg"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Content Scrollable Container */}
        <div className="max-h-[88vh] overflow-y-auto p-5 sm:p-7 md:p-8 space-y-6 custom-scrollbar">
          
          {/* 1. Header Banner */}
          <div className="text-center space-y-3 pt-2">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 text-xs font-black tracking-wider uppercase shadow-inner">
              <Sparkles className="w-4 h-4 text-cyan-400 animate-pulse" />
              <span>OFFICIAL WEB DEVELOPMENT SERVICE</span>
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white">
              បង្កើត <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-300 bg-clip-text text-transparent">Website Topup ហ្គេម</span> ស្វ័យប្រវត្តិ
            </h2>

            <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto leading-relaxed">
              ប្រព័ន្ធវេបសាយ Top-Up ល្បឿនលឿន គាំទ្រការទូទាត់ស្វ័យប្រវត្តិតាម <span className="text-cyan-300 font-bold">Bakong KHQR</span> & <span className="text-red-400 font-bold">CutLuy</span> មានស្តុក API ស្រាប់ គ្រប់គ្រងងាយស្រួល!
            </p>
          </div>

          {/* 2. Special Pricing & Offer Callout Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Promo Deposit Card */}
            <div 
              onClick={() => setSelectedPlan('deposit_100')}
              className={`cursor-pointer relative p-5 rounded-2xl border transition-all duration-300 ${
                selectedPlan === 'deposit_100'
                  ? 'bg-gradient-to-br from-cyan-950/80 to-blue-900/40 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.3)] ring-2 ring-cyan-500/30'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="absolute -top-3 right-4 px-2.5 py-0.5 rounded-full bg-cyan-500 text-slate-950 font-black text-[10px] uppercase tracking-wider shadow">
                ពេញនិយមបំផុត
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">កក់មុន (Deposit)</span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-3xl sm:text-4xl font-black text-white">$100</span>
                    <span className="text-xs text-slate-400 font-medium">/ យក Web ប្រើភ្លាមៗ</span>
                  </div>
                </div>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                  selectedPlan === 'deposit_100' ? 'bg-cyan-500 border-cyan-400 text-slate-950' : 'border-slate-700'
                }`}>
                  {selectedPlan === 'deposit_100' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </div>
              <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">
                👉 <strong className="text-white">កក់ត្រឹម $100</strong> ទទួលបានវេបសាយយកទៅដំណើរការរកចំណូលភ្លាមៗ!
              </p>
            </div>

            {/* Full Price Card */}
            <div 
              onClick={() => setSelectedPlan('full_150')}
              className={`cursor-pointer relative p-5 rounded-2xl border transition-all duration-300 ${
                selectedPlan === 'full_150'
                  ? 'bg-gradient-to-br from-indigo-950/80 to-purple-900/40 border-indigo-400 shadow-[0_0_20px_rgba(99,102,241,0.3)] ring-2 ring-indigo-500/30'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">តម្លៃពេញ (Full Price)</span>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-3xl sm:text-4xl font-black text-white">$150</span>
                    <span className="text-xs text-slate-500 line-through font-semibold">$250</span>
                  </div>
                </div>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${
                  selectedPlan === 'full_150' ? 'bg-indigo-500 border-indigo-400 text-white' : 'border-slate-700'
                }`}>
                  {selectedPlan === 'full_150' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </div>
              </div>
              <p className="text-xs text-slate-300 mt-2.5 leading-relaxed">
                🎉 តម្លៃពេញទូទាត់ដាច់ស្រេច ថែមជូនការ Support និងកែប្រែ Logo/Brand តាមចិត្ត!
              </p>
            </div>
          </div>


          {/* 4. Included & Custom Game Selections with REAL GAME IMAGES */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                <Gamepad2 className="w-4 h-4 text-cyan-400" />
                <span>បញ្ជីហ្គេមដែលទទួលបាន និងអាចបន្ថែមបាន (Game Catalog)</span>
              </h4>
              <span className="text-[11px] text-slate-400">ចុចលើហ្គេមដើម្បីជ្រើសរើស</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
              {/* Ready out of the box (Standard Games) */}
              {standardGames.map((g) => {
                const isChecked = selectedGames.includes(g.name);
                return (
                  <div
                    key={g.name}
                    onClick={() => toggleGame(g.name)}
                    className={`cursor-pointer p-3 rounded-2xl border transition-all flex flex-col justify-between gap-2.5 group relative overflow-hidden ${
                      isChecked
                        ? 'bg-gradient-to-b from-emerald-950/60 to-[#0b1b1a] border-emerald-400/90 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.25)] ring-1 ring-emerald-400/50'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 opacity-60 hover:opacity-80'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      {/* Real Game Logo Icon */}
                      <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-700/80 p-0.5 bg-slate-950 shrink-0 shadow-md group-hover:scale-105 transition-transform">
                        <img
                          src={g.image}
                          alt={g.name}
                          className="w-full h-full object-cover rounded-[8px]"
                        />
                      </div>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${g.badgeClass}`}>
                        {g.tag}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white leading-tight">{g.name}</span>
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center border shrink-0 ${
                        isChecked ? 'bg-emerald-500 border-emerald-400 text-slate-950' : 'border-slate-700'
                      }`}>
                        {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Addons & Custom Games */}
              {customGames.map((g) => {
                const isChecked = selectedGames.includes(g.name);
                return (
                  <div
                    key={g.name}
                    onClick={() => toggleGame(g.name)}
                    className={`cursor-pointer p-3 rounded-2xl border transition-all flex flex-col justify-between gap-2.5 group relative overflow-hidden ${
                      isChecked
                        ? 'bg-gradient-to-b from-cyan-950/60 to-[#091a2e] border-cyan-400/90 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.25)] ring-1 ring-cyan-400/50'
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      {/* Real Game Logo or Styled Custom Icon */}
                      <div className="w-10 h-10 rounded-xl overflow-hidden border border-slate-700/80 p-0.5 bg-slate-950 shrink-0 shadow-md group-hover:scale-105 transition-transform">
                        {g.image ? (
                          <img
                            src={g.image}
                            alt={g.name}
                            className="w-full h-full object-cover rounded-[8px]"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-lg bg-gradient-to-tr from-purple-500/20 to-pink-500/20 rounded-[8px]">
                            {g.icon}
                          </div>
                        )}
                      </div>
                      <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${g.badgeClass}`}>
                        {g.tag}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white leading-tight">{g.name}</span>
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center border shrink-0 ${
                        isChecked ? 'bg-cyan-500 border-cyan-400 text-slate-950' : 'border-slate-700'
                      }`}>
                        {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. Key System Advantages with Real Logos & Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-cyan-400 font-bold text-xs">
                  <CreditCard className="w-4 h-4" />
                  <span>Bakong & ABA KHQR</span>
                </div>
                <img src="/assets/aba-khqr-pill.png" alt="KHQR" className="h-4 object-contain" />
              </div>
              <p className="text-[11px] text-slate-400 leading-normal">
                គាំទ្រស្កេនទូទាត់លុយរៀល & ដុល្លារ ពិនិត្យស្វ័យប្រវត្តិក្នុងរយៈពេល 15 វិនាទី!
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-amber-400 font-bold text-xs">
                <Gift className="w-4 h-4" />
                <span>ថែមជូន Stock API</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal">
                Free ស្តុក API សម្រាប់ Top-Up ហ្គេម Free Fire និង Mobile Legends ចូលភ្លាមៗ!
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-emerald-400 font-bold text-xs">
                <Zap className="w-4 h-4" />
                <span>ដំណើរការលឿនខ្លាំង</span>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal">
                បច្ចេកវិទ្យាទំនើប React + Vite ល្បឿនលឿន មិនរអាក់រអួល មាន Admin ស្រួលគ្រប់គ្រង!
              </p>
            </div>
          </div>

          {/* 6. Contact & Direct Telegram Inquiry Form */}
          <form onSubmit={handleSendToTelegram} className="p-5 sm:p-6 rounded-2xl bg-[#0b1324] border border-cyan-500/30 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Send className="w-4 h-4 text-cyan-400" />
                  <span>ទម្រង់ទំនាក់ទំនង & កក់វេបសាយ (Telegram @darazzdev)</span>
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  បំពេញព័ត៌មានខាងក្រោម រួចចុចផ្ញើដើម្បីជជែកផ្ទាល់ជាមួយ Developer តាម Telegram
                </p>
              </div>

              {/* Copy Telegram Handle */}
              <button
                type="button"
                onClick={handleCopyTelegram}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'បានចម្លង!' : '@darazzdev'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  ឈ្មោះរបស់អ្នក (Name)
                </label>
                <input
                  type="text"
                  placeholder="ឧ. សុខ ពិសិដ្ឋ"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-300 mb-1">
                  លេខទូរស័ព្ទ ឬ Telegram Username
                </label>
                <input
                  type="text"
                  placeholder="ឧ. 012 345 678 / @username"
                  value={clientContact}
                  onChange={(e) => setClientContact(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                ឈ្មោះ Website ដែលចង់បាន (Website Brand Name - Optional)
              </label>
              <input
                type="text"
                placeholder="ឧ. KingTopup, ProGamer Shop..."
                value={webName}
                onChange={(e) => setWebName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none focus:border-cyan-400 transition-colors"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                type="submit"
                className="w-full sm:flex-1 py-3 px-5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 transition-all hover:scale-[1.01]"
              >
                <MessageCircle className="w-4 h-4 fill-slate-950" />
                <span>ផ្ញើសំណើ & Inbox ទៅ Telegram @darazzdev</span>
              </button>

              <a
                href="https://t.me/DaraApi"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto py-3 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 border border-slate-700 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Inbox ផ្ទាល់ (@darazzdev)</span>
              </a>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
};
