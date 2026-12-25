import { loadGames } from '../services/catalog';
import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { GameCard } from '../components/GameCard';
import { GameGridSkeleton } from '../components/Loading';
import { filterPublicGames } from '../utils/gameAssets';
import { KHQRBadge, ABAPayBadge, DiamondCrystal } from '../components/GameIcons';
import {
  Zap,
  Shield,
  Clock,
  ChevronLeft,
  ChevronRight,
  Send,
  Facebook,
  Search,
  X,
  Phone,
  Gamepad2,
  Smartphone,
  Star,
  Sparkles,
  Crown
} from 'lucide-react';

export const HomePage = () => {
  const [searchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';

  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(urlQuery);
  const [activeCategory, setActiveCategory] = useState('ALL');

  useEffect(() => {
    setSearchQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    loadGames()
      .then(games => setGames(filterPublicGames(games)))
      .catch(err => console.error('Failed to load games', err))
      .finally(() => setLoading(false));
  }, []);

  // Filter games based on search and selected GenZ category
  const filteredGames = games.filter((g) => {
    const matchesSearch = !searchQuery || 
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      g.slug.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    if (activeCategory === 'ALL') return true;
    if (activeCategory === 'GAME TOPUP') {
      return ['MOBA', 'Battle Royale', 'Adventure / Sandbox', 'Action RPG', 'Tactical Shooter', 'Strategy'].includes(g.category);
    }
    if (activeCategory === 'MOBILE RECHARGE') {
      return (g.platform || '').toLowerCase().includes('mobile');
    }
    if (activeCategory === 'E-WALLET') {
      return ['Gift Cards', 'Social'].includes(g.category);
    }
    return true;
  });

  return (
    <div className="space-y-10 pb-16">
      
      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden pt-3 sm:pt-5">
        <div className="max-w-[1400px] mx-auto px-2 sm:px-4 lg:px-6">
          <div className="relative flex items-center justify-center py-2">
            <div className="w-full max-w-4xl aspect-video rounded-2xl sm:rounded-3xl overflow-hidden relative border border-pink-500/40 shadow-[0_10px_50px_rgba(236,72,153,0.35)] bg-[#2b0824]">
              <Link
                to="/game/mobile-legends"
                className="w-full h-full relative overflow-hidden block group cursor-pointer"
                title="Meow Store - Game Top-Up & Items"
              >
                <img
                  src="/assets/banner-meowstore.jpg"
                  alt="Meow Store Official Banner"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 4. ALL GAMES Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-baseline justify-between mb-4">
          <div>
            <div className="flex items-center gap-2">
              <img src="/assets/all-games-icon.jpg" alt="All Games" className="w-6 h-6 rounded-md object-cover shadow-sm" />
              <h2 className="text-lg sm:text-xl font-black text-white tracking-wide">
                ALL GAMES
              </h2>
              {activeCategory !== 'ALL' && (
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-black uppercase">
                  {activeCategory}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {filteredGames.length} games available
            </p>
          </div>
          <span className="text-xs text-slate-400 font-semibold">
            {filteredGames.length} games
          </span>
        </div>

        {/* Responsive Grid: 3 columns on phone (per user request), 4 on sm, 5 on md, 6 on desktop */}
        {loading ? (
          <GameGridSkeleton count={18} />
        ) : filteredGames.length === 0 ? (
          <div className="text-center py-16 bg-[#24061e] rounded-2xl border border-pink-900/40">
            <p className="text-sm text-slate-400">No games match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3.5 lg:gap-4.5">
            {filteredGames.map((game) => (
              <GameCard key={game.id} game={game} />
            ))}
          </div>
        )}
      </section>

      {/* 5. WHY CHOOSE MEOW STORE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <img src="/assets/why-cyberfox-icon.jpg" alt="Meow Store" className="w-7 h-7 rounded-md object-cover shadow-sm" />
            <span>WHY CHOOSE MEOW STORE</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Experience the best gaming top-up platform with premium features and benefits
          </p>
        </div>

        {/* 4 Cards with faint watermark numbers 1, 2, 3, 4 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
          
          {/* Feature 01 */}
          <div className="relative rounded-2xl bg-[#24061e] border-2 border-pink-400 p-6 flex flex-col justify-between overflow-hidden group shadow-[0_0_25px_rgba(236,72,153,0.35)] hover:shadow-[0_0_35px_rgba(236,72,153,0.5)] transition-all duration-300 hover:-translate-y-1">
            <span className="absolute -top-3 right-4 text-7xl font-black text-pink-950/70 select-none pointer-events-none transition-transform group-hover:scale-110 group-hover:text-pink-900/80">
              1
            </span>
            <div>
              <div className="w-12 h-12 rounded-xl bg-pink-500/15 border border-pink-500/30 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-pink-500/25 group-hover:border-pink-400 group-hover:shadow-[0_0_20px_rgba(236,72,153,0.45)] transition-all duration-300">
                <Zap className="w-7 h-7 fill-current text-pink-400 animate-zap-glow" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-pink-400 block mb-1">
                FEATURE 01
              </span>
              <h3 className="text-base font-bold text-white mb-2 group-hover:text-pink-300 transition-colors">
                Fast Top-Up
              </h3>
              <p className="text-xs text-pink-200/70 leading-relaxed">
                Instant delivery for all games with zero waiting time. Get your credits in seconds.
              </p>
            </div>
          </div>

          {/* Feature 02 */}
          <div className="relative rounded-2xl bg-[#24061e] border border-pink-900/40 hover:border-pink-400 p-6 flex flex-col justify-between overflow-hidden group hover:shadow-[0_0_25px_rgba(236,72,153,0.3)] transition-all duration-300 hover:-translate-y-1">
            <span className="absolute -top-3 right-4 text-7xl font-black text-pink-950/70 select-none pointer-events-none transition-transform group-hover:scale-110 group-hover:text-pink-900/80">
              2
            </span>
            <div>
              <div className="w-12 h-12 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-rose-500/25 group-hover:border-rose-400 group-hover:shadow-[0_0_20px_rgba(244,63,94,0.45)] transition-all duration-300">
                <Shield className="w-7 h-7 fill-current text-rose-400 animate-shield-glow" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-pink-400 block mb-1">
                FEATURE 02
              </span>
              <h3 className="text-base font-bold text-white mb-2 group-hover:text-pink-300 transition-colors">
                Safe Payment
              </h3>
              <p className="text-xs text-pink-200/70 leading-relaxed">
                Secure transactions guaranteed with advanced encryption and fraud protection.
              </p>
            </div>
          </div>

          {/* Feature 03 */}
          <div className="relative rounded-2xl bg-[#24061e] border border-pink-900/40 hover:border-pink-400 p-6 flex flex-col justify-between overflow-hidden group hover:shadow-[0_0_25px_rgba(236,72,153,0.3)] transition-all duration-300 hover:-translate-y-1">
            <span className="absolute -top-3 right-4 text-7xl font-black text-pink-950/70 select-none pointer-events-none transition-transform group-hover:scale-110 group-hover:text-pink-900/80">
              3
            </span>
            <div>
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-amber-500/25 group-hover:border-amber-400 group-hover:shadow-[0_0_20px_rgba(245,158,11,0.45)] transition-all duration-300">
                <img src="/assets/wallet-pink.webp" alt="" className="h-9 w-9 shrink-0 object-contain animate-wallet-glow" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-pink-400 block mb-1">
                FEATURE 03
              </span>
              <h3 className="text-base font-bold text-white mb-2 group-hover:text-pink-300 transition-colors">
                Best Price Guarantee
              </h3>
              <p className="text-xs text-pink-200/70 leading-relaxed">
                Affordable game recharge deals with competitive prices and exclusive discounts.
              </p>
            </div>
          </div>

          {/* Feature 04 */}
          <div className="relative rounded-2xl bg-[#24061e] border border-pink-900/40 hover:border-pink-400 p-6 flex flex-col justify-between overflow-hidden group hover:shadow-[0_0_25px_rgba(236,72,153,0.3)] transition-all duration-300 hover:-translate-y-1">
            <span className="absolute -top-3 right-4 text-7xl font-black text-pink-950/70 select-none pointer-events-none transition-transform group-hover:scale-110 group-hover:text-pink-900/80">
              4
            </span>
            <div>
              <div className="w-12 h-12 rounded-xl bg-pink-500/15 border border-pink-500/30 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:bg-pink-500/25 group-hover:border-pink-400 group-hover:shadow-[0_0_20px_rgba(236,72,153,0.45)] transition-all duration-300">
                <Clock className="w-7 h-7 text-pink-400 animate-clock-glow" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-wider text-pink-400 block mb-1">
                FEATURE 04
              </span>
              <h3 className="text-base font-bold text-white mb-2 group-hover:text-pink-300 transition-colors">
                24/7 Support
              </h3>
              <p className="text-xs text-pink-200/70 leading-relaxed">
                Always here to help players with dedicated customer service around the clock.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Need help? Container */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-[#24061e] border border-pink-900/40 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-white">
              Need help?
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Our support is available 24/7 for you. Reach out via our official platforms.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="https://t.me/justmeandmyself_6"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#06b6d4] hover:bg-[#0891b2] text-white font-bold text-xs sm:text-sm transition-all shadow-lg shadow-cyan-500/20"
            >
              <Send className="w-4 h-4 fill-current text-white" />
              <span>Telegram</span>
            </a>

            <a
              href="https://facebook.com/genzshop"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1877f2] hover:bg-[#166fe5] text-white font-bold text-xs sm:text-sm transition-all shadow-lg shadow-blue-500/20"
            >
              <Facebook className="w-4 h-4 fill-current text-white" />
              <span>Facebook</span>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
};
