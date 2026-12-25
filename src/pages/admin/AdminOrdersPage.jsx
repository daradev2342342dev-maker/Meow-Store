import { OrderDiamond } from '../../components/GameIcons';
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { GameThumb } from '../../components/GameThumb';
import { formatUSD, formatDate } from '../../utils/formatters';
import {
  ShoppingBag,
  Search,
  RefreshCw,
  Eye,
  CheckCircle2,
  XCircle,
  AlertCircle,
  X,
  RotateCcw
} from 'lucide-react';

export const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modal detail & update
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);
  const [msg, setMsg] = useState('');

  const fetchOrders = () => {
    setLoading(true);
    let url = '/orders/admin/all';
    const params = [];
    if (statusFilter !== 'all') params.push(`status=${statusFilter}`);
    if (search.trim()) params.push(`search=${encodeURIComponent(search.trim())}`);
    if (params.length > 0) url += `?${params.join('&')}`;

    api.get(url)
      .then((res) => {
        if (res.data?.data?.orders) setOrders(res.data.data.orders);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchOrders();
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      await api.put(`/orders/admin/${selectedOrder.order_id}/status`, {
        order_status: newStatus,
        admin_notes: adminNotes
      });
      setMsg('Order updated successfully');
      setSelectedOrder(prev => ({ ...prev, order_status: newStatus, admin_notes: adminNotes }));
      fetchOrders();
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setUpdating(false);
    }
  };

  const handleRetryDelivery = async (orderId) => {
    if (updating || !window.confirm('Check TopupFox order history first. Retry only if no delivery was submitted. Continue?')) return;
    setUpdating(true);
    try {
      await api.post('/orders/admin/' + orderId + '/retry-delivery');
      setSelectedOrder(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Delivery retry failed');
    } finally {
      setUpdating(false);
      fetchOrders();
    }
  };

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-cyan-400" />
            <span>Orders Management</span>
          </h1>
          <p className="text-xs text-slate-400">Search, review payment status, and trigger deliveries</p>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-2">
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="text"
              placeholder="Search order ID, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-dark-bg border border-dark-border text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs font-bold text-white hover:bg-slate-700"
            >
              Search
            </button>
          </form>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-dark-bg border border-dark-border text-xs text-slate-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="awaiting_payment">Awaiting Payment</option>
            <option value="paid">Paid</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="glass-card rounded-2xl border border-dark-border p-6 overflow-x-auto">
        {loading ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400">No orders found.</div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-dark-border/80 text-slate-400">
                <th className="pb-3 font-semibold">Order ID</th>
                <th className="pb-3 font-semibold">Game & Package</th>
                <th className="pb-3 font-semibold">Player Account</th>
                <th className="pb-3 font-semibold">Customer Email</th>
                <th className="pb-3 font-semibold">Total</th>
                <th className="pb-3 font-semibold">Method</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Date</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/40">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-800/30">
                  <td className="py-3 font-mono font-bold text-cyan-400">{o.order_id}</td>
                  <td className="py-3 font-semibold text-white">
                    <div className="flex items-center gap-2.5">
                      <GameThumb game={o} className="w-9 h-9" />
                      <span>{o.game_name} <span className="text-slate-400 font-normal">(<OrderDiamond order={o} />{o.package_name})</span></span>
                    </div>
                  </td>
                  <td className="py-3 font-mono text-cyan-300">
                    <div>{o.player_id} {o.server_id ? `(${o.server_id})` : ''}</div>
                    {(o.username || o.player_nickname) && (
                      <span className="text-[10px] text-emerald-400 font-sans font-bold flex items-center gap-1 mt-0.5">
                        <CheckCircle2 className="w-3 h-3 inline" />
                        {o.username || o.player_nickname}
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-slate-300">{o.customer_email}</td>
                  <td className="py-3 font-bold text-white">{formatUSD(o.total)}</td>
                  <td className="py-3 uppercase text-[10px] text-slate-400">{o.payment_method}</td>
                  <td className="py-3"><StatusBadge status={o.order_status} /></td>
                  <td className="py-3 text-slate-400">{formatDate(o.created_at)}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOrder(o);
                        setNewStatus(o.order_status);
                        setAdminNotes(o.admin_notes || '');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-[11px] font-bold inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Manage</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Order Detail & Edit Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-xl w-full p-6 rounded-3xl border border-dark-border space-y-4 max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-dark-border">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Order Management</span>
                <h3 className="text-base font-mono font-bold text-cyan-400">{selectedOrder.order_id}</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1 rounded-lg bg-dark-bg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {msg && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>{msg}</span>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 text-xs bg-dark-bg p-4 rounded-xl border border-dark-border">
              <div>
                <span className="text-slate-500 block">Game / Package:</span>
                <span className="font-bold text-white flex items-center gap-2 mt-1">
                  <GameThumb game={selectedOrder} className="w-8 h-8" />
                  {selectedOrder.game_name} - <OrderDiamond order={selectedOrder} />{selectedOrder.package_name}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Player ID / Server:</span>
                <span className="font-mono font-bold text-cyan-400">{selectedOrder.player_id} ({selectedOrder.server_id || 'N/A'})</span>
              </div>
              <div>
                <span className="text-slate-500 block">Customer Email:</span>
                <span className="text-slate-300">{selectedOrder.customer_email}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Amount:</span>
                <span className="font-bold text-emerald-400">{formatUSD(selectedOrder.total)}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Payment Method:</span>
                <span className="uppercase text-slate-300">{selectedOrder.payment_method}</span>
              </div>
              <div>
                <span className="text-slate-500 block">Delivery Status:</span>
                <span className="uppercase font-bold text-cyan-400">{selectedOrder.delivery_status}</span>
              </div>
            </div>

            {/* Delivered Codes if applicable */}
            {typeof selectedOrder.delivered_items?.[0] === 'string' && (
              <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/30 text-xs space-y-1">
                <span className="font-bold text-cyan-300 block">Delivered Voucher Codes:</span>
                {selectedOrder.delivered_items.map((c, i) => (
                  <p key={i} className="font-mono text-cyan-400">{c}</p>
                ))}
              </div>
            )}

            {/* Change Status & Admin Notes */}
            <div className="space-y-3 pt-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Update Order Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="pending">pending</option>
                  <option value="awaiting_payment">awaiting_payment</option>
                  <option value="paid">paid</option>
                  <option value="processing">processing</option>
                  <option value="completed">completed</option>
                  <option value="cancelled">cancelled</option>
                  <option value="refunded">refunded</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Admin Notes (Logged)</label>
                <textarea
                  rows={2}
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  placeholder="Reason for manual update, customer inquiry, or refund info..."
                  className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  disabled={updating}
                  onClick={handleUpdateStatus}
                  className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                >
                  {updating ? 'Saving...' : 'Save Order Status'}
                </button>
                <button
                  type="button"
                  disabled={updating || !selectedOrder.payment_transaction_id ||
                    !['paid', 'processing'].includes(selectedOrder.order_status) ||
                    selectedOrder.delivered_items?.[0]?.type === 'topupfox'}
                  onClick={() => handleRetryDelivery(selectedOrder.order_id)}
                  className="px-4 py-2.5 rounded-xl bg-purple-600 disabled:opacity-40 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Retry Auto Delivery</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
