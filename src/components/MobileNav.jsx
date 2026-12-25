import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Gamepad2, Search, ShoppingBag, User } from 'lucide-react';
import { useTranslation } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export const MobileNav = () => {
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 glass-panel bg-[#180415]/95 border-t border-pink-900/50 px-3 py-2">
      <div className="grid grid-cols-5 gap-1 text-center">
        
        <NavLink
          to="/"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 rounded-lg transition-colors ${
              isActive ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-white'
            }`
          }
        >
          <Home className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">{t('nav.home')}</span>
        </NavLink>

        <NavLink
          to="/games"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 rounded-lg transition-colors ${
              isActive ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-white'
            }`
          }
        >
          <Gamepad2 className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">{t('nav.games')}</span>
        </NavLink>

        <NavLink
          to="/track"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 rounded-lg transition-colors ${
              isActive ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-white'
            }`
          }
        >
          <Search className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">{t('nav.trackOrder')}</span>
        </NavLink>

        <NavLink
          to={isAuthenticated ? '/user/orders' : '/login'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 rounded-lg transition-colors ${
              isActive ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-white'
            }`
          }
        >
          <ShoppingBag className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">Orders</span>
        </NavLink>

        <NavLink
          to={isAuthenticated ? '/user/dashboard' : '/login'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center py-1 rounded-lg transition-colors ${
              isActive ? 'text-cyan-400 font-bold' : 'text-slate-400 hover:text-white'
            }`
          }
        >
          <User className="w-5 h-5 mb-0.5" />
          <span className="text-[10px]">{isAuthenticated ? 'Account' : t('nav.login')}</span>
        </NavLink>

      </div>
    </div>
  );
};
