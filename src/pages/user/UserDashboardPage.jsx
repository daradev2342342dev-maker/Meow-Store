import { OrderDiamond } from '../../components/GameIcons';
import { useKhqrAvailability } from '../../services/useKhqrAvailability';
import { useWallet } from '../../context/WalletContext';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { GameThumb } from '../../components/GameThumb';
import { formatUSD, formatDate } from '../../utils/formatters';
import {
  ShoppingBag,
  CheckCircle2,
  Clock,
  ArrowRight,
  Zap,
  Gem,
  Search,
  Check,
  AlertCircle,
  RefreshCw,
  Gamepad2,
  UserCheck
} from 'lucide-react';

export const UserDashboardPage = () => {
  const { available, notice } = useKhqrAvailability();
  const { user } = useAuth();
  const openWallet = useWallet();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // Live Diamond & Player Check State
  const [checkGame, setCheckGame] = useState('mobile-legends');
  const [checkPlayerId, setCheckPlayerId] = useState('12345678');
  const [checkServerId, setCheckServerId] = useState('2001');
  const [checking, setChecking] = useState(false);
  const [checkResult, setCheckResult] = useState(null);
  const [checkError, setCheckError] = useState('');

  useEffect(() => {
    api.get('/orders/my-orders')
      .then((res) => {
        if (res.data?.data?.orders) setOrders(res.data.data.orders);
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleCheckDiamondPlayer = async (e) => {
    e.preventDefault();
    if (!checkPlayerId) return;

    setChecking(true);
    setCheckResult(null);
    setCheckError('');

    try {
      const res = await api.post('/games/check-id', {
        game_code: checkGame,
        gameCode: checkGame,
        user_id: checkPlayerId,
        userId: checkPlayerId,
        zone_id: checkServerId,
        zoneId: checkServerId
      });

      if (res.data?.valid || res.data?.success) {
        setCheckResult({
          username: res.data.username || res.data.data?.username || 'Verified Player',
          game: checkGame === 'mobile-legends' ? 'Mobile Legends: Bang Bang' : checkGame === 'free-fire' ? 'Free Fire' : 'PUBG Mobile',
          playerId: checkPlayerId,
          zoneId: checkServerId,
          region: 'Cambodia / Global'
        });
      } else {
        setCheckError(res.data?.message || 'Player ID not found. Please verify and try again.');
      }
    } catch (err) {
      setCheckError(err.response?.data?.message || 'Verification service temporarily offline. Please try again.');
    } finally {
      setChecking(false);
    }
  };

  const completedOrders = orders.filter(o => o.order_status === 'completed' || o.order_status === 'paid');
  const totalSpent = completedOrders.reduce((acc, o) => acc + Number(o.total || 0), 0);
  const pendingOrders = orders.filter(o => o.order_status === 'pending' || o.order_status === 'awaiting_payment');

  return (
    <div className="space-y-6">
      
      <div className="glass-card flex items-center justify-between rounded-2xl p-4">
        <div className="flex items-center gap-2 mr-2">
          <img src="/assets/wallet-pink.webp" alt="" className="h-9 w-9 shrink-0 object-contain" />
          <div><p className="text-xs text-slate-400">Wallet balance</p>
          <strong className="text-xl text-white">{formatUSD(user?.wallet_balance || 0)}</strong></div>
        </div>
        <button className="rounded-xl bg-cyan-400 px-4 py-3 text-xs font-bold text-slate-950"
          disabled={!available} onClick={openWallet}>{available ? 'Add Wallet Balance' : notice}</button>
      </div>

      {/* Welcome Card */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-sky-950/60 via-indigo-950/40 to-slate-900 border border-sky-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-cyan-500/30 shrink-0">
            {(user?.full_name || user?.username || 'G').charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-black text-white">
                Welcome, {user?.full_name || user?.username || 'Gamer'}!
              </h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                Verified Account
              </span>
            </div>
            <p className="text-xs text-slate-400">{user?.email || 'Signed in via Google'}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            to="/games"
            className="px-5 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-cyan-500/25 transition-all"
          >
            <Gem className="w-4 h-4 fill-slate-950" />
            <span>Top Up Diamonds</span>
          </Link>
        </div>
      </div>

      {/* 3 Overview stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-5 rounded-2xl border border-dark-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Total Diamonds Reloaded</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">{formatUSD(totalSpent)}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">{completedOrders.length} completed diamond top-ups</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-dark-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">Active Orders</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400">{pendingOrders.length}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">Awaiting payment or reload</span>
        </div>

        <div className="glass-card p-5 rounded-2xl border border-dark-border">
          <div className="flex items-center justify-between text-slate-400 mb-2">
            <span className="text-xs font-semibold">All Time Transactions</span>
            <ShoppingBag className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-400">{orders.length}</div>
          <span className="text-[10px] text-slate-500 mt-1 block">Lifetime orders count</span>
        </div>
      </div>

      {/* Live In-Game Diamond & Player ID Check Tool */}
      <div className="glass-card p-6 rounded-3xl border border-pink-500/30 bg-gradient-to-br from-[#2b0824] to-[#180415] space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-dark-border/80 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/20 text-cyan-400">
              <Gem className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Live In-Game Diamond & Player Check</h3>
              <p className="text-[11px] text-slate-400">Verify your in-game nickname and diamond reload eligibility instantly</p>
            </div>
          </div>
          <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 border border-emerald-400/30 text-emerald-400">
            🟢 Real-time Gateway
          </span>
        </div>

        <form onSubmit={handleCheckDiamondPlayer} className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="text-slate-300 font-semibold block mb-1">Select Game</label>
            <select
              value={checkGame}
              onChange={(e) => setCheckGame(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400 cursor-pointer font-medium"
            >
              <option value="mobile-legends">Mobile Legends (MLBB)</option>
              <option value="free-fire">Free Fire (FF)</option>
              <option value="pubg-mobile">PUBG Mobile (UC)</option>
              <option value="roblox">Roblox (Robux)</option>
            </select>
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Player User ID</label>
            <input
              type="text"
              required
              value={checkPlayerId}
              onChange={(e) => setCheckPlayerId(e.target.value)}
              placeholder="e.g. 12345678"
              className="w-full px-3 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400 font-medium"
            />
          </div>

          <div>
            <label className="text-slate-300 font-semibold block mb-1">Zone / Server ID</label>
            <input
              type="text"
              value={checkServerId}
              onChange={(e) => setCheckServerId(e.target.value)}
              placeholder="e.g. 2001 (Optional)"
              className="w-full px-3 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400 font-medium"
            />
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={checking}
              className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md shadow-cyan-500/20 cursor-pointer disabled:opacity-50"
            >
              {checking ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              <span>{checking ? 'Checking...' : 'Check Diamond ID'}</span>
            </button>
          </div>
        </form>

        {/* Verification Result */}
        {checkResult && (
          <div className="p-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-in-up">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-black text-emerald-300 flex items-center gap-1.5">
                  <span>Verified In-Game Nickname:</span>
                  <span className="text-white font-mono bg-emerald-900/60 px-2 py-0.5 rounded-lg border border-emerald-500/30">
                    {checkResult.username}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  {checkResult.game} • Player ID: <span className="font-mono text-slate-200">{checkResult.playerId}</span> {checkResult.zoneId ? `(Zone: ${checkResult.zoneId})` : ''}
                </div>
              </div>
            </div>

            <Link
              to={`/game/${checkGame}`}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-xs uppercase tracking-wide flex items-center gap-1.5 shadow-md self-start sm:self-auto"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Instant Reload Now</span>
            </Link>
          </div>
        )}

        {checkError && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{checkError}</span>
          </div>
        )}
      </div>

      {/* Recent Orders Section */}
      <div className="glass-card rounded-3xl border border-dark-border p-6 space-y-4 shadow-lg">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-cyan-400" />
            <span>Recent Diamond Top-Up Orders</span>
          </h3>
          <Link to="/user/orders" className="text-xs font-bold text-cyan-400 hover:underline flex items-center gap-1">
            <span>View All</span> <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="py-8 text-center text-xs text-slate-400">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-10 space-y-3">
            <p className="text-xs text-slate-400">You haven't placed any top-up orders yet.</p>
            <Link
              to="/games"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20"
            >
              <Zap className="w-4 h-4" />
              <span>Browse Game Diamonds</span>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-dark-border/80 text-slate-400">
                  <th className="pb-3 font-semibold">Order ID</th>
                  <th className="pb-3 font-semibold">Game & Package</th>
                  <th className="pb-3 font-semibold">Account ID</th>
                  <th className="pb-3 font-semibold">Total</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-dark-border/40">
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="hover:bg-slate-800/30">
                    <td className="py-3 font-mono text-cyan-400 font-bold">
                      <Link to={available && o.payment_method !== 'wallet' ? `/payment/${o.order_id}` : `/payment/result?order_id=${o.order_id}`} className="hover:underline">
                        #{o.order_id}
                      </Link>
                    </td>
                    <td className="py-3 font-semibold text-white">
                      <div className="flex items-center gap-2.5">
                        <GameThumb game={o} className="w-8 h-8" />
                        <span>{o.game_name} - <OrderDiamond order={o} />{o.package_name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-slate-300 font-mono">
                      {o.player_id} {o.server_id ? `(${o.server_id})` : ''}
                    </td>
                    <td className="py-3 font-bold text-white">
                      {formatUSD(o.total)}
                    </td>
                    <td className="py-3">
                      <StatusBadge status={o.order_status} size="sm" />
                    </td>
                    <td className="py-3 text-slate-400">
                      {formatDate(o.created_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
