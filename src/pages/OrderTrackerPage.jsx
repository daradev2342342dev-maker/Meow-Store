import { OrderDiamond } from '../components/GameIcons';
import { useKhqrAvailability } from '../services/useKhqrAvailability';
import { AbaKhqrLabel } from '../components/GameIcons';
import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api';
import { StatusBadge } from '../components/StatusBadge';
import { formatUSD, formatDate } from '../utils/formatters';
import { useTranslation } from '../context/LanguageContext';
import { Search, PackageCheck, AlertCircle, Clock, CheckCircle2, Copy, Check, RefreshCw, Zap, ExternalLink, ArrowRight } from 'lucide-react';

export const OrderTrackerPage = () => {
  const { available, notice } = useKhqrAvailability();
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [orderId, setOrderId] = useState(searchParams.get('id') || '');
  const [email, setEmail] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [checkPaymentMsg, setCheckPaymentMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedCode, setCopiedCode] = useState(null);

  const fetchTracking = async (id, em) => {
    if (!id.trim()) return;
    setLoading(true);
    setErrorMsg('');
    setOrder(null);
    setCheckPaymentMsg(null);
    try {
      const url = `/orders/track/${encodeURIComponent(id.trim())}${em ? `?email=${encodeURIComponent(em.trim())}` : ''}`;
      const res = await api.get(url);
      if (res.data?.data?.order) {
        setOrder(res.data.data.order);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || t('tracker.notFound'));
    } finally {
      setLoading(false);
    }
  };

  const handleCheckPaymentStatus = async (ordId) => {
    if (!ordId || checkingPayment) return;
    setCheckingPayment(true);
    setCheckPaymentMsg({
      type: 'info',
      message: 'Checking transaction with ABAKHQR...'
    });

    try {
      const verifyRes = await api.post('/payments/verify', {
        transactionId: ordId,
        provider: order?.payment_method || 'cutluy'
      });

      // Refetch order details
      const url = `/orders/track/${encodeURIComponent(ordId.trim())}${email ? `?email=${encodeURIComponent(email.trim())}` : ''}`;
      const res = await api.get(url);
      if (res.data?.data?.order) {
        setOrder(res.data.data.order);
      }

      if (verifyRes.data?.data?.isPaid || res.data?.data?.order?.order_status === 'paid' || res.data?.data?.order?.order_status === 'completed') {
        setCheckPaymentMsg({
          type: 'success',
          message: 'Payment verified! Your diamond reload is confirmed.'
        });
      } else {
        setCheckPaymentMsg({
          type: 'warning',
          message: 'Payment not detected yet. If you just transferred, please allow a few seconds and try again.'
        });
      }
    } catch (err) {
      setCheckPaymentMsg({
        type: 'warning',
        message: 'Could not reach bank gateway. Please ensure your transfer was completed.'
      });
    } finally {
      setCheckingPayment(false);
    }
  };

  useEffect(() => {
    const idFromQuery = searchParams.get('id');
    if (idFromQuery) {
      setOrderId(idFromQuery);
      fetchTracking(idFromQuery, '');
    }
  }, [searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTracking(orderId, email);
  };

  const copyCode = (code, idx) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(idx);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      
      {/* Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold">
          <Search className="w-3.5 h-3.5" />
          <span>Real-Time Topup Tracker</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-white">
          {t('tracker.title')}
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
          {t('tracker.subtitle')}
        </p>
      </div>

      {/* Tracker Form Card */}
      <div className="glass-card p-6 rounded-2xl border border-dark-border">
        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                Order ID <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                placeholder={t('tracker.placeholder')}
                value={orderId}
                onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                className="w-full px-4 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white font-mono text-xs focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">
                {t('tracker.emailOptional')}
              </label>
              <input
                type="email"
                placeholder="customer@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white text-xs focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || !orderId.trim()}
            className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md disabled:opacity-50"
          >
            {loading ? 'Searching Order...' : t('tracker.checkButton')}
          </button>
        </form>
      </div>

      {/* Error message */}
      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Result Card */}
      {order && (
        <div className="glass-card p-6 sm:p-8 rounded-3xl border border-dark-border space-y-6 animate-in fade-in">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-dark-border/80">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400">Order ID</span>
              <h3 className="text-lg font-mono font-extrabold text-cyan-400">{order.order_id}</h3>
            </div>
            <StatusBadge status={order.order_status} />
          </div>

          {/* Tracking Pipeline Visual */}
          <div className="grid grid-cols-3 gap-2 text-center pt-2">
            <div className="p-3 rounded-xl bg-dark-bg border border-dark-border">
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-1 text-xs font-bold">1</span>
              <span className="text-[11px] font-semibold text-white block">Order Created</span>
              <span className="text-[10px] text-slate-500">{formatDate(order.created_at)}</span>
            </div>

            <div className={`p-3 rounded-xl border ${
              order.order_status !== 'pending' && order.order_status !== 'awaiting_payment'
                ? 'bg-dark-bg border-emerald-500/40 text-emerald-400'
                : 'bg-dark-bg/40 border-dark-border text-slate-500'
            }`}>
              <span className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto mb-1 text-xs font-bold">2</span>
              <span className="text-[11px] font-semibold block text-slate-200">Payment</span>
              <span className="text-[10px] text-slate-500">{order.payment_method === 'cutluy' ? <AbaKhqrLabel /> : order.payment_method?.toUpperCase()}</span>
            </div>

            <div className={`p-3 rounded-xl border ${
              order.delivery_status === 'completed'
                ? 'bg-dark-bg border-emerald-500/40 text-emerald-400'
                : 'bg-dark-bg/40 border-dark-border text-slate-500'
            }`}>
              <span className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center mx-auto mb-1 text-xs font-bold">3</span>
              <span className="text-[11px] font-semibold block text-slate-200">Delivery</span>
              <span className="text-[10px] text-slate-500">{order.delivery_status?.toUpperCase()}</span>
            </div>
          </div>

          {/* Order Details List */}
          <div className="space-y-2.5 text-xs bg-dark-bg p-4 rounded-2xl border border-dark-border">
            <div className="flex justify-between">
              <span className="text-slate-400">Game & Item:</span>
              <span className="font-bold text-white">{order.game_name} - <OrderDiamond order={order} />{order.package_name}</span>
            </div>
            {(order.username || order.player_nickname) && (
              <div className="flex justify-between">
                <span className="text-slate-400">In-Game Nickname:</span>
                <span className="font-bold text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {order.username || order.player_nickname}
                </span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-400">Target Player ID:</span>
              <span className="font-mono text-cyan-300 font-bold">{order.player_id} {order.server_id ? `(${order.server_id})` : ''}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Total Price:</span>
              <span className="font-bold text-white">{formatUSD(order.total)}</span>
            </div>
          </div>

          {/* Pending Payment & Verification Action Card */}
          {(order.order_status === 'pending' || order.order_status === 'awaiting_payment') && (
            <div className="p-5 rounded-2xl bg-amber-950/30 border border-amber-500/40 space-y-3.5">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-black text-amber-300 uppercase tracking-wider">
                    Payment Verification Pending
                  </h4>
                  <p className="text-[11px] text-slate-300">
                    If you have completed your KHQR or Bakong transfer, click <strong>Check Payment Status</strong> below to instantly verify your reload with the banking gateway.
                  </p>
                </div>
              </div>

              {checkPaymentMsg && (
                <div className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
                  checkPaymentMsg.type === 'success'
                    ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                    : 'bg-amber-900/40 border-amber-500/40 text-amber-300'
                }`}>
                  {checkPaymentMsg.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  )}
                  <span>{checkPaymentMsg.message}</span>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={checkingPayment}
                  onClick={() => handleCheckPaymentStatus(order.order_id)}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer disabled:opacity-50"
                >
                  {checkingPayment ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Checking with Bank...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Check Payment Status (ពិនិត្យការទូទាត់)</span>
                    </>
                  )}
                </button>

                {available && order.payment_method !== 'wallet' ? <Link
                  to={`/payment/${order.order_id}`}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 font-bold text-xs flex items-center justify-center gap-2"
                >
                  <span>Open KHQR Payment Page</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link> : <span className="text-xs text-amber-300">{order.payment_method === 'wallet' ? 'Wallet order' : notice}</span>}
              </div>
            </div>
          )}

          {/* Delivered codes if any */}
          {typeof order.delivered_items?.[0] === 'string' && (
            <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/30 space-y-2">
              <span className="text-xs font-bold text-cyan-300 block">Delivered Voucher Codes:</span>
              {order.delivered_items.map((code, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded-xl bg-dark-bg border border-dark-border text-xs">
                  <span className="font-mono font-bold text-cyan-400 select-all">{code}</span>
                  <button
                    type="button"
                    onClick={() => copyCode(code, idx)}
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
            <p className="text-xs text-slate-400 italic">
              Delivery note: {order.delivery_notes}
            </p>
          )}

        </div>
      )}

    </div>
  );
};
