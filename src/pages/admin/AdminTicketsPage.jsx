import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { LifeBuoy, Send, CheckCircle2, MessageSquare, X } from 'lucide-react';

export const AdminTicketsPage = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replying, setReplying] = useState(false);

  const fetchTickets = () => {
    setLoading(true);
    api.get('/support/admin/all')
      .then((res) => {
        if (res.data?.data?.tickets) setTickets(res.data.data.tickets);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;

    setReplying(true);
    try {
      await api.post(`/support/admin/${selectedTicket.id}/reply`, {
        replyText,
        status: 'resolved'
      });
      setReplyText('');
      setSelectedTicket(null);
      fetchTickets();
    } catch (err) {
      alert('Reply failed');
    } finally {
      setReplying(false);
    }
  };

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <LifeBuoy className="w-5 h-5 text-cyan-400" />
          <span>Customer Support Inquiries & Tickets</span>
        </h1>
        <p className="text-xs text-slate-400">Review help tickets submitted by customers and reply directly</p>
      </div>

      <div className="glass-card rounded-2xl border border-dark-border p-6 overflow-x-auto">
        {loading ? (
          <p className="text-xs text-slate-400 py-10 text-center">Loading tickets...</p>
        ) : tickets.length === 0 ? (
          <p className="text-xs text-slate-400 py-10 text-center">No customer tickets submitted yet.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-dark-border/80 text-slate-400">
                <th className="pb-3 font-semibold">Ticket ID</th>
                <th className="pb-3 font-semibold">Customer</th>
                <th className="pb-3 font-semibold">Order ID</th>
                <th className="pb-3 font-semibold">Subject</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Date</th>
                <th className="pb-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/40">
              {tickets.map((t) => (
                <tr key={t.id} className="hover:bg-slate-800/30">
                  <td className="py-3 font-mono font-bold text-cyan-400">{t.ticket_id}</td>
                  <td className="py-3 text-white">
                    <div>{t.customer_name}</div>
                    <div className="text-[10px] text-slate-400">{t.customer_email}</div>
                  </td>
                  <td className="py-3 font-mono text-cyan-300">{t.order_id || '-'}</td>
                  <td className="py-3 font-semibold text-slate-200">{t.subject}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      t.status === 'open' ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'
                    }`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="py-3 text-slate-400">{formatDate(t.created_at)}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedTicket(t)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 text-[10px] font-bold inline-flex items-center gap-1"
                    >
                      <MessageSquare className="w-3 h-3" />
                      <span>Respond</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Reply Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-lg w-full p-6 rounded-3xl border border-dark-border space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-dark-border">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Ticket {selectedTicket.ticket_id}</span>
                <h3 className="text-base font-bold text-white">{selectedTicket.subject}</h3>
              </div>
              <button type="button" onClick={() => setSelectedTicket(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-dark-bg border border-dark-border text-xs space-y-1">
              <span className="text-slate-400">Customer Message:</span>
              <p className="text-slate-200 leading-relaxed">{selectedTicket.message}</p>
            </div>

            {selectedTicket.replies && selectedTicket.replies.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400">Previous Replies:</span>
                {selectedTicket.replies.map((r, i) => (
                  <div key={i} className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20 text-xs">
                    <div className="flex justify-between font-bold text-cyan-300 mb-1">
                      <span>{r.author}</span>
                      <span className="text-[10px] text-slate-400">{formatDate(r.created_at)}</span>
                    </div>
                    <p className="text-slate-200">{r.message}</p>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleSendReply} className="space-y-3 pt-2">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Reply to Customer</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Type official support answer..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={replying}
                  className="flex-1 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{replying ? 'Sending...' : 'Send Reply & Resolve'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-white text-xs"
                >
                  Close
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
