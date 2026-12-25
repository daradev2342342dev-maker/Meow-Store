import { OrderDiamond } from '../../components/GameIcons';
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { GameThumb } from '../../components/GameThumb';
import { formatUSD, formatDate } from '../../utils/formatters';
import { ShoppingBag, Search, ExternalLink } from 'lucide-react';

export const UserOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    api.get('/orders/my-orders')
      .then((res) => {
        if (res.data?.data?.orders) setOrders(res.data.data.orders);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredOrders = orders.filter((o) => {
    const matchFilter = filter === 'all' || o.order_status === filter;
    const matchSearch =
      !search ||
      o.order_id.toLowerCase().includes(search.toLowerCase()) ||
      o.game_name?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div className="glass-card rounded-2xl border border-dark-border p-6 space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-cyan-400" />
            <span>My Top-Up Order History</span>
          </h2>
          <p className="text-xs text-slate-400">View and track all your past and current top-up reloads</p>
        </div>

        {/* Filter and Search */}
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Search order or game..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-dark-bg border border-dark-border text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-dark-bg border border-dark-border text-xs text-slate-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">All Statuses</option>
            <option value="completed">Completed</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="awaiting_payment">Awaiting Payment</option>
            <option value="failed">Failed</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading order records...</div>
      ) : filteredOrders.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-400 bg-dark-bg rounded-xl border border-dark-border">
          No orders found matching your criteria.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-dark-border/80 text-slate-400">
                <th className="pb-3 font-semibold">Order ID</th>
                <th className="pb-3 font-semibold">Game & Package</th>
                <th className="pb-3 font-semibold">Player ID</th>
                <th className="pb-3 font-semibold">Total</th>
                <th className="pb-3 font-semibold">Payment</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Date</th>
                <th className="pb-3 font-semibold text-right">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/40">
              {filteredOrders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-800/30">
                  <td className="py-3 font-mono font-bold text-cyan-400">
                    {o.order_id}
                  </td>
                  <td className="py-3 font-semibold text-white">
                    <div className="flex items-center gap-2.5">
                      <GameThumb game={o} className="w-9 h-9" />
                      <span>
                        {o.game_name}{' '}
                        <span className="text-slate-400 font-normal">(<OrderDiamond order={o} />{o.package_name})</span>
                      </span>
                    </div>
                  </td>
                  <td className="py-3 font-mono text-slate-300">
                    {o.player_id} {o.server_id ? `(${o.server_id})` : ''}
                  </td>
                  <td className="py-3 font-bold text-white">
                    {formatUSD(o.total)}
                  </td>
                  <td className="py-3 uppercase text-[10px] text-slate-400">
                    {o.payment_method?.replace('_', ' ')}
                  </td>
                  <td className="py-3">
                    <StatusBadge status={o.order_status} />
                  </td>
                  <td className="py-3 text-slate-400">
                    {formatDate(o.created_at)}
                  </td>
                  <td className="py-3 text-right">
                    <Link
                      to={`/payment/result?order_id=${o.order_id}`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-400 hover:underline"
                    >
                      <span>View</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
};
