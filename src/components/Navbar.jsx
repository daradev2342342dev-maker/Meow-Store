import { GoogleSignIn } from './GoogleSignIn';
import { useWallet } from '../context/WalletContext';
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import api from '../services/api';
import { useTranslation } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { usePwa } from '../context/PwaContext';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from './ThemeToggle';
import { LanguageSwitcher } from './LanguageSwitcher';
import { GenzShopBrand } from './GameIcons';
import { getGameAsset } from '../utils/gameAssets';
import { filterPublicGames } from '../utils/gameAssets';
import {
  Bell,
  ChevronDown,
  Menu,
  X,
  Gamepad2,
  Sparkles,
  Flame,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Zap,
  Gift,
  Download,
  Smartphone,
  Monitor,
  User,
  LogOut,
  LayoutDashboard,
  ShoppingBag,
  Gem,
  Wallet,
  Plus
} from 'lucide-react';

// Default initial games catalog with authentic local icons
const DEFAULT_DROPDOWN_GAMES = [
  {
    name: 'Mobile Legends (KH)',
    slug: 'mobile-legends',
    logo: '/assets/games/mobile-legends-pink.webp',
    tag: 'ALLSTAR',
    tagColor: 'text-amber-400 bg-amber-500/15 border-amber-500/30'
  },
  {
    name: 'Mobile Legends PH',
    slug: 'mobile-legends-ph',
    logo: '/assets/games/mobile-legends-ph.png',
    tag: '🇵🇭 PH',
    tagColor: 'text-amber-400 bg-amber-500/15 border-amber-500/30'
  },
  {
    name: 'Free Fire KH/SG',
    slug: 'free-fire-kh',
    logo: '/assets/games/free-fire-kh-sg.webp',
    tag: 'HOT',
    tagColor: 'text-rose-400 bg-rose-500/15 border-rose-500/30'
  },
  {
    name: 'Pubg Mobile',
    slug: 'pubg-mobile',
    logo: '/assets/games/pubg-mobile.png',
    tag: 'UC',
    tagColor: 'text-yellow-400 bg-yellow-500/15 border-yellow-500/30'
  },
  {
    name: 'Roblox',
    slug: 'roblox',
    logo: '/assets/games/roblox-send.webp',
    tag: 'Robux',
    tagColor: 'text-blue-400 bg-blue-500/15 border-blue-500/30'
  },
  {
    name: 'Honor of Kings', slug: 'honor-of-kings', logo: '/assets/games/honor-of-kings.webp',
    tag: 'HOK', tagColor: 'text-pink-400 bg-pink-500/15 border-pink-500/30'
  },
  {
    name: 'Telegram', slug: 'telegram', logo: '/assets/games/telegram.webp',
    tag: 'Stars & Premium', tagColor: 'text-pink-400 bg-pink-500/15 border-pink-500/30'
  },
  {
    name: 'ROS LEGACY', slug: 'ros-legacy', logo: '/assets/games/ros-legacy.webp',
    tag: 'Diamonds', tagColor: 'text-pink-400 bg-pink-500/15 border-pink-500/30'
  },
  {
    name: 'Magic Chest GoGo',
    slug: 'magic-chest-gogo',
    logo: '/assets/games/magic-chest-gogo-s8.webp',
    tag: 'S4',
    tagColor: 'text-purple-400 bg-purple-500/15 border-purple-500/30'
  }
];

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, lang, isKm } = useTranslation();
  const { isDark } = useTheme();
  const { openInstallModal, promptInstall, isInstalled, isWindows, isMac } = usePwa();
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const openWallet = useWallet();
  const accountLabel = isKm ? 'គណនី' : 'Account';

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [gamesDropdownOpen, setGamesDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [gamesList, setGamesList] = useState(DEFAULT_DROPDOWN_GAMES);

  const gamesRef = useRef(null);
  const notifRef = useRef(null);
  const userRef = useRef(null);

  // Load live games from API
  useEffect(() => {
    api.get('/games')
      .then((res) => {
        const fetched = filterPublicGames(res.data?.data?.games);
        if (Array.isArray(fetched) && fetched.length > 0) {
          const mapped = fetched.map((g) => {
            let tag = g.event_tag;
            let tagColor = 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30';
            
            if (g.slug.includes('mobile-legends')) {
              tag = g.slug.includes('ph') ? '🇵🇭 PH' : 'ALLSTAR';
              tagColor = 'text-amber-400 bg-amber-500/15 border-amber-500/30';
            } else if (g.slug.includes('free-fire')) {
              tag = 'HOT';
              tagColor = 'text-rose-400 bg-rose-500/15 border-rose-500/30';
            } else if (g.slug.includes('pubg')) {
              tag = 'UC';
              tagColor = 'text-yellow-400 bg-yellow-500/15 border-yellow-500/30';
            } else if (g.slug.includes('roblox')) {
              tag = 'Robux';
              tagColor = 'text-blue-400 bg-blue-500/15 border-blue-500/30';
            }

            return {
              name: g.name,
              slug: g.slug,
              logo: getGameAsset(g).logo,
              tag: tag || g.country_flag || '',
              tagColor
            };
          });
          setGamesList(mapped);
        }
      })
      .catch(() => {
        // Fallback to default list
      });
  }, []);

  // Close popovers on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (gamesRef.current && !gamesRef.current.contains(e.target)) {
        setGamesDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const notifications = [
    {
      id: 1,
      icon: '⚡',
      title: t('notifications.item1Title'),
      desc: t('notifications.item1Desc'),
      time: t('notifications.item1Time'),
      badge: 'PROMO',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
    },
    {
      id: 2,
      icon: '🎁',
      title: t('notifications.item2Title'),
      desc: t('notifications.item2Desc'),
      time: t('notifications.item2Time'),
      badge: 'EVENT',
      badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40'
    },
    {
      id: 3,
      icon: '✅',
      title: t('notifications.item3Title'),
      desc: t('notifications.item3Desc'),
      time: t('notifications.item3Time'),
      badge: 'SYSTEM',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
    }
  ];

  return (
    <header className={`sticky top-0 z-50 backdrop-blur-md transition-colors duration-200 ${
      isDark ? 'bg-[#180415]/95 border-b border-pink-900/40 text-white shadow-[0_4px_25px_rgba(236,72,153,0.12)]' : 'bg-white/95 border-b border-pink-100 text-slate-900 shadow-sm'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        {/* Brand Logo: GENZSHOP */}
        <Link to="/" className="shrink-0 transition-transform duration-200 hover:scale-105 active:scale-95">
          <GenzShopBrand iconClass="w-9 h-9" textClass="text-xl sm:text-2xl" />
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
          <Link
            to="/"
            className={`transition-all duration-200 hover:text-cyan-400 hover:-translate-y-0.5 ${
              location.pathname === '/'
                ? 'text-cyan-400 font-semibold'
                : isDark ? 'text-slate-300' : 'text-slate-700'
            }`}
          >
            {t('nav.home')}
          </Link>

          {/* Games dropdown with Real Game Icons */}
          <div className="relative" ref={gamesRef}>
            <button
              type="button"
              onClick={() => setGamesDropdownOpen(!gamesDropdownOpen)}
              className={`flex items-center gap-1.5 hover:text-cyan-400 transition-all font-semibold cursor-pointer py-1 ${
                isDark ? 'text-slate-300' : 'text-slate-700'
              }`}
            >
              <span>{t('nav.games')}</span>
              <ChevronDown className={`w-3.5 h-3.5 opacity-70 transition-transform duration-300 ${gamesDropdownOpen ? 'rotate-180 text-cyan-400 scale-110' : ''}`} />
            </button>

            {gamesDropdownOpen && (
              <div className={`absolute top-full left-0 mt-2.5 w-76 rounded-2xl backdrop-blur-xl border shadow-[0_15px_40px_rgba(0,0,0,0.4)] py-2.5 z-50 animate-fade-in-up divide-y ring-1 ring-cyan-500/10 ${
                isDark
                  ? 'bg-[#0c1220]/95 border-slate-700/80 divide-slate-800/60 text-white'
                  : 'bg-white border-slate-200 divide-slate-100 text-slate-900 shadow-xl'
              }`}>
                <div className="px-3.5 pb-2 flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  <span className="flex items-center gap-1.5 text-cyan-400">
                    <Gamepad2 className="w-3.5 h-3.5" />
                    <span>{t('home.popularGames')}</span>
                  </span>
                  <Link
                    to="/games"
                    onClick={() => setGamesDropdownOpen(false)}
                    className="text-[10px] text-slate-400 hover:text-cyan-400 flex items-center gap-0.5 transition-colors"
                  >
                    <span>{t('home.viewAll')}</span>
                    <ArrowRight className="w-2.5 h-2.5" />
                  </Link>
                </div>

                <div className="py-1.5 space-y-1 max-h-80 overflow-y-auto pr-1">
                  {gamesList.map((game) => (
                    <Link
                      key={game.slug}
                      to={`/game/${game.slug}`}
                      onClick={() => setGamesDropdownOpen(false)}
                      className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all group mx-1.5 hover:translate-x-1 duration-200 ${
                        isDark
                          ? 'text-slate-200 hover:bg-slate-800/80 hover:text-cyan-300'
                          : 'text-slate-700 hover:bg-slate-100 hover:text-cyan-600'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-7 h-7 rounded-lg overflow-hidden border p-0.5 shrink-0 group-hover:border-cyan-400/80 transition-colors shadow-sm ${
                          isDark ? 'bg-slate-900 border-slate-700/60' : 'bg-slate-100 border-slate-200'
                        }`}>
                          <img
                            src={game.logo}
                            alt={game.name}
                            className="w-full h-full object-cover rounded-[5px] group-hover:scale-110 transition-transform duration-300"
                            onError={(e) => {
                              e.currentTarget.src = `/assets/games/${game.slug}.png`;
                            }}
                          />
                        </div>
                        <span className="font-bold truncate group-hover:text-cyan-400">
                          {game.name}
                        </span>
                      </div>

                      {game.tag && (
                        <span className={`text-[10px] font-black px-1.5 py-0.5 rounded-md border shrink-0 ${game.tagColor || 'text-cyan-400 bg-cyan-500/15 border-cyan-500/30'}`}>
                          {game.tag}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            to="/faq"
            className={`transition-all hover:text-cyan-400 hover:-translate-y-0.5 ${
              isDark ? 'text-slate-300' : 'text-slate-700'
            }`}
          >
            FAQ
          </Link>
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3">
          
          {/* User Account / Admin Login Button */}
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <div className="relative" ref={userRef}>
                <button
                  type="button"
                  aria-expanded={userDropdownOpen}
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                    userDropdownOpen
                      ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-lg shadow-cyan-500/20'
                      : isDark
                        ? 'bg-slate-800/90 border-slate-700 text-slate-100 hover:border-cyan-400 shadow-sm'
                        : 'bg-white border-slate-200 text-slate-900 hover:border-cyan-500 shadow-sm'
                  }`}
                >
                  <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 flex items-center justify-center text-[10px] text-slate-950 font-black shadow">
                    <User className="h-3/5 w-3/5" aria-hidden="true" />
                  </div>
                  <span className="font-bold">{accountLabel}</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {userDropdownOpen && (
                  <div className={`absolute right-0 mt-2.5 w-64 rounded-2xl backdrop-blur-xl border shadow-2xl py-2 z-50 animate-fade-in-up ${
                    isDark
                      ? 'bg-[#0c1220]/95 border-slate-700/80 text-white'
                      : 'bg-white border-slate-200 text-slate-900 shadow-2xl'
                  }`}>
                    <div className={`px-4 py-2.5 border-b ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                      <div className="text-xs font-black truncate">{accountLabel}</div>
                      <div className="text-[10px] text-slate-400 font-semibold mt-0.5">
                        {isAdmin ? 'Administrator' : 'Customer Account'}
                      </div>
                    </div>

                    <div className="p-1 space-y-0.5 text-xs font-semibold">
                      <button type="button" onClick={() => { setUserDropdownOpen(false); openWallet(); }}
                        className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-pink-400 hover:bg-pink-500/10">
                        <img src="/assets/wallet-pink.webp" alt="" className="h-5 w-5" />
                        Add Wallet Balance
                      </button>
                      {isAdmin && (
                        <Link
                          to="/admin"
                          aria-label="Admin Panel"
                          onClick={() => setUserDropdownOpen(false)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl text-cyan-400 transition-colors ${
                            isDark ? 'hover:bg-cyan-500/10' : 'hover:bg-cyan-50'
                          }`}
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span className="text-base leading-none">{t('nav.adminPanel')}</span>
                        </Link>
                      )}

                      <Link
                        to="/user/dashboard"
                        onClick={() => setUserDropdownOpen(false)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-colors ${
                          isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-800'
                        }`}
                      >
                        <Gem className="w-4 h-4 text-cyan-400" />
                        <span>ᴄʜᴇᴄᴋ ᴅɪᴀᴍᴏɴᴅs & ᴅᴀsʜʙᴏᴀʀᴅ</span>
                      </Link>

                      <Link
                        to="/user/orders"
                        onClick={() => setUserDropdownOpen(false)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-colors ${
                          isDark ? 'hover:bg-slate-800 text-slate-200' : 'hover:bg-slate-100 text-slate-800'
                        }`}
                      >
                        <ShoppingBag className="w-4 h-4 text-amber-400" />
                        <span>ᴍʏ ᴛᴏᴘ-ᴜᴘ ᴏʀᴅᴇʀs</span>
                      </Link>
                    </div>

                    <div className={`p-1 border-t ${isDark ? 'border-slate-800' : 'border-slate-100'}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setUserDropdownOpen(false);
                          logout();
                          navigate('/');
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : location.pathname !== '/customer-login' && (
            <GoogleSignIn compact destination={location.pathname} />
          )}

          {/* Mobile hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`lg:hidden p-2 rounded-xl border cursor-pointer ${
              isDark
                ? 'bg-dark-card border-dark-border text-slate-300 hover:text-white'
                : 'bg-slate-100 border-slate-200 text-slate-700 hover:text-slate-900'
            }`}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className={`lg:hidden backdrop-blur-xl border-b px-4 py-3.5 space-y-3.5 animate-fade-in ${
          isDark ? 'bg-[#0c1220]/95 border-slate-800 text-white' : 'bg-white border-slate-200 text-slate-900 shadow-xl'
        }`}>
          
          {/* Quick language control in mobile */}
          <div className="flex items-center justify-between py-1 border-y border-slate-800/40">
            <span className="text-xs font-bold text-slate-400">Language:</span>
            <div className="flex items-center gap-2">
              <LanguageSwitcher size="sm" />
            </div>
          </div>

          {/* User Account / Admin Login for Mobile */}
          {isAuthenticated ? (
            <div className={`p-3 rounded-2xl border space-y-2.5 ${
              isDark ? 'bg-slate-900/90 border-slate-700' : 'bg-slate-50 border-slate-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-400 to-blue-500 flex items-center justify-center text-xs text-slate-950 font-black shrink-0 relative">
                    <User className="h-3/5 w-3/5" aria-hidden="true" />
                    <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-slate-900" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-black truncate">{accountLabel}</div>
                    <div className="text-[10px] text-slate-400 font-semibold">
                      {isAdmin ? 'Administrator' : 'Customer Account'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <Link
                    to="/user/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-2.5 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-[11px] font-bold shrink-0 hover:bg-slate-700"
                  >
                    Dashboard
                  </Link>
                </div>
              </div>
              {isAdmin && (
                <Link to="/admin" aria-label="Admin Panel" onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 rounded-xl px-3 py-2 text-base font-bold text-cyan-400">
                  <ShieldCheck className="w-4 h-4" />
                  {t('nav.adminPanel')}
                </Link>
              )}
            </div>
          ) : null}

          {/* Mobile Quick Games with Real Icons */}
          <div className="space-y-1.5 pt-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block px-1">
              Popular Games
            </span>
            <div className="grid grid-cols-2 gap-2">
              {gamesList.slice(0, 8).map((g) => (
                <Link
                  key={g.slug}
                  to={`/game/${g.slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-xs transition-all active:scale-95 ${
                    isDark ? 'bg-slate-900/90 border-slate-800 text-slate-200 hover:border-cyan-400' : 'bg-slate-50 border-slate-200 text-slate-800 hover:border-cyan-500'
                  }`}
                >
                  <img src={g.logo} alt={g.name} className="w-6 h-6 rounded-lg object-cover" />
                  <span className="truncate font-semibold text-[11px]">{g.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className={`border-t pt-2 space-y-1 ${isDark ? 'border-slate-800' : 'border-slate-200'}`}>
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`block text-xs font-semibold py-1.5 ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-900'}`}
            >
              {t('nav.home')}
            </Link>
            <Link
              to="/games"
              onClick={() => setMobileMenuOpen(false)}
              className={`block text-xs font-semibold py-1.5 ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-900'}`}
            >
              {t('nav.games')}
            </Link>
            <Link
              to="/faq"
              onClick={() => setMobileMenuOpen(false)}
              className={`block text-xs font-semibold py-1.5 ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-900'}`}
            >
              {t('nav.faq')}
            </Link>
            <Link
              to="/privacy"
              onClick={() => setMobileMenuOpen(false)}
              className={`block text-xs font-semibold py-1.5 ${isDark ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-900'}`}
            >
              Privacy Policy
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
