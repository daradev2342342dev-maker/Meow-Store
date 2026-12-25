import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { usePwa } from '../context/PwaContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { InstallAppModal } from '../components/InstallAppModal';
import {
  LayoutDashboard,
  ShoppingBag,
  Gamepad2,
  Gem,
  Package,
  Layers,
  CreditCard,
  FileText,
  Settings,
  Database,
  Users,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Home,
  Image as ImageIcon,
  Download
} from 'lucide-react';

export const AdminLayout = () => {
  const { user, isAdmin, logout, loading } = useAuth();
  const navigate = useNavigate();
  const { t, isKm } = useTranslation();
  const { isDark } = useTheme();
  const { openInstallModal, isWindows, isMac } = usePwa();
  const [collapsed, setCollapsed] = useState(false);

  const location = useLocation();
  if (loading) return null;
  if (location.pathname === '/admin/topupfox' && !isAdmin) {
    return <Navigate replace to={'/admin/login?topupfox=1&' + location.search.slice(1)} />;
  }

  if (!isAdmin) {
    return (
      <div className={`min-h-screen flex items-center justify-center p-4 text-center ${
        isDark ? 'bg-[#180415] text-slate-100' : 'bg-pink-50 text-slate-900'
      }`}>
        <div className={`max-w-md p-8 rounded-2xl border transition-all ${
          isDark ? 'glass-card border-rose-500/30' : 'bg-white border-rose-300 shadow-xl shadow-rose-100'
        }`}>
          <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">login</h2>
          <p className={`text-xs mb-6 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            You must be signed in with an authorized login account to view this section.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/" className={`px-4 py-2 rounded-xl text-xs font-semibold ${
              isDark ? 'bg-slate-800 text-white' : 'bg-slate-200 text-slate-800'
            }`}>
              Back to Store
            </Link>
            <Link to={'/admin/login?next=' + encodeURIComponent(location.pathname)} className="px-4 py-2 rounded-xl bg-cyan-500 text-xs font-bold text-slate-950 shadow-md">
              login account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const menuItems = [
    { name: t('admin.dashboard'), icon: LayoutDashboard, path: '/admin' },
    { name: t('admin.orders'), icon: ShoppingBag, path: '/admin/orders' },
    { name: t('admin.games'), icon: Gamepad2, path: '/admin/games' },
    { name: t('admin.packages'), icon: Gem, path: '/admin/packages' },
    ...(user.role === 'staff' ? [] : [{ name: 'TopupFox', icon: Layers, path: '/admin/topupfox' }]),
    { name: t('admin.stock'), icon: Layers, path: '/admin/stock' },
    { name: t('admin.media'), icon: ImageIcon, path: '/admin/media' },
    { name: t('admin.payments'), icon: CreditCard, path: '/admin/payments' },
    { name: t('admin.users'), icon: Users, path: '/admin/users' },
    { name: t('admin.audit'), icon: FileText, path: '/admin/audit' },
    { name: '🛡️ Security Center', icon: ShieldAlert, path: '/admin/security' },
    { name: t('admin.settings'), icon: Settings, path: '/admin/settings' },
    { name: t('admin.backup'), icon: Database, path: '/admin/backup' }
  ];

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors duration-200 ${
      isDark ? 'bg-[#180415] text-slate-100' : 'bg-pink-50 text-slate-900'
    }`}>
      
      {/* Sidebar */}
      <aside
        className={`${
          collapsed ? 'w-full md:w-20' : 'w-full md:w-64'
        } ${
          isDark ? 'bg-[#20061c] border-r border-pink-900/50' : 'bg-white border-r border-pink-200 shadow-sm'
        } flex flex-col transition-all duration-200 shrink-0 md:sticky md:top-0 md:h-screen z-40`}
      >
        {/* Brand header */}
        <div className={`h-16 px-4 flex items-center justify-between border-b ${
          isDark ? 'border-slate-800/80' : 'border-slate-200'
        }`}>
          {!collapsed && (
            <Link to="/admin" className="flex items-center gap-2.5 group">
              <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
                <div className="absolute -inset-0.5 rounded-full bg-gradient-to-tr from-red-500/30 to-cyan-500/20 blur-xs opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all" />
                <img
                  src="/assets/genz-logo.png"
                  alt="Meow store"
                  className="relative z-10 w-full h-full object-contain drop-shadow-[0_0_8px_rgba(239,68,68,0.5)] group-hover:scale-110 group-hover:rotate-6 transition-all duration-300"
                />
              </div>
              <div className="flex items-baseline gap-1 font-black italic tracking-tight text-sm group-hover:tracking-normal transition-all">
                <span className="text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]">Meow</span>
                <span className={isDark ? 'text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]' : 'text-slate-900'}>store</span>
              </div>
            </Link>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`p-1.5 rounded-lg border transition-colors cursor-pointer ${
              isDark
                ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                : 'bg-slate-100 border-slate-200 text-slate-600 hover:text-slate-900'
            }`}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex overflow-x-auto gap-1.5 whitespace-nowrap px-3 py-2 md:block md:flex-1 md:overflow-y-auto md:py-4 md:space-y-1.5 custom-scrollbar">
          {menuItems.map((item) => (
            <NavLink
              aria-label={item.name}
              key={item.path}
              to={item.path}
              end={item.path === '/admin'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                  isActive
                      ? isDark
                        ? 'bg-gradient-to-r from-cyan-500/20 to-cyan-500/5 text-white border border-cyan-400/40 shadow-sm shadow-cyan-500/10'
                        : 'bg-cyan-50 text-cyan-800 border border-cyan-300 shadow-sm'
                      : isDark
                        ? 'text-slate-300 hover:text-white hover:bg-slate-800/60 hover:translate-x-1'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 hover:translate-x-1'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="tracking-wide">{item.name}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom user profile & back to store */}
        <div className={`flex justify-between p-3 border-t md:block md:space-y-1.5 ${
          isDark ? 'border-slate-800/80 bg-[#090d16]' : 'border-slate-200 bg-slate-50'
        }`}>
          <Link
            to="/"
            className={`flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold transition-all hover:translate-x-1 ${
              isDark ? 'text-slate-200 hover:text-white hover:bg-slate-800/60' : 'text-slate-700 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
          >
            <Home className="w-4 h-4 text-cyan-500 shrink-0" />
            {!collapsed && <span>{t('admin.visitStore')}</span>}
          </Link>

          <button
            onClick={() => {
              logout();
              navigate('/admin/login');
            }}
            className="md:w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-rose-500 hover:bg-rose-500/10 hover:text-rose-600 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>{t('admin.logout')}</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className={`h-16 px-4 sm:px-6 border-b flex items-center justify-between sticky top-0 z-30 backdrop-blur-md transition-colors ${
          isDark
            ? 'bg-[#180415]/95 border-pink-900/40 text-white'
            : 'bg-white/95 border-pink-200 text-slate-900 shadow-sm'
        }`}>
          {/* Left Portal Status */}
          <div className="flex items-center gap-3">
            <span className="text-xs uppercase font-black tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              <span>{t('admin.portal')}</span>
            </span>
          </div>

          {/* Right: Night/Light Theme Switcher, Khmer/English Switcher, Live Badge, Admin User */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            
            {/* Theme Toggle: Night & Light */}
            <ThemeToggle showLabel={false} size="sm" />

            {/* Khmer & English Language Switcher */}
            <LanguageSwitcher size="sm" />

            {/* Live Indicator Badge */}
            <div className="hidden sm:flex px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-400 text-xs font-bold items-center gap-1.5 shadow-sm shadow-emerald-500/10">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>{t('admin.systemLive')}</span>
            </div>

            {/* Admin User Info */}
            <div className={`flex items-center gap-2 pl-2 border-l ${
              isDark ? 'border-slate-800 text-white' : 'border-slate-200 text-slate-900'
            }`}>
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center font-black text-xs text-slate-950 shadow-sm">
                {(user?.full_name || user?.username || 'A').charAt(0).toUpperCase()}
              </div>
              <span className="hidden md:inline text-xs font-extrabold truncate max-w-[120px]">
                {user?.full_name || user?.username || 'Admin'}
              </span>
            </div>
          </div>
        </header>

        <main className={`p-4 sm:p-6 lg:p-8 flex-1 animate-fade-in-up ${
          isDark ? 'bg-[#180415]' : 'bg-pink-50/50'
        }`}>
          <Outlet />
        </main>
      </div>


      {/* Cross-Platform App Install Modal */}
      <InstallAppModal />
    </div>
  );
};
