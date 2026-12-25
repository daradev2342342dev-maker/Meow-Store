import React from 'react';
import { NavLink, Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, ShoppingBag, Shield, Bell } from 'lucide-react';

export const UserLayout = () => {
  const location = useLocation();
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/customer-login" state={{ from: location }} replace />;
  }

  const navLinks = [
    { name: 'Dashboard', icon: User, path: '/user/dashboard' },
    { name: 'My Orders', icon: ShoppingBag, path: '/user/orders' },
    { name: 'Notifications', icon: Bell, path: '/user/notifications' },
    { name: 'Profile & Security', icon: Shield, path: '/user/security' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* User Header Card */}
      <div className="glass-card rounded-2xl p-6 mb-8 border border-dark-border/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-cyan-500/20">
            {user?.username?.slice(0, 2).toUpperCase() || 'U'}
          </div>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              {user?.full_name || user?.username}
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                {user?.role}
              </span>
            </h1>
            <p className="text-xs text-slate-400">{user?.email}</p>
          </div>
        </div>
      </div>

      {/* Grid: Nav sidebar + content */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="md:col-span-1 space-y-1">
          <div className="glass-panel p-2 rounded-2xl border border-dark-border">
            {navLinks.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                  }`
                }
              >
                <item.icon className="w-4 h-4" />
                <span>{item.name}</span>
              </NavLink>
            ))}
          </div>
        </div>

        <div className="md:col-span-3">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
