import { OrderDiamond } from '../components/GameIcons';
import { AbaKhqrLabel } from '../components/GameIcons';
import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { GameThumb } from '../components/GameThumb';
import { formatUSD, formatKHR, formatDate } from '../utils/formatters';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Copy,
  Check,
  ArrowRight,
  Home,
  Layers,
  Search
} from 'lucide-react';

export const PaymentResultPage = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('order_id');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }

    api.get(`/orders/detail/${orderId}`)
      .then((res) => {
        if (res.data?.data?.order) setOrder(res.data.data.order);
      })
      .catch((err) => console.error('Failed to fetch order', err))
      .finally(() => setLoading(false));
  }, [orderId]);

  useEffect(() => {
    if (!orderId || !['paid', 'delivering', 'processing'].includes(order?.order_status) || order.delivery_status === 'failed') return;
    const timer = setInterval(() => {
      api.get('/orders/detail/' + encodeURIComponent(orderId)).then(res => {
        if (res.data?.data?.order) setOrder(res.data.data.order);
      }).catch(() => {});
    }, 10000);
    return () => clearInterval(timer);
  }, [orderId, order?.order_status, order?.delivery_status]);

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(idx);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const isSuccess = !!order?.payment_transaction_id || order?.order_status === 'paid' || order?.order_status === 'completed';
  const awaitingDelivery = isSuccess && order?.delivery_status !== 'completed' && order?.order_status !== 'completed';
  const isFailed = order?.order_status === 'failed' || order?.order_status === 'cancelled';

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-dark-border text-center space-y-6">
        
        {/* Status Icon */}
        <div className="flex justify-center">
          {isSuccess ? (
            <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shadow-xl shadow-emerald-500/20">
              <CheckCircle2 className="w-10 h-10" />
            </div>
          ) : isFailed ? (
            <div className="w-16 h-16 rounded-3xl bg-rose-500/20 text-rose-400 flex items-center justify-center shadow-xl shadow-rose-500/20">
              <XCircle className="w-10 h-10" />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-3xl bg-amber-500/20 text-amber-400 flex items-center justify-center shadow-xl shadow-amber-500/20">
              <Clock className="w-10 h-10" />
            </div>
          )}
        </div>

        {/* Title */}
        <div>
          <h1 className="text-2xl font-black text-white">
            {awaitingDelivery ? 'Payment received — delivery unconfirmed' : isSuccess ? 'Payment Successful!' : isFailed ? 'Payment Failed or Cancelled' : 'Payment Processing'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {isSuccess
              ? (order.delivery_notes || 'Payment received. Waiting for delivery confirmation.')
              : 'Please check your transaction details below.'}
          </p>
        </div>

        {awaitingDelivery && (
          <p role="status" className="text-sm text-amber-300">Do not pay again. If delivery is delayed, contact support with the order ID below.</p>
        )}

        {/* Order Details Receipt Box */}
        {order ? (
          <div className="p-5 rounded-2xl bg-dark-bg border border-dark-border text-left space-y-3 text-xs">
            <div className="flex justify-between items-center pb-2 border-b border-dark-border/60">
              <span className="text-slate-400">Order ID:</span>
              <span className="font-mono font-bold text-cyan-400">{order.order_id}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-400">Status:</span>
              <StatusBadge status={order.order_status} />
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-400">Product:</span>
              <span className="font-bold text-white flex items-center gap-2 text-right">
                <GameThumb game={order} className="w-8 h-8" />
                {order.game_name} (<OrderDiamond order={order} />{order.package_name})
              </span>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-400">Target Account:</span>
              <span className="font-mono text-cyan-300 font-semibold">{order.player_id} {order.server_id ? `(${order.server_id})` : ''}</span>
            </div>

            {(order.username || order.player_nickname) && (
              <div className="flex justify-between">
                <span className="text-slate-400">Player Nickname:</span>
                <span className="font-bold text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {order.username || order.player_nickname}
                </span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-slate-400">Total Paid:</span>
              <div className="text-right">
                <span className="font-bold text-white">{order.currency === 'KHR' ? order.total + ' KHR' : formatUSD(order.total)}</span>
                {order.currency !== 'KHR' && <span className="text-[10px] text-slate-400 ml-1">({formatKHR(order.total)})</span>}
              </div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-400">Payment Gateway:</span>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-200 font-semibold">{order?.payment_method === 'cutluy' ? <AbaKhqrLabel /> : order?.payment_method}</span>
              </div>
            </div>

            <div className="flex justify-between">
              <span className="text-slate-400">Date:</span>
              <span className="text-slate-300">{formatDate(order.created_at)}</span>
            </div>

            {/* Delivered Digital Codes Section */}
            {typeof order.delivered_items?.[0] === 'string' && (
              <div className="pt-3 border-t border-dark-border/60 space-y-2">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Layers className="w-4 h-4" />
                  Your Delivered Redemption Voucher Code(s):
                </span>
                {order.delivered_items.map((code, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-dark-surface border border-dark-border">
                    <span className="font-mono font-bold text-cyan-300 select-all">{code}</span>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(code, idx)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-[10px] font-bold flex items-center gap-1"
                    >
                      {copiedCode === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedCode === idx ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {order.delivery_notes && (
              <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20 text-[11px] text-cyan-300">
                {order.delivery_notes}
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-slate-400">No active order details found.</p>
        )}

        {/* Navigation Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to={`/track?id=${order?.order_id || ''}`}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-dark-bg hover:bg-slate-800 border border-dark-border text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Search className="w-4 h-4 text-cyan-400" />
            <span>Track Order</span>
          </Link>
          <Link
            to="/"
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md"
          >
            <Home className="w-4 h-4" />
            <span>Return to Home</span>
          </Link>
        </div>

      </div>
    </div>
  );
};
