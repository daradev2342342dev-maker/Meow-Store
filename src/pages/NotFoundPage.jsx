import React from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, Home, ArrowLeft, Sparkles, Zap } from 'lucide-react';

export const NotFoundPage = () => {
  return (
    <div className="relative min-h-[80vh] flex items-center justify-center px-4 py-12 overflow-hidden">
      {/* Background Anime Artwork with Blur Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="/assets/genztopup-hero-anime.jpg"
          alt="GenZTopup Anime"
          className="w-full h-full object-cover opacity-25 filter blur-sm scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#180415] via-[#180415]/80 to-[#180415]/60" />
      </div>

      {/* Main 404 Card with Anime Poster */}
      <div className="relative z-10 max-w-xl w-full rounded-3xl bg-[#250720]/90 backdrop-blur-xl border border-pink-500/40 p-6 sm:p-8 shadow-[0_10px_50px_rgba(236,72,153,0.25)] text-center space-y-6">
        
        {/* Top Mini Anime Banner Banner */}
        <div className="w-full h-36 sm:h-44 rounded-2xl overflow-hidden relative border border-slate-700/80 shadow-lg">
          <img
            src="/assets/genztopup-hero-anime.jpg"
            alt="GenZTopup"
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end justify-between p-3">
            <span className="text-[10px] font-black text-cyan-300 uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> GenZTopup • Fast • Safe • Reliable
            </span>
            <span className="px-2 py-0.5 rounded bg-cyan-500 text-slate-950 font-black text-[9px] uppercase">
              Top Up Your World
            </span>
          </div>
        </div>

        {/* 404 Text */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-black uppercase">
            <Gamepad2 className="w-4 h-4" /> 404 PAGE NOT FOUND
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white">
            Lost in the Game Lobby?
          </h2>
          <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
            The page you are looking for has been moved or does not exist. Choose one of our popular games below to top up instantly.
          </p>
        </div>

        {/* Quick Game Top-Up Shortcuts */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <Link
            to="/game/mobile-legends"
            className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400 hover:bg-[#0f1b2f] transition-all text-center group"
          >
            <span className="text-[11px] font-bold text-white group-hover:text-cyan-400 block truncate">
              Mobile Legends
            </span>
            <span className="text-[9px] text-amber-400 font-semibold">ALLSTAR</span>
          </Link>

          <Link
            to="/game/free-fire-kh"
            className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400 hover:bg-[#0f1b2f] transition-all text-center group"
          >
            <span className="text-[11px] font-bold text-white group-hover:text-cyan-400 block truncate">
              Free Fire KH/SG
            </span>
            <span className="text-[9px] text-rose-400 font-semibold">Garena</span>
          </Link>

          <Link
            to="/game/pubg-mobile"
            className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-cyan-400 hover:bg-[#0f1b2f] transition-all text-center group"
          >
            <span className="text-[11px] font-bold text-white group-hover:text-cyan-400 block truncate">
              Pubg Mobile
            </span>
            <span className="text-[9px] text-yellow-400 font-semibold">UC Top Up</span>
          </Link>
        </div>

        {/* Back to Home Button */}
        <div className="pt-2 flex justify-center gap-3">
          <Link
            to="/"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-cyan-500/30 transition-all hover:scale-105"
          >
            <Home className="w-4 h-4" />
            <span>Return to Home & Games</span>
          </Link>
        </div>

      </div>
    </div>
  );
};
