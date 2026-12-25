import { OrderDiamond } from '../components/GameIcons';
import { KhqrLoading } from '../components/KhqrLoading';
import { useKhqrAvailability } from '../services/useKhqrAvailability';
import { AbaKhqrLabel } from '../components/GameIcons';
import { DownloadKhqr } from '../components/DownloadKhqr';
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation, useNavigationType } from 'react-router-dom';
import { useCutLuy } from '../services/useCutLuy';
import api from '../services/api';
import { GameThumb } from '../components/GameThumb';
import { useTranslation } from '../context/LanguageContext';
import {
  X,
  Clock,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check
} from 'lucide-react';

// 1. Official Wordmark Component
export function Wordmark() {
  return (
    <div className="flex items-center justify-center select-none">
      <span className="text-white font-black text-lg tracking-widest font-mono">
        KHQR
      </span>
    </div>
  );
}

// 2. Center Currency / Riel Medallion Component ($ / ៛)
export function RielMedallion({ currency = 'USD', className = '' }) {
  const isKHR = currency === 'KHR' || currency === '៛';
  return (
    <div
      className={`size-10 rounded-full bg-red-600 border-2 border-white flex items-center justify-center shadow-md pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <span className="text-white font-bold text-sm leading-none">
        {isKHR ? '៛' : '$'}
      </span>
    </div>
  );
}

// 3. State Status Panel (Paid, Expired, Scanned)
export function Panel({ icon, title, hint }) {
  return (
    <div className="flex flex-col items-center justify-center p-6 text-center min-h-[260px] space-y-2">
      {icon}
      <h4 className="text-base font-bold text-slate-800">{title}</h4>
      <p className="text-xs text-slate-500 max-w-[200px]">{hint}</p>
    </div>
  );
}

// 4. Official CutLuy PaymentCard Component
export function PaymentCard({
  qrSvg,
  amount,
  currency = 'USD',
  merchantName = 'MEOW STORE',
  logoUrl,
  status = 'pending'
}) {
  const done = status === 'paid' || status === 'completed';
  const scanned = status === 'scanned';
  const isExpired = status === 'expired' || status === 'failed';
  const showQr = !done && !scanned && !isExpired;

  return (
    <div className="mx-auto w-full max-w-sm">
      <div className="overflow-hidden rounded-2xl bg-white shadow-2xl animate-khqr-open">
        
        {/* 1. Red header with the wordmark */}
        <div className="flex items-center justify-center bg-red-500 px-4 py-3.5">
          <Wordmark />
        </div>

        {/* 2. Merchant + amount, split off by a dashed "tear" line,
              with the folded corner drawn as a CSS border triangle */}
        <div className="relative border-b border-dashed border-gray-300 px-6 py-4 pb-2.5 bg-white text-left">
          <div className="absolute -top-px right-0 h-0 w-0 border-t-[24px] border-l-[24px] border-t-red-500 border-l-transparent" />
          <div className="flex items-center gap-2">
            {logoUrl && <img src={logoUrl} alt="" className="size-5 rounded-sm object-contain" />}
            <h3 className="text-sm text-slate-700">{merchantName}</h3>
          </div>
          <div className="flex items-end gap-2">
            <h2 className="text-2xl font-bold text-gray-800">{amount}</h2>
            <span className="mb-1 text-sm font-medium text-slate-600">{currency}</span>
          </div>
        </div>

        {/* 3. Square QR + the riel medallion centred on top */}
        <div className="relative flex items-center justify-center min-h-[280px] bg-white">
          {done ? (
            <Panel
              icon={<CheckCircle2 className="size-8 text-green-600" />}
              title="Payment received"
              hint="You can close this page."
            />
          ) : isExpired ? (
            <Panel
              icon={<Clock className="size-8 text-orange-500" />}
              title="Payment expired"
              hint="This QR code is no longer valid."
            />
          ) : scanned ? (
            <Panel
              icon={<CheckCircle2 className="size-8 text-green-600" />}
              title="QR scanned"
              hint="Confirm the payment in your banking app."
            />
          ) : qrSvg ? (
            <div className="aspect-square w-full p-6">
              <div
                className="[&_svg]:h-full [&_svg]:w-full"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
            </div>
          ) : (
            <div className="aspect-square w-full p-6 flex items-center justify-center">
              <p className="text-sm text-slate-700">Unable to display the QR code. Please refresh.</p>
            </div>
          )}

          {/* Medallion overlays strictly while the QR does */}
          {showQr && qrSvg && (
            <RielMedallion
              currency={currency}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
            />
          )}
        </div>

      </div>

      <p className="mt-4 text-center text-sm font-bold text-slate-400">
        SCAN TO PAY WITH ABA KHQR
      </p>
    </div>
  );
}

export const PaymentPage = () => {
  const { available, notice } = useKhqrAvailability();
  const { orderId } = useParams();
  const { state } = useLocation();
  const checkout = useNavigationType() === 'PUSH' ? state?.checkout : null;
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [order, setOrder] = useState(null);
  const [paymentSession, setPaymentSession] = useState(null);
  const { status, timeLeft, qrSvg, warning } = useCutLuy(paymentSession);
  const [loading, setLoading] = useState(true);

  const [closed, setClosed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');

  const [copiedId, setCopiedId] = useState(false);

  // 1. Fetch order and initialize payment
  useEffect(() => {
    let isMounted = true;
    setClosed(false);
    setPaymentSession(null);
    setLoading(true);
    setErrorMsg('');

    async function initPayment() {
      try {
        // Only reuse the order on a fresh checkout. Reloads and retries need current status.
        const ord = !retry && checkout?.order_id === orderId
          ? checkout
          : (await api.get(`/orders/detail/${orderId}`)).data?.data?.order;
        if (!ord) throw new Error('Order not found');

        if (isMounted) {
          setOrder(ord);
          if (ord.payment_transaction_id || ord.order_status === 'paid' || ord.order_status === 'completed') {

            navigate(`/payment/result?order_id=${orderId}`);
            return;
          }
        }

        if (!isMounted) return;
        const payRes = await api.post('/payments/create', { orderId: ord.order_id });
        if (isMounted) {
          const session = payRes.data.data.paymentData;
          setOrder({ ...ord, total: session.amount, currency: session.currency });
          setPaymentSession(session);
        }
      } catch (err) {
        if (isMounted) setErrorMsg(err.response?.data?.message || err.message || 'Failed to initialize payment');
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    queueMicrotask(() => { if (isMounted) initPayment(); });
    return () => { isMounted = false; };
  }, [orderId, navigate, retry, checkout]);

  useEffect(() => {
    if (status === 'paid' && paymentSession?.reference_id === orderId) navigate('/payment/result?order_id=' + orderId, { replace: true });
  }, [status, orderId, navigate, paymentSession]);

  useEffect(() => {
    if (!paymentSession || closed) return;
    const closeOnEscape = event => {
      if (event.key === 'Escape') setClosed(true);
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [paymentSession, closed]);

  const copyOrderId = () => {
    if (!order?.order_id) return;
    navigator.clipboard.writeText(order.order_id);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-4">
        <KhqrLoading />
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-extrabold text-white tracking-wider mb-2 uppercase">PAYMENT SESSION ERROR</h2>
        <p className="text-xs text-slate-400 mb-6">{errorMsg}</p>
        <button type="button" onClick={() => setRetry(value => value + 1)}
          className="mr-3 rounded-xl bg-cyan-400 px-4 py-2 text-xs font-bold text-slate-950">
          Retry checkout
        </button>
        <button
          onClick={() => navigate('/')}
          className="px-4 py-2 rounded-xl bg-red-500 text-xs font-bold text-white"
        >
          {t('payment.returnHome')}
        </button>
      </div>
    );
  }

  const amountDisplay = Number(order?.total || 0).toFixed(2);
  const currencyDisplay = order?.currency || 'USD';

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      
      {/* Top Header Card */}
      <div className="glass-card p-5 rounded-2xl border border-dark-border flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
            {t('payment.orderId')}
          </span>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-mono font-extrabold text-cyan-400">
              {order?.order_id}
            </h2>
            <button
              onClick={copyOrderId}
              className="p-1 text-slate-400 hover:text-white transition-colors"
              title="Copy Order ID"
            >
              {copiedId ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
          <Clock className="w-4 h-4" />
          <span>{formatTimer(timeLeft)}</span>
        </div>
      </div>

      {/* Main Payment Section */}
      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-dark-border text-center space-y-6">
        
        <div className="flex items-center justify-between gap-3 text-sm font-bold text-white">
          <AbaKhqrLabel large />
          {available && !closed && <button type="button" onClick={() => setClosed(true)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-600 px-3 py-2 text-xs hover:bg-slate-800">
            <X size={16} aria-hidden="true" /> Close KHQR
          </button>}
        </div>
        {(!available || closed) && ['pending', 'scanned'].includes(status) ? (
          <div className="space-y-4 text-sm text-slate-300" role="status">
            <p>{available ? 'KHQR closed.' : notice} We’ll keep checking this payment while this page is open.</p>
            {available && <button type="button" className="rounded-xl bg-cyan-400 px-4 py-2 font-bold text-slate-950"
              onClick={() => setClosed(false)}>Reopen KHQR</button>}
            <button type="button" className="block mx-auto text-cyan-300" onClick={() => navigate('/games')}>Back to games</button>
          </div>
        ) : (
        <PaymentCard
          qrSvg={qrSvg}

          amount={amountDisplay}
          currency={currencyDisplay}
          merchantName="MEOW STORE"
          logoUrl="/assets/genz-logo.png"
          status={status}
        />
        )}
        {warning && <p role="alert" className="text-sm text-amber-300">{warning}</p>}
        {available && !closed && paymentSession && ['pending', 'scanned'].includes(status) &&
          <DownloadKhqr session={paymentSession}
            className="inline-block rounded-xl bg-red-500 px-5 py-3 text-sm font-bold text-white hover:bg-red-600" />}
        {['expired', 'failed'].includes(status) &&
          <button onClick={() => navigate('/games')} className="text-cyan-300">Start a new order</button>}
      </div>

      {/* Target Account and Item details card */}
      <div className="glass-card p-5 rounded-2xl border border-dark-border space-y-2 text-xs">
        <div className="flex justify-between items-center text-slate-400">
          <span>Game & Package:</span>
          <span className="font-semibold text-white flex items-center gap-2 text-right">
            <GameThumb game={order || {}} className="w-8 h-8" />
            {order?.game_name} - <OrderDiamond order={order} />{order?.package_name}
          </span>
        </div>
        {(order?.username || order?.player_nickname) && (
          <div className="flex justify-between text-slate-400">
            <span>Verified Player:</span>
            <span className="font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 inline" />
              {order?.username || order?.player_nickname}
            </span>
          </div>
        )}
        <div className="flex justify-between text-slate-400">
          <span>Player ID:</span>
          <span className="font-mono font-semibold text-cyan-400">{order?.player_id} {order?.server_id ? `(${order?.server_id})` : ''}</span>
        </div>
      </div>

    </div>
  );
};
