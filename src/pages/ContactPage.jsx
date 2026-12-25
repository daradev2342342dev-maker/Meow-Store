import React, { useState } from 'react';
import api from '../services/api';
import { Send, MessageSquare, Phone, Mail, CheckCircle2, AlertCircle } from 'lucide-react';

export const ContactPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [orderId, setOrderId] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    try {
      await api.post('/support', {
        name,
        email,
        orderId: orderId || null,
        subject,
        message
      });
      setSubmitted(true);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to submit inquiry');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Title */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-black text-white">Contact & Support</h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
          Need assistance with an ongoing top-up or have a question? Our support team is available 24/7.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Contact Info Channels */}
        <div className="space-y-4">
          <div className="p-5 rounded-2xl bg-dark-card border border-dark-border space-y-2">
            <Send className="w-6 h-6 text-cyan-400" />
            <h3 className="text-sm font-bold text-white">Telegram Channel</h3>
            <p className="text-xs text-slate-400">Fastest response time under 5 minutes</p>
            <a
              href="https://t.me/justmeandmyself_6"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-cyan-400 hover:underline block pt-1"
            >
              @justmeandmyself_6
            </a>
          </div>

          <div className="p-5 rounded-2xl bg-dark-card border border-dark-border space-y-2">
            <MessageSquare className="w-6 h-6 text-blue-400" />
            <h3 className="text-sm font-bold text-white">Facebook Page</h3>
            <p className="text-xs text-slate-400">Updates, promo alerts, and chat support</p>
            <a
              href="https://facebook.com/genztopup"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-semibold text-blue-400 hover:underline block pt-1"
            >
              facebook.com/genztopup
            </a>
          </div>

          <div className="p-5 rounded-2xl bg-dark-card border border-dark-border space-y-2">
            <Phone className="w-6 h-6 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">Hotline</h3>
            <p className="text-xs text-slate-400">Direct phone support (Mon - Sun)</p>
            <span className="text-xs font-bold text-white block pt-1">+855 12 345 678</span>
          </div>
        </div>

        {/* Support Ticket Submission Form */}
        <div className="md:col-span-2 glass-card p-6 sm:p-8 rounded-3xl border border-dark-border">
          <h2 className="text-lg font-bold text-white mb-4">Send Us a Message</h2>

          {submitted ? (
            <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
              <h3 className="text-base font-bold text-white">Ticket Submitted!</h3>
              <p className="text-xs text-slate-300">
                Our support team has received your ticket and will respond to your email shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setMessage('');
                  setSubject('');
                }}
                className="mt-3 px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-white"
              >
                Submit another inquiry
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Your Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dara Sok"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Order ID (If applicable)</label>
                  <input
                    type="text"
                    placeholder="DAT-20260929-XXXX"
                    value={orderId}
                    onChange={(e) => setOrderId(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-xs font-mono text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Subject *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Topup not received / ID error"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Message *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Describe your issue with details..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50"
              >
                {loading ? 'Submitting...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>

      </div>

    </div>
  );
};
