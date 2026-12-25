import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { StatusBadge } from '../../components/StatusBadge';
import { formatUSD, formatDate } from '../../utils/formatters';
import { CreditCard, Eye, X } from 'lucide-react';

export const AdminPaymentsPage = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayment, setSelectedPayment] = useState(null);

  useEffect(() => {
    api.get('/payments/admin/all')
      .then((res) => {
        if (res.data?.data?.payments) setPayments(res.data.data.payments);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-cyan-400" />
          <span>Payment Gateway Transactions & CutLuy Logs</span>
        </h1>
        <p className="text-xs text-slate-400">Review server-to-server webhook callbacks and gateway responses</p>
      </div>

      <div className="glass-card rounded-2xl border border-dark-border p-6 overflow-x-auto">
        {loading ? (
          <p className="text-xs text-slate-400 py-10 text-center">Loading transactions...</p>
        ) : payments.length === 0 ? (
          <p className="text-xs text-slate-400 py-10 text-center">No payment transactions recorded yet.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-dark-border/80 text-slate-400">
                <th className="pb-3 font-semibold">Transaction ID</th>
                <th className="pb-3 font-semibold">Order ID</th>
                <th className="pb-3 font-semibold">Provider</th>
                <th className="pb-3 font-semibold">Amount</th>
                <th className="pb-3 font-semibold">Provider APV / TXN</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Paid At</th>
                <th className="pb-3 font-semibold text-right">Payload</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/40">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-slate-800/30">
                  <td className="py-3 font-mono font-bold text-cyan-400">{p.transaction_id}</td>
                  <td className="py-3 font-mono text-slate-300">{p.order_id || 'Wallet deposit'}</td>
                  <td className="py-3 uppercase text-[10px] text-slate-400">{p.provider}</td>
                  <td className="py-3 font-bold text-emerald-400">{p.currency === 'KHR' ? p.amount + ' KHR' : formatUSD(p.amount)}</td>
                  <td className="py-3 font-mono text-slate-400">{p.provider_transaction_id || '-'}</td>
                  <td className="py-3"><StatusBadge status={p.status} /></td>
                  <td className="py-3 text-slate-400">{p.paid_at ? formatDate(p.paid_at) : '-'}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedPayment(p)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-[10px] font-bold inline-flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Inspect</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Payload Inspection Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-xl w-full p-6 rounded-3xl border border-dark-border space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-dark-border">
              <h3 className="text-sm font-bold text-white font-mono">
                Transaction: {selectedPayment.transaction_id}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="font-bold text-cyan-400 block mb-1">Payment Session:</span>
                <pre className="p-3 rounded-xl bg-dark-bg border border-dark-border text-[11px] font-mono text-slate-300 overflow-x-auto">
                  {JSON.stringify(selectedPayment.response_payload, null, 2)}
                </pre>
              </div>

              <div>
                <span className="font-bold text-emerald-400 block mb-1">Server Verification Response:</span>
                <pre className="p-3 rounded-xl bg-dark-bg border border-dark-border text-[11px] font-mono text-slate-300 overflow-x-auto">
                  {JSON.stringify(selectedPayment.verification_response || {}, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
