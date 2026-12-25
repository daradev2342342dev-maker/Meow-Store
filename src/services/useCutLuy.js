import { useEffect, useMemo, useState } from 'react';
import { renderSVG } from 'uqr';
import api from './api';

export function useCutLuy(session) {
  const [status, setStatus] = useState('pending');
  const [timeLeft, setTimeLeft] = useState(0);
  const [warning, setWarning] = useState('');
  const qrSvg = useMemo(() => {
    if (!session?.qr_string) return null;
    try { return renderSVG(session.qr_string, { ecc: 'H' }); }
    catch { return null; }
  }, [session]);

  useEffect(() => {
    setWarning('');
    setStatus('pending');
    if (!session) return;
    if (['expired','failed'].includes(session.status)) {
      setStatus(session.status);
      setTimeLeft(0);
      return;
    }
    if (Date.parse(session.expires_at) <= Date.now()) setStatus('expired');
    let stopped = false;
    let timer;
    const remaining = () => Math.max(0, Math.ceil((Date.parse(session.expires_at) - Date.now()) / 1000));
    setTimeLeft(remaining());
    const clock = setInterval(() => {
      setTimeLeft(remaining());
      if (!remaining()) setStatus('expired');
    }, 1000);
    const poll = async () => {
      const deposit = session.deposit_id;
      try {
        const res = deposit
          ? await api.post('/wallet/deposit/confirm', { deposit_id: deposit })
          : await api.post('/payments/verify', { transactionId: session.reference_id });
        if (stopped) return;
        const next = res.data.data.status;
        setWarning('');
        setStatus(next === 'paid' || remaining() ? next : 'expired');
        if (['paid', 'failed', 'expired'].includes(next) || !remaining()) {
          clearInterval(clock);
          return;
        }
      } catch {
        if (stopped) return;
        setWarning('Payment verification unavailable. Check your balance or order before paying again.');
        if (!remaining()) {
          setStatus('expired');
          clearInterval(clock);
          return;
        }
      }
      timer = setTimeout(poll, 7000);
    };
    poll();
    return () => {
      stopped = true;
      clearInterval(clock);
      clearTimeout(timer);
    };
  }, [session]);
  return { status, timeLeft, qrSvg, warning };
}
