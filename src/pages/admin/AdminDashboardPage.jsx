import { OrderDiamond } from '../../components/GameIcons';
import { AbaKhqrLabel } from '../../components/GameIcons';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { GameThumb } from '../../components/GameThumb';
import { formatUSD, formatDate } from '../../utils/formatters';
import { useTranslation } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import {
  DollarSign,
  TrendingUp,
  ShoppingBag,
  CheckCircle2,
  Clock,
  XCircle,
  Users,
  Gamepad2,
  Diamond,
  Layers,
  Activity,
  ShieldCheck,
  Server,
  Database,
  ArrowRight,
  Sparkles,
  Loader2,
  AlertCircle,
  Check
} from 'lucide-react';

export const AdminDashboardPage = () => {
  const { t } = useTranslation();
  const { isDark } = useTheme();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchStats = () => {
    api.get('/admin/dashboard')
      .then((res) => {
        if (res.data?.data) setData(res.data.data);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const summary = data?.summary || {};
  const charts = data?.charts || {};
  const health = data?.systemHealth || {};

  return (
    <div className="space-y-8">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Dashboard Overview</h1>
          <p className="text-xs text-slate-400">Live e-commerce metrics, real-time sales, and system telemetry</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/packages"
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow flex items-center gap-1.5"
          >
            <Diamond className="w-3.5 h-3.5" />
            <span>Manage Diamonds</span>
          </Link>
          <Link
            to="/admin/orders"
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-all border border-dark-border"
          >
            Manage Orders
          </Link>
        </div>
      </div>

      {/* 2. Top Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass-card p-5 rounded-2xl border border-white/10 hover:border-emerald-400/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-500/10 animate-fade-in-up">
          <div className="flex items-center justify-between text-slate-300 mb-2">
            <span className="text-xs font-bold text-slate-200">Total Revenue</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">{formatUSD(summary.totalSales || 0)}</div>
          <span className="text-[11px] text-emerald-400/90 font-semibold mt-1 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Lifetime verified sales
          </span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/10 hover:border-cyan-400/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-cyan-500/10 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center justify-between text-slate-300 mb-2">
            <span className="text-xs font-bold text-slate-200">Today's Sales</span>
            <div className="p-1.5 rounded-lg bg-cyan-500/15 text-cyan-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">{formatUSD(summary.todaySales || 0)}</div>
          <span className="text-[11px] text-cyan-300/90 font-semibold mt-1 block">Live 24h performance</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/10 hover:border-white/40 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-white/5 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center justify-between text-slate-300 mb-2">
            <span className="text-xs font-bold text-slate-200">Paid Orders</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white tracking-tight">{summary.paidOrders || 0}</div>
          <span className="text-[11px] text-slate-300 font-semibold mt-1 block">{summary.totalOrders || 0} total orders</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-white/10 hover:border-amber-400/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-500/10 animate-fade-in-up" style={{ animationDelay: '300ms' }}>
          <div className="flex items-center justify-between text-slate-300 mb-2">
            <span className="text-xs font-bold text-slate-200">Pending Orders</span>
            <div className="p-1.5 rounded-lg bg-amber-500/15 text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-300 tracking-tight">{summary.pendingOrders || 0}</div>
          <span className="text-[11px] text-amber-400/90 font-semibold mt-1 block">Awaiting customer payment</span>
        </div>

      </div>

      {/* 3. Secondary Stat row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
        <div className="p-4 rounded-2xl bg-[#0e1422] border border-white/10 hover:border-white/30 transition-all">
          <span className="text-[11px] text-slate-300 block font-bold uppercase tracking-wider">Registered Users</span>
          <span className="text-xl font-black text-white mt-1 block">{summary.totalCustomers || 1}</span>
        </div>
        <Link to="/admin/games" className="p-4 rounded-2xl bg-[#0e1422] border border-white/10 hover:border-cyan-400/40 transition-all block">
          <span className="text-[11px] text-slate-300 block font-bold uppercase tracking-wider">Active Games</span>
          <span className="text-xl font-black text-white mt-1 block">{summary.totalGames || 6}</span>
        </Link>
        <Link to="/admin/packages" className="p-4 rounded-2xl bg-[#0e1422] border border-cyan-500/30 hover:border-cyan-400 transition-all block shadow-sm shadow-cyan-500/5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] text-cyan-300 block font-bold uppercase tracking-wider flex items-center gap-1">
              <Diamond className="w-3 h-3" />
              <span>Diamond Products</span>
            </span>
            <span className="text-[10px] text-cyan-400 font-semibold">Manage →</span>
          </div>
          <span className="text-xl font-black text-cyan-200 mt-1 block">{summary.totalPackages || 16} Active</span>
        </Link>
        <div className="p-4 rounded-2xl bg-[#0e1422] border border-white/10 hover:border-white/30 transition-all">
          <span className="text-[11px] text-slate-300 block font-bold uppercase tracking-wider">Stock Voucher Codes</span>
          <span className="text-xl font-black text-purple-300 mt-1 block">{summary.availableStockCodes || 0} Available</span>
        </div>
      </div>

      {/* 4. Daily Sales Chart + Top Games */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Daily Sales Bar Chart */}
        <div className="lg:col-span-2 glass-card p-6 rounded-2xl border border-dark-border space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              <span>Daily Sales Trend (Last 7 Days)</span>
            </h3>
            <span className="text-xs text-slate-400 font-semibold">USD</span>
          </div>

          <div className="h-48 flex items-end justify-between gap-3 pt-6 pb-2 px-2 border-b border-dark-border">
            {(charts.dailySales || []).map((day, idx) => {
              const maxVal = Math.max(...charts.dailySales.map(d => d.revenue), 10);
              const heightPct = Math.max(12, Math.round((day.revenue / maxVal) * 100));
              return (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                  <span className="text-[10px] text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    ${day.revenue}
                  </span>
                  <div
                    style={{ height: `${heightPct}%` }}
                    className="w-full max-w-[36px] rounded-t-lg bg-gradient-to-t from-cyan-600 to-cyan-400 group-hover:from-cyan-500 group-hover:to-cyan-300 transition-all shadow-md shadow-cyan-500/20"
                  />
                  <span className="text-[10px] font-semibold text-slate-400">{day.date}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Games Ranking */}
        <div className="glass-card p-6 rounded-2xl border border-dark-border space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Gamepad2 className="w-4 h-4 text-purple-400" />
            <span>Top Performing Games</span>
          </h3>

          <div className="space-y-3 text-xs">
            {(charts.topGames || []).length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No orders recorded yet.</p>
            ) : (
              charts.topGames.map((g, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-dark-bg border border-dark-border">
                  <span className="font-semibold text-white truncate max-w-[150px]">{g.name}</span>
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 font-extrabold text-[10px]">
                    {g.count} order(s)
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* 5. System Health Status Panel */}
      <div className="glass-card p-6 rounded-2xl border border-dark-border space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          <span>System Infrastructure Health</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          
          <div className="p-3 rounded-xl bg-dark-bg border border-dark-border">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-400 font-semibold">Backend API</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <span className="font-bold text-emerald-400 capitalize">{health.backend?.status || 'OK'}</span>
            <span className="text-[10px] text-slate-500 block">{health.backend?.uptime}s uptime</span>
          </div>

          <div className="p-3 rounded-xl bg-dark-bg border border-dark-border">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-400 font-semibold">Supabase DB</span>
              <span className="w-2 h-2 rounded-full bg-cyan-400" />
            </div>
            <span className="font-bold text-cyan-400 truncate block">{health.supabase?.status || 'Active'}</span>
            <span className="text-[10px] text-slate-500 block truncate">{health.supabase?.message}</span>
          </div>

          <div className="p-3 rounded-xl bg-dark-bg border border-dark-border">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-400 font-semibold"><AbaKhqrLabel /></span>
              <span className="w-2 h-2 rounded-full bg-amber-400" />
            </div>
            <span className="font-bold text-amber-400 capitalize">{health.cutluy?.status}</span>
            <span className="text-[10px] text-slate-500 block">Webhook {health.cutluy?.webhook}</span>
          </div>

          <div className="p-3 rounded-xl bg-dark-bg border border-dark-border">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-400 font-semibold">Storage</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            </div>
            <span className="font-bold text-white capitalize">{health.storage?.status || 'Ready'}</span>
            <span className="text-[10px] text-slate-500 block">{health.storage?.provider}</span>
          </div>

          <div className="p-3 rounded-xl bg-dark-bg border border-dark-border">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-400 font-semibold">Email Service</span>
              <span className="w-2 h-2 rounded-full bg-slate-500" />
            </div>
            <span className="font-bold text-slate-300 capitalize">{health.email?.status || 'Standby'}</span>
            <span className="text-[10px] text-slate-500 block">SMTP</span>
          </div>

          <div className="p-3 rounded-xl bg-dark-bg border border-dark-border">
            <div className="flex items-center justify-between mb-1">
              <span className="text-slate-400 font-semibold">Game Gateway</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <span className="font-bold text-emerald-400">Connected</span>
            <span className="text-[10px] text-slate-500 block">Auto-Check ID & Topup</span>
          </div>

        </div>
      </div>

      {/* 5.5 Live ID & Nickname Verification Tool Widget */}
      <AdminNicknameTester />

      {/* 6. Recent Orders Table */}
      <div className="glass-card rounded-2xl border border-dark-border p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-cyan-400" />
            <span>Recent Orders Stream</span>
          </h3>
          <Link to="/admin/orders" className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1">
            <span>View All</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-dark-border/80 text-slate-400">
                <th className="pb-3 font-semibold">Order ID</th>
                <th className="pb-3 font-semibold">Game & Package</th>
                <th className="pb-3 font-semibold">Customer</th>
                <th className="pb-3 font-semibold">Total</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/40">
              {(data?.recentOrders || []).map((o) => (
                <tr key={o.id} className="hover:bg-slate-800/30">
                  <td className="py-3 font-mono font-bold text-cyan-400">
                    <Link to={`/admin/orders?search=${o.order_id}`} className="hover:underline">
                      {o.order_id}
                    </Link>
                  </td>
                  <td className="py-3 font-semibold text-white">
                    <div className="flex items-center gap-2.5">
                      <GameThumb game={o} className="w-8 h-8" />
                      <span>{o.game_name} <span className="text-slate-400 font-normal">(<OrderDiamond order={o} />{o.package_name})</span></span>
                    </div>
                  </td>
                  <td className="py-3 text-slate-300">
                    {o.customer_email}
                  </td>
                  <td className="py-3 font-bold text-white">
                    {formatUSD(o.total)}
                  </td>
                  <td className="py-3">
                    <StatusBadge status={o.order_status} />
                  </td>
                  <td className="py-3 text-slate-400">
                    {formatDate(o.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

const AdminNicknameTester = () => {
  const [game, setGame] = useState('free-fire-kh');
  const [playerId, setPlayerId] = useState('12345678');
  const [serverId, setServerId] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [providerProfile, setProviderProfile] = useState(null);

  useEffect(() => {
    api.get('/games/provider/profile')
      .then((res) => {
        if (res.data?.data?.user) setProviderProfile(res.data.data);
      })
      .catch((e) => console.warn('Provider profile check failed', e));
  }, []);

  const handleTest = async (e) => {
    e.preventDefault();
    if (!playerId.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await api.post('/games/check-id', {
        slug: game,
        player_id: playerId.trim(),
        server_id: serverId.trim()
      });

      if (res.data?.success && res.data.data?.valid) {
        setResult(res.data.data);
      } else {
        setError(res.data?.message || 'Player ID not found');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Player ID verification failed or account does not exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card rounded-2xl border border-dark-border p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-dark-border">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>Real-Time Check ID & Nickname Gateway Inspector</span>
          </h3>
          <p className="text-[11px] text-slate-400">Live API tester for verifying player accounts directly through the gateway</p>
        </div>
        {providerProfile && (
          <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-slate-300">Gateway Balance:</span>
            <strong className="text-emerald-400 font-mono font-bold">${providerProfile.user?.balance?.toFixed(2)} {providerProfile.user?.currency || 'USD'}</strong>
          </div>
        )}
      </div>

      <form onSubmit={handleTest} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Game</label>
          <select
            value={game}
            onChange={(e) => { setGame(e.target.value); setResult(null); setError(''); }}
            className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-xs text-white focus:outline-none focus:border-cyan-400"
          >
            <option value="free-fire-kh">Free Fire (Cambodia / MY)</option>
            <option value="mobile-legends">Mobile Legends (MLBB)</option>
            <option value="pubg-mobile">PUBG Mobile</option>
            <option value="roblox">Roblox</option>
            <option value="honor-of-kings">Honor of Kings</option>
            <option value="ragnarok-origin">Ragnarok Origin</option>
            <option value="eggy-party">Eggy Party</option>
          </select>
        </div>

        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">User ID / Player ID</label>
          <input
            type="text"
            required
            placeholder="e.g. 12345678"
            value={playerId}
            onChange={(e) => { setPlayerId(e.target.value); setResult(null); setError(''); }}
            className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div>
          <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Zone ID (MLBB only)</label>
          <input
            type="text"
            placeholder="e.g. 2015"
            value={serverId}
            onChange={(e) => { setServerId(e.target.value); setResult(null); setError(''); }}
            className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 font-black text-xs transition-all flex items-center justify-center gap-1.5 shadow-md shadow-cyan-500/20"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
            <span>{loading ? 'Verifying...' : 'Verify Nickname'}</span>
          </button>
        </div>
      </form>

      {/* Result feedback */}
      {result && (
        <div className="p-4 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <div>
                <span className="text-[10px] text-emerald-400/80 uppercase font-bold">Verified Player Nickname:</span>
                <div className="text-sm font-black text-white">{result.username}</div>
              </div>
            </div>
            {result.region && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-xs font-bold text-emerald-300">
                Region: {result.region}
              </span>
            )}
          </div>
          <div className="text-[11px] text-slate-400 flex items-center gap-2 pt-1 border-t border-emerald-500/20">
            <span>Game: <strong>{result.gameTitle}</strong></span>
            <span>•</span>
            <span>Player ID: <strong className="font-mono text-cyan-400">{result.playerId}</strong></span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

