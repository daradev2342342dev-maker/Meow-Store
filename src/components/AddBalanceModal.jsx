import { KhqrLoading } from './KhqrLoading';
import { AbaKhqrLabel, AbaPayIcon } from './GameIcons';
import { DownloadKhqr } from './DownloadKhqr';
import { useCutLuy } from '../services/useCutLuy';
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { formatUSD } from '../utils/formatters';
import {
  X,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  ShieldCheck,
  Zap,
  ArrowRight,
  CreditCard,
  Sparkles
} from 'lucide-react';

const PRESET_AMOUNTS = [1, 3, 5, 10, 20, 50, 100];

export const AddBalanceModal = ({ available, notice, isOpen, onClose, onSuccess }) => {
  const { user, refreshUser } = useAuth();

  const [step, setStep] = useState(1); // 1: Select Amount/Method, 2: Scan QR, 3: Success
  const [selectedAmount, setSelectedAmount] = useState(10);
  const [customAmount, setCustomAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState('cutluy');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  
  const [depositData, setDepositData] = useState(null);
  const { timeLeft, status, warning, qrSvg } = useCutLuy(step === 2 ? depositData : null);

  // Reset when modal opens
  useEffect(() => {
    if (isOpen && step !== 2) {
      setStep(1);
      setErrorMsg('');
      setDepositData(null);

      setSelectedAmount(10);
      setCustomAmount('');
    }
  }, [isOpen]);

  useEffect(() => {
    if (step === 2 && status === 'paid') {
      setStep(3);
      refreshUser();
      onSuccess?.(depositData);
    }
  }, [isOpen, step, status, depositData, refreshUser, onSuccess]);

  if (!isOpen) return null;

  const currentAmount = customAmount ? parseFloat(customAmount) : selectedAmount;

  const handleGenerateDeposit = async () => {
    if (!currentAmount || currentAmount < 0.50) {
      setErrorMsg('Minimum deposit is $0.50 USD');
      return;
    }
    if (currentAmount > 10000) {
      setErrorMsg('Maximum deposit per transaction is $10,000.00 USD');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const res = await api.post('/wallet/deposit', {
        amount: currentAmount,
        method: selectedMethod,
        currency: 'USD'
      });

      if (res.data?.success && res.data?.data) {
        setDepositData(res.data.data);
        setStep(2);
      } else {
        setErrorMsg(res.data?.message || 'Failed to generate QR payment code.');
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to create deposit request. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div role="dialog" aria-modal="true" aria-label="Add Wallet Balance" className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-[#0c1220] border border-cyan-500/30 rounded-3xl p-6 sm:p-7 shadow-2xl max-h-[92dvh] overflow-y-auto">
        
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800 relative z-10">
          <div className="flex items-center gap-2.5">
            <img src="/assets/wallet-pink.webp" alt="" className="h-9 w-9 shrink-0 object-contain" />
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <span>Add Wallet Balance</span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 uppercase">
                  KHQR 0% Fee
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Current Balance: <strong className="text-emerald-400 font-extrabold">{formatUSD(user?.wallet_balance || 0)}</strong>
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close KHQR"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error Alert */}
        {!available && step !== 3 && <p className="my-3 text-center text-sm text-amber-300" role="status">{notice}</p>}
        {errorMsg && (
          <div className="mt-4 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2 relative z-10 animate-shake">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* STEP 1: Select Amount & Method */}
        {loading && <div className="relative mt-5"><KhqrLoading /></div>}
        {step === 1 && !loading && (
          <div className="mt-5 space-y-5 relative z-10">
            
            {/* Quick Presets */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-2">
                1. Select Deposit Amount (USD)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_AMOUNTS.map((amt) => {
                  const isSelected = !customAmount && selectedAmount === amt;
                  return (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => {
                        setSelectedAmount(amt);
                        setCustomAmount('');
                      }}
                      className={`py-2.5 rounded-xl border text-xs font-black transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-gradient-to-r from-cyan-500 to-blue-600 border-cyan-400 text-slate-950 shadow-md shadow-cyan-500/25 scale-[1.02]'
                          : 'bg-slate-900/80 border-slate-800 text-slate-200 hover:border-slate-700 hover:bg-slate-800'
                      }`}
                    >
                      ${amt}.00
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Custom Amount */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1.5">
                Or Enter Custom Amount:
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-cyan-400 font-black text-sm">$</span>
                <input
                  type="number"
                  step="0.10"
                  min="0.50"
                  max="10000"
                  placeholder="e.g. 15.00"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                  className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-sm font-black text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* KHQR Info Note */}
            <div className="flex items-center gap-3 py-2">
              <AbaPayIcon large />
              <div className="text-xs">
                <div className="font-bold text-white flex flex-wrap items-center gap-1.5">
                  <span>ABAKHQR</span>
                  <span className="px-1.5 py-0.2 rounded text-[8px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">0% FEE</span>
                </div>
                <div className="text-[10px] text-slate-400">Scan & Pay directly from ABA, ACLEDA, Wing, Canadia & 40+ Banking Apps</div>
              </div>
            </div>

            {/* Action Button */}
            <button
              type="button"
              disabled={!available || loading || !currentAmount || currentAmount < 0.50}
              onClick={handleGenerateDeposit}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/30 transition-all cursor-pointer disabled:opacity-50"
            >
              <span>Generate KHQR for ${Number(currentAmount || 0).toFixed(2)} USD</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* STEP 2: Scan Dynamic KHQR Code */}
        {step === 2 && depositData && (
          <div className="mt-5 space-y-5 text-center relative z-10">
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 inline-block shadow-inner mx-auto animate-khqr-open">
              <div className="p-3 bg-white rounded-xl shadow-lg inline-block">
                {!available ? <p className="text-slate-900">Checking payment status</p> : ['expired','failed'].includes(status) ? <p className="text-red-600">Payment expired or failed</p>
                  : status === 'scanned' ? <p className="text-slate-900">Confirm in your banking app</p>
                  : qrSvg ? <div className="w-56 max-w-[55vw] aspect-square [&_svg]:w-full [&_svg]:h-full" dangerouslySetInnerHTML={{ __html: qrSvg }} />
                  : <p className="text-slate-900">Unable to display the QR code. Please refresh.</p>}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs font-bold px-2">
                <span className="text-slate-400">Time remaining:</span>
                <span className="text-amber-400 font-mono font-black">{formatTimer(timeLeft)}</span>
              </div>
            </div>

            {/* Amount & Reference Details */}
            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-3.5 text-left space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Total Deposit:</span>
                <span className="text-emerald-400 font-black text-sm">${depositData.amount.toFixed(2)} USD (៛{(depositData.amount * 4100).toLocaleString()})</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Deposit ID:</span>
                <button
                  type="button"
                  onClick={() => handleCopy(depositData.deposit_id)}
                  className="flex items-center gap-1 font-mono text-cyan-300 font-bold hover:underline cursor-pointer"
                >
                  <span className="break-all">{depositData.deposit_id}</span>
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Gateway:</span>
                <span className="text-white font-bold"><AbaKhqrLabel /></span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2">
              {warning && <p role="alert" className="text-amber-300">{warning}</p>}
              {available && ['pending','scanned'].includes(status) &&
                <DownloadKhqr session={depositData}
                  className="block w-full rounded-xl bg-emerald-400 p-3 text-sm font-bold text-slate-950 hover:bg-emerald-300" />}

              <button
                type="button"
                onClick={() => setStep(1)}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-xs transition-colors cursor-pointer"
              >
                Change Amount or Method
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Success Confirmation */}
        {step === 3 && (
          <div className="mt-6 text-center space-y-4 relative z-10 animate-scale-up py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mx-auto text-emerald-400 shadow-xl shadow-emerald-500/20">
              <CheckCircle2 className="w-9 h-9 stroke-[2.5]" />
            </div>

            <div>
              <h4 className="text-lg font-black text-white">Deposit Successful!</h4>
              <p className="text-xs text-slate-300 mt-1">
                <strong className="text-emerald-400 font-bold">+${Number(currentAmount).toFixed(2)} USD</strong> has been added to your top-up wallet balance.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 inline-block w-full max-w-xs text-center">
              <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">New Total Balance</span>
              <span className="text-2xl font-black text-emerald-400">{formatUSD(user?.wallet_balance || 0)}</span>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onClose}
                className="w-full py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-cyan-500/30 cursor-pointer transition-all"
              >
                Done / Start Top-Up
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
