import React from 'react';

// CapCut geometric logo
export const CapCutLogo = ({ className = 'w-full h-full' }) => (
  <div className={`bg-white flex items-center justify-center p-6 ${className}`}>
    <svg viewBox="0 0 100 100" className="w-full h-full text-black fill-current">
      <path d="M15 22 L85 22 L50 48 Z" />
      <path d="M15 78 L85 78 L50 52 Z" />
    </svg>
  </div>
);

// Google Gemini multi-color star logo
export const GeminiLogo = ({ className = 'w-full h-full' }) => (
  <div className={`bg-white flex flex-col items-center justify-center p-4 ${className}`}>
    <div className="flex items-center justify-center gap-2">
      <svg viewBox="0 0 100 100" className="w-12 h-12">
        <defs>
          <linearGradient id="geminiGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1a73e8" />
            <stop offset="35%" stopColor="#8ab4f8" />
            <stop offset="70%" stopColor="#ea4335" />
            <stop offset="100%" stopColor="#fbbc04" />
          </linearGradient>
        </defs>
        <path
          d="M50 0 C50 27.6 27.6 50 0 50 C27.6 50 50 72.4 50 100 C50 72.4 72.4 50 100 50 C72.4 50 50 27.6 50 0 Z"
          fill="url(#geminiGrad)"
        />
      </svg>
      <span className="text-2xl font-bold text-slate-800 tracking-tight font-sans">
        Gemini
      </span>
    </div>
  </div>
);

// Canva cursive logo on vibrant cyan gradient
export const CanvaLogo = ({ className = 'w-full h-full' }) => (
  <div className={`bg-gradient-to-tr from-[#00c4cc] to-[#7d2ae8] flex items-center justify-center p-4 ${className}`}>
    <span className="text-white text-3xl sm:text-4xl font-extrabold italic tracking-tight font-serif drop-shadow-md">
      Canva
    </span>
  </div>
);

// Roblox tilted 3D cube logo
export const RobloxLogo = ({ className = 'w-full h-full' }) => (
  <div className={`bg-[#0d0f14] flex items-center justify-center p-6 ${className}`}>
    <div className="relative w-20 h-20 bg-slate-100 rounded-lg transform -rotate-12 shadow-2xl flex items-center justify-center">
      <div className="w-7 h-7 bg-[#0d0f14] rounded-sm transform rotate-6" />
    </div>
  </div>
);

export const DiamondCrystal = ({ className = 'w-8 h-8' }) => (
  <img src="/assets/pink-diamond.png" alt="" draggable={false}
    className={className + ' inline-block object-contain align-middle drop-shadow-[0_2px_4px_rgba(236,0,145,0.35)]'} />
);

function isDiamondPack(name = '', game = '') {
  return /d(?:ia|ai)monds?\b/i.test(name) ||
    (/^\s*\d+\s*$/.test(name) && /mobile[- ]legends|free[- ]fire|mlbb/i.test(game));
}

export function OrderDiamond({ order }) {
  return isDiamondPack(order?.package_name, order?.game_slug || order?.game_name)
    ? <DiamondCrystal className="w-5 h-5 mr-1" /> : null;
}

export function PackageArt({ pkg, gameSlug, className = 'w-8 h-8' }) {
  const [failed, setFailed] = React.useState(null);
  const src = pkg.image_url || (gameSlug === 'roblox' && '/assets/games/roblox-send.webp');
  if (src && src !== failed) {
    return <img src={src} className={className + ' object-contain drop-shadow'} alt="" onError={() => setFailed(src)} />;
  }
  if (pkg.icon_type === 'pass' || /pass|weekly/i.test(pkg.name)) return <PassTicketArt className={className} />;
  if (!isDiamondPack(pkg.name, gameSlug) && (pkg.icon_type === 'chest' || /chest|monthly|epic/i.test(pkg.name))) {
    return <DiamondChestArt className={className} />;
  }
  return <DiamondCrystal className={className} />;
}

// Diamond Pass Chest / Pass Artwork
export const PassTicketArt = ({ className = 'w-10 h-10' }) => (
  <div className={`relative flex items-center justify-center animate-sparkle ${className}`}>
    <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-purple-600 via-indigo-500 to-cyan-400 p-0.5 shadow-lg transform rotate-3">
      <div className="w-full h-full bg-[#0d1322] rounded-[6px] flex flex-col items-center justify-center p-1">
        <DiamondCrystal className="w-4 h-4" />
        <span className="text-[7px] font-black text-cyan-300 uppercase tracking-tighter">VIP PASS</span>
      </div>
    </div>
  </div>
);

// Monthly Diamond Chest Art
export const DiamondChestArt = ({ className = 'w-10 h-10' }) => (
  <div className={`relative flex items-center justify-center animate-bounce-subtle ${className}`}>
    <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-600 p-0.5 shadow-lg">
      <div className="w-full h-full bg-[#181a28] rounded-[10px] flex flex-col items-center justify-center p-1">
        <DiamondCrystal className="w-4 h-4" />
        <span className="text-[7px] font-black text-amber-300 uppercase tracking-tighter">CHEST</span>
      </div>
    </div>
  </div>
);

// MEOW STORE Brand Logo
export const BrandLogoVB = ({ className = 'w-10 h-10' }) => (
  <div className={`relative flex items-center justify-center shrink-0 animate-gz-pulse ${className}`}>
    <img
      src="/assets/genz-logo.png"
      alt="Meow Store"
      className="w-full h-full object-cover rounded-full drop-shadow-[0_2px_12px_rgba(236,72,153,0.5)] transition-all duration-300 hover:scale-110 hover:rotate-3"
    />
  </div>
);

// MEOW STORE Circular Logo with 3D pulse & hover animation
export const BrandLogoGENZ = ({ className = 'w-9 h-9' }) => (
  <div className={`relative flex items-center justify-center shrink-0 group-hover:scale-110 transition-all duration-300 cursor-pointer ${className}`}>
    {/* Subtle Ambient Pink/Cyan Glow behind logo */}
    <div className="absolute -inset-1 rounded-full bg-gradient-to-tr from-pink-500/40 via-cyan-500/20 to-rose-500/40 blur-sm opacity-70 group-hover:opacity-100 group-hover:scale-125 transition-all duration-300 pointer-events-none" />
    <img
      src="/assets/genz-logo.png"
      alt="Meow Store"
      className="relative z-10 w-full h-full object-cover drop-shadow-[0_2px_10px_rgba(236,72,153,0.6)] group-hover:drop-shadow-[0_0_16px_rgba(236,72,153,0.9)] transition-all duration-300 group-hover:rotate-6 rounded-full"
    />
  </div>
);

// Full Meow Store Brand Logo
export const GenzShopBrand = ({ iconClass = 'w-9 h-9', textClass = 'text-xl sm:text-2xl' }) => (
  <div className="flex items-center gap-2.5 select-none group cursor-pointer">
    <BrandLogoGENZ className={`${iconClass}`} />
    <div className={`flex items-baseline font-black italic tracking-tight ${textClass} group-hover:tracking-wider transition-all duration-300`}>
      <span className="text-pink-400 drop-shadow-[0_0_12px_rgba(236,72,153,0.7)] group-hover:text-pink-300 group-hover:drop-shadow-[0_0_18px_rgba(236,72,153,1)] transition-all duration-300">
        Meow
      </span>
      <span className="ml-1.5 text-[0.62em] font-extrabold uppercase tracking-widest text-cyan-400 px-1.5 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 shadow-[0_0_10px_rgba(6,182,212,0.4)]">
        STORE
      </span>
    </div>
  </div>
);

// Official GENZSHOP App Square Icon with Neon Cyan Ring & Cyber Glow (as seen in App Install modal & across site)
export const GenzAppIcon = ({
  className = 'w-12 h-12',
  imgClass = 'w-9 h-9',
  glow = true,
  interactive = true
}) => (
  <div className={`relative flex items-center justify-center shrink-0 group ${interactive ? 'cursor-pointer' : ''} ${className}`}>
    {glow && (
      <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-cyan-400 via-red-500 to-blue-500 blur-sm opacity-80 group-hover:opacity-100 animate-spin-slow pointer-events-none" />
    )}
    <div className="relative w-full h-full rounded-2xl bg-gradient-to-tr from-cyan-400 via-blue-500 to-indigo-600 p-0.5 shadow-lg shadow-cyan-500/30 transition-transform duration-300 group-hover:scale-105">
      <div className="w-full h-full bg-[#080d1a] rounded-[14px] flex items-center justify-center overflow-hidden">
        <img
          src="/assets/genz-logo.png"
          alt="Meow Store"
          className={`object-cover w-full h-full rounded-[14px] drop-shadow-[0_0_10px_rgba(236,72,153,0.7)] animate-gz-pulse group-hover:scale-110 transition-transform duration-300 ${imgClass}`}
        />
      </div>
    </div>
  </div>
);

// GENZSHOP Badge Icon (for compact avatars, headers, and quick-access indicators)
export const GenzBadgeIcon = ({ className = 'w-8 h-8', imgClass = 'w-6 h-6' }) => (
  <div className={`relative flex items-center justify-center shrink-0 group ${className}`}>
    <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-tr from-cyan-400 to-red-500 blur-[2px] opacity-75 group-hover:opacity-100 animate-pulse-slow" />
    <div className="relative w-full h-full rounded-xl bg-slate-950 p-0.5 border border-cyan-500/50 flex items-center justify-center overflow-hidden">
      <img
        src="/assets/genz-logo.png"
        alt="Meow Store"
        className={`object-cover w-full h-full rounded-lg drop-shadow-[0_0_6px_rgba(236,72,153,0.6)] ${imgClass}`}
      />
    </div>
  </div>
);

// Authentic ABA KHQR Pill Badge (Media 1)
export const AbaKhqrPillBadge = ({ className = 'h-6' }) => (
  <img
    src="/assets/aba-khqr-pill.png"
    alt="ABA KHQR"
    className={`object-contain inline-block rounded-md shadow-sm ${className}`}
  />
);

// Authentic ABA KHQR Square Icon (Media 2)
export const AbaKhqrSquareBadge = ({ className = 'w-9 h-9' }) => (
  <img
    src="/assets/aba-khqr-badge.png"
    alt="ABA KHQR"
    className={`object-contain inline-block rounded-xl shadow-sm ${className}`}
  />
);

// KHQR Badge - uses real ABA KHQR pill badge
export const KHQRBadge = ({ className = 'h-5' }) => (
  <img
    src="/assets/aba-khqr-pill.png"
    alt="ABA KHQR"
    className={`object-contain inline-block rounded ${className}`}
  />
);

// ABA Pay Badge - uses real ABA KHQR badge
export const ABAPayBadge = ({ className = 'h-6' }) => (
  <img
    src="/assets/aba-khqr-badge.png"
    alt="ABA KHQR"
    className={`object-contain inline-block rounded-md ${className}`}
  />
);


export const AbaPayIcon = ({ large = false }) => (
  <span className="relative inline-flex shrink-0 overflow-hidden rounded-[16%]">
    <img
      src="/assets/aba-pay-badge.png"
      alt=""
      width="80"
      height="50"
      className={large ? 'h-[30px] w-12' : 'h-5 w-8'}
    />
    <span aria-hidden="true" className="absolute inset-[5%] rounded-[13%] border border-white" />
  </span>
);

export const AbaKhqrLabel = ({ large = false }) => (
  <span className="inline-flex items-center gap-2 whitespace-nowrap align-middle">
    <AbaPayIcon large={large} />
    ABAKHQR
  </span>
);
