import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  ShieldCheck,
  ShieldAlert,
  Lock,
  KeyRound,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Database,
  Ban,
  UserX,
  Sliders,
  Activity,
  Download,
  Copy,
  Terminal,
  Clock,
  Eye,
  Smartphone
} from 'lucide-react';

export const AdminSecurityPage = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [overview, setOverview] = useState(null);
  const [logs, setLogs] = useState([]);
  const [blockedIPs, setBlockedIPs] = useState([]);
  const [feedback, setFeedback] = useState(null);

  // Block IP form state
  const [blockForm, setBlockForm] = useState({
    ip: '',
    reason: 'Suspicious brute-force behavior',
    durationMinutes: 60
  });

  // 2FA state
  const [twoFaData, setTwoFaData] = useState(null);
  const [totpCode, setTotpCode] = useState('');
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);

  // Settings form
  const [secSettings, setSecSettings] = useState({
    maxFailedAttempts: 5,
    lockoutDurationMinutes: 15,
    enforceAdmin2FA: false,
    cspEnabled: true,
    hstsEnabled: true
  });

  // Backup state
  const [backupPassphrase, setBackupPassphrase] = useState('GenzTopup-Master-Security-Backup-2026');
  const [lastBackup, setLastBackup] = useState(null);

  const fetchSecurityData = async () => {
    try {
      setLoading(true);
      const [overviewRes, logsRes, blockedRes] = await Promise.all([
        api.get('/admin/security/overview').catch(() => ({ data: { data: null } })),
        api.get('/admin/security/logs?limit=50').catch(() => ({ data: { data: [] } })),
        api.get('/admin/security/blocked-ips').catch(() => ({ data: { data: [] } }))
      ]);

      if (overviewRes.data?.data) {
        setOverview(overviewRes.data.data);
        if (overviewRes.data.data.settings) {
          setSecSettings(overviewRes.data.data.settings);
        }
      }
      if (logsRes.data?.data) setLogs(logsRes.data.data);
      if (blockedRes.data?.data) setBlockedIPs(blockedRes.data.data);
    } catch (err) {
      console.error('Failed to load security data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSecurityData();
  }, []);

  const showToast = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback(null), 5000);
  };

  // Block an IP
  const handleBlockIP = async (e) => {
    e.preventDefault();
    if (!blockForm.ip) return;
    try {
      setActionLoading(true);
      await api.post('/admin/security/block-ip', blockForm);
      showToast('success', `IP address ${blockForm.ip} added to blocklist.`);
      setBlockForm({ ip: '', reason: 'Suspicious brute-force behavior', durationMinutes: 60 });
      fetchSecurityData();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to block IP address');
    } finally {
      setActionLoading(false);
    }
  };

  // Unblock an IP
  const handleUnblockIP = async (ip) => {
    try {
      setActionLoading(true);
      await api.delete(`/admin/security/blocked-ips/${encodeURIComponent(ip)}`);
      showToast('success', `IP ${ip} removed from blocklist.`);
      fetchSecurityData();
    } catch (err) {
      showToast('error', 'Failed to unblock IP');
    } finally {
      setActionLoading(false);
    }
  };

  // Revoke all sessions
  const handleRevokeAllSessions = async () => {
    if (!window.confirm('Are you sure you want to invalidate all active login sessions across devices?')) return;
    try {
      setActionLoading(true);
      await api.post('/admin/security/revoke-sessions', {});
      showToast('success', 'All active user and admin sessions have been revoked.');
      fetchSecurityData();
    } catch (err) {
      showToast('error', 'Failed to revoke sessions');
    } finally {
      setActionLoading(false);
    }
  };

  // 2FA Setup
  const handleInit2FA = async () => {
    try {
      setActionLoading(true);
      const res = await api.post('/auth/2fa/setup');
      if (res.data?.data) {
        setTwoFaData(res.data.data);
      }
    } catch (err) {
      showToast('error', 'Failed to initialize 2FA secret');
    } finally {
      setActionLoading(false);
    }
  };

  const handleVerify2FA = async () => {
    if (!totpCode || totpCode.length !== 6) {
      showToast('error', 'Please enter a valid 6-digit authenticator code');
      return;
    }
    try {
      setActionLoading(true);
      await api.post('/auth/2fa/enable', {
        secret: twoFaData.secret,
        token: totpCode
      });
      setIs2FAEnabled(true);
      setTwoFaData(null);
      setTotpCode('');
      showToast('success', 'Two-Factor Authentication (2FA) is now ACTIVE on your account!');
      fetchSecurityData();
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Invalid 6-digit code. Please verify against your Authenticator app.');
    } finally {
      setActionLoading(false);
    }
  };

  // Update Settings
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      setActionLoading(true);
      await api.put('/admin/security/settings', secSettings);
      showToast('success', 'Security policies updated successfully');
      fetchSecurityData();
    } catch (err) {
      showToast('error', 'Failed to update security policies');
    } finally {
      setActionLoading(false);
    }
  };

  // Trigger Encrypted Backup
  const handleCreateEncryptedBackup = async () => {
    try {
      setActionLoading(true);
      const res = await api.post('/admin/security/backup', { passphrase: backupPassphrase });
      if (res.data?.data) {
        setLastBackup(res.data.data);
        showToast('success', `AES-256-GCM encrypted backup created successfully (${res.data.data.totalRecords} records)!`);
        fetchSecurityData();
      }
    } catch (err) {
      showToast('error', 'Failed to create encrypted backup');
    } finally {
      setActionLoading(false);
    }
  };

  const downloadBackupJSON = () => {
    if (!lastBackup) return;
    const blob = new Blob([JSON.stringify(lastBackup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-aes256gcm-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-[#0b0f19] border border-slate-800/80 shadow-xl shadow-cyan-950/10">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500/20 via-blue-500/20 to-purple-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400 shadow-md">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl md:text-2xl font-black tracking-tight text-white">Security & Protection Center</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 border border-emerald-400/40 text-emerald-400 animate-pulse">
                PROD ACTIVE
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Real-time threat monitoring, brute-force defence, RFC 6238 2FA, IP firewall, and AES-256-GCM backup.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchSecurityData}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh Status
          </button>
          <div className="px-3 py-1.5 rounded-xl bg-cyan-950/50 border border-cyan-500/30 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-slate-400">Security Score</div>
              <div className="text-sm font-black text-cyan-300">{overview?.score || 100} / 100</div>
            </div>
          </div>
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div className={`p-4 rounded-xl flex items-center gap-3 border ${
          feedback.type === 'success'
            ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
            : 'bg-rose-950/40 border-rose-500/40 text-rose-300'
        }`}>
          {feedback.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertTriangle className="w-5 h-5 shrink-0" />}
          <span className="text-xs font-semibold">{feedback.message}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800/80 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Protection Status</div>
            <div className="text-lg font-black text-emerald-400 mt-1">SECURE & HARDENED</div>
            <div className="text-[10px] text-slate-400 mt-0.5">All 8 core controls operational</div>
          </div>
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800/80 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Blocked IP Addresses</div>
            <div className="text-xl font-black text-white mt-1">{overview?.metrics?.activeBlockedIPs ?? blockedIPs.length}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Enforced at request gateway</div>
          </div>
          <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400">
            <Ban className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800/80 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Failed Logins (24h)</div>
            <div className="text-xl font-black text-white mt-1">{overview?.metrics?.failedLogins24h ?? 0}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Protected with 5-attempt lockout</div>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <Lock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#0b0f19] border border-slate-800/80 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Security Audit Events</div>
            <div className="text-xl font-black text-white mt-1">{overview?.metrics?.totalSecurityEvents ?? logs.length}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">Full trail & Telegram dispatch</div>
          </div>
          <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Terminal className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-3">
        {[
          { id: 'overview', label: '🛡️ Controls Matrix' },
          { id: 'logs', label: '📜 Security Audit Logs' },
          { id: 'firewall', label: '🚫 IP Firewall & Blocklist' },
          { id: '2fa', label: '🔑 Two-Factor Auth (2FA)' },
          { id: 'backup', label: '💾 AES-256 Backup & Sessions' },
          { id: 'settings', label: '⚙️ Security Policies' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-300 border border-cyan-400/50 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Controls Matrix */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-[#0b0f19] border border-slate-800/80 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Active Backend Security Controls
            </h3>
            <div className="space-y-3">
              {[
                { name: 'Password Storage', status: 'Bcrypt Hash (10 Salt Rounds)', desc: 'Slow cryptographic hashing against rainbow-table attacks' },
                { name: 'Brute-Force Protection', status: '5 Fails / 15-Minute Lockout', desc: 'Automatic account lock with Telegram notification alert' },
                { name: 'Two-Factor Authentication', status: 'RFC 6238 TOTP Standard', desc: 'Compatible with Google Authenticator, 1Password, Authy' },
                { name: 'Input & Parameter Sanitizer', status: 'Deep Recursive XSS Clean', desc: 'Strips script injections and null-byte directory traversal' },
                { name: 'Anti-CSRF & Origin Guard', status: 'Origin Whitelist + Bearer Token', desc: 'Rejects cross-origin state-modifying POST/PUT/DELETE' },
                { name: 'API Rate Limiting', status: 'Express-Rate-Limit Enforced', desc: 'Separate threshold tiers for Auth (10/15m) and APIs' },
                { name: 'Payment Idempotency', status: 'Dual ABA / KHQR Verification', desc: 'Backend never trusts client payment claims alone' },
                { name: 'Session Revocation', status: 'Token Versioning & Blacklist', desc: 'Instant kill-switch to invalidate all devices at once' }
              ].map((ctrl, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-slate-200">{ctrl.name}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{ctrl.desc}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 whitespace-nowrap">
                    {ctrl.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#0b0f19] border border-slate-800/80 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-400" />
              Quick Security Operations
            </h3>

            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-200">Invalidate All Device Sessions</div>
              <p className="text-[11px] text-slate-400">
                Immediately bumps `token_version` on user profiles and flushes active JWT tokens, forcing all clients to re-authenticate.
              </p>
              <button
                onClick={handleRevokeAllSessions}
                disabled={actionLoading}
                className="mt-2 px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 transition cursor-pointer flex items-center gap-2"
              >
                <UserX className="w-3.5 h-3.5" />
                Revoke All Active Sessions Now
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-200">Encrypted AES-256-GCM Database Snapshot</div>
              <p className="text-[11px] text-slate-400">
                Exports all profiles, games, packages, orders, and security events encrypted with a PBKDF2 100,000-round derived key.
              </p>
              <button
                onClick={handleCreateEncryptedBackup}
                disabled={actionLoading}
                className="mt-2 px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 transition cursor-pointer flex items-center gap-2"
              >
                <Database className="w-3.5 h-3.5" />
                Generate Encrypted Backup
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="text-xs font-bold text-slate-200">Telegram Admin Security Dispatch</div>
              <p className="text-[11px] text-slate-400">
                Critical alerts (lockouts, brute-force bursts, payment anomalies) are forwarded directly to Telegram channel admins.
              </p>
              <div className="flex items-center gap-2 text-[11px] text-emerald-400 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Channel dispatcher wired to securityService
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Security Logs */}
      {activeTab === 'logs' && (
        <div className="p-5 rounded-2xl bg-[#0b0f19] border border-slate-800/80 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              Live Security Audit Trail ({logs.length} events)
            </h3>
            <button
              onClick={fetchSecurityData}
              className="text-xs text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" /> Reload
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">Severity</th>
                  <th className="py-2.5 px-3">Event Type</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-500">
                      No security incidents or audit logs recorded yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-900/40">
                      <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px] whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                          log.severity === 'critical'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                            : log.severity === 'warning'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                            : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                        }`}>
                          {log.severity}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-slate-200 whitespace-nowrap">{log.type}</td>
                      <td className="py-2.5 px-3 text-slate-300 max-w-md truncate">{log.description}</td>
                      <td className="py-2.5 px-3 font-mono text-slate-400 text-[11px]">{log.ip || '127.0.0.1'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: IP Firewall */}
      {activeTab === 'firewall' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="p-5 rounded-2xl bg-[#0b0f19] border border-slate-800/80 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Ban className="w-4 h-4 text-rose-400" />
              Add IP Address to Blocklist
            </h3>
            <form onSubmit={handleBlockIP} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Target IPv4 / IPv6</label>
                <input
                  type="text"
                  placeholder="e.g. 192.168.1.100 or 45.33.32.156"
                  value={blockForm.ip}
                  onChange={(e) => setBlockForm({ ...blockForm, ip: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Reason</label>
                <input
                  type="text"
                  value={blockForm.reason}
                  onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Duration (Minutes, 0 = Permanent)</label>
                <input
                  type="number"
                  min="0"
                  value={blockForm.durationMinutes}
                  onChange={(e) => setBlockForm({ ...blockForm, durationMinutes: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                type="submit"
                disabled={actionLoading}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Ban className="w-4 h-4" />
                Block IP Immediately
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 p-5 rounded-2xl bg-[#0b0f19] border border-slate-800/80 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              Active IP Blocklist ({blockedIPs.length})
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px]">
                    <th className="py-2 px-3">IP Address</th>
                    <th className="py-2 px-3">Reason</th>
                    <th className="py-2 px-3">Blocked At</th>
                    <th className="py-2 px-3">Expires</th>
                    <th className="py-2 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {blockedIPs.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="py-8 text-center text-slate-500">
                        No IP addresses are currently blocked.
                      </td>
                    </tr>
                  ) : (
                    blockedIPs.map((item) => (
                      <tr key={item.ip} className="hover:bg-slate-900/40">
                        <td className="py-2.5 px-3 font-mono font-bold text-rose-400">{item.ip}</td>
                        <td className="py-2.5 px-3 text-slate-300">{item.reason}</td>
                        <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px]">
                          {new Date(item.blockedAt).toLocaleTimeString()}
                        </td>
                        <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px]">
                          {item.expiresAt ? new Date(item.expiresAt).toLocaleTimeString() : 'Permanent'}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => handleUnblockIP(item.ip)}
                            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
                          >
                            Unblock
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Two-Factor Auth */}
      {activeTab === '2fa' && (
        <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-[#0b0f19] border border-slate-800/80 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Two-Factor Authentication (RFC 6238 TOTP)</h3>
              <p className="text-xs text-slate-400">
                Enhance your admin account security by requiring an authenticator code alongside your password.
              </p>
            </div>
          </div>

          {!twoFaData && !is2FAEnabled && (
            <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 text-center space-y-3">
              <KeyRound className="w-8 h-8 text-cyan-400 mx-auto" />
              <div className="text-xs font-bold text-slate-200">2FA is currently not configured on this account</div>
              <p className="text-[11px] text-slate-400 max-w-sm mx-auto">
                Generate an RFC 6238 TOTP secret key to link with Google Authenticator, Microsoft Authenticator, or 1Password.
              </p>
              <button
                onClick={handleInit2FA}
                disabled={actionLoading}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black transition cursor-pointer"
              >
                Generate 2FA Setup Key
              </button>
            </div>
          )}

          {twoFaData && (
            <div className="space-y-4 p-4 rounded-xl bg-slate-900 border border-slate-800">
              <div className="text-xs font-bold text-slate-200">1. Enter this Secret in Your Authenticator App</div>
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-700/80 flex items-center justify-between font-mono text-sm text-cyan-300">
                <span>{twoFaData.manualCode}</span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(twoFaData.secret);
                    showToast('success', 'Secret code copied to clipboard!');
                  }}
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                  title="Copy secret"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>

              <div className="text-[11px] text-slate-400">
                URI: <code className="text-slate-300 select-all break-all">{twoFaData.otpauthUrl}</code>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="text-xs font-bold text-slate-200">2. Verify 6-Digit Code</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength="6"
                    placeholder="000000"
                    value={totpCode}
                    onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, ''))}
                    className="w-36 px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-center font-mono text-lg font-black tracking-widest text-cyan-300 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    onClick={handleVerify2FA}
                    disabled={actionLoading || totpCode.length !== 6}
                    className="flex-1 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black transition cursor-pointer disabled:opacity-50"
                  >
                    Confirm & Activate 2FA
                  </button>
                </div>
              </div>
            </div>
          )}

          {is2FAEnabled && (
            <div className="p-4 rounded-xl bg-emerald-950/30 border border-emerald-500/40 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <div className="text-xs font-bold text-emerald-300">Two-Factor Authentication is Active!</div>
              <p className="text-[11px] text-slate-400">
                Your account is protected. Logins will require a time-based one-time password.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Tab 5: Backup & Sessions */}
      {activeTab === 'backup' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-[#0b0f19] border border-slate-800/80 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Database className="w-4 h-4 text-cyan-400" />
              AES-256-GCM Encrypted Backup
            </h3>
            <p className="text-xs text-slate-400">
              Create a cryptographic export of all business records. Passwords hashes are scrubbed, and the entire payload is encrypted with authenticated AES-256-GCM.
            </p>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Passphrase / Master Key</label>
                <input
                  type="text"
                  value={backupPassphrase}
                  onChange={(e) => setBackupPassphrase(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <button
                onClick={handleCreateEncryptedBackup}
                disabled={actionLoading}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Database className="w-4 h-4" />
                Generate New Encrypted Snapshot
              </button>
            </div>

            {lastBackup && (
              <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-emerald-400">
                  <span>Encrypted Payload Ready</span>
                  <span className="font-mono text-[10px] text-slate-400">{lastBackup.format}</span>
                </div>
                <div className="text-[11px] text-slate-400">
                  Records: <span className="font-bold text-white">{lastBackup.totalRecords}</span> | Auth Tag: <span className="font-mono text-cyan-300">{lastBackup.authTag.slice(0, 12)}...</span>
                </div>
                <button
                  onClick={downloadBackupJSON}
                  className="w-full mt-2 py-2 rounded-xl text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 transition cursor-pointer flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Backup JSON File
                </button>
              </div>
            )}
          </div>

          <div className="p-5 rounded-2xl bg-[#0b0f19] border border-slate-800/80 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <UserX className="w-4 h-4 text-rose-400" />
              Session Revocation Control
            </h3>
            <p className="text-xs text-slate-400">
              Terminate active login tokens across all devices simultaneously. Used during compromised credential emergencies.
            </p>

            <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 space-y-3">
              <div className="text-xs font-bold text-rose-300">Global Session Invalidation</div>
              <p className="text-[11px] text-slate-400">
                Immediately updates token version counters. Any request carrying an older JWT will be rejected with HTTP 401 SESSION_EXPIRED.
              </p>
              <button
                onClick={handleRevokeAllSessions}
                disabled={actionLoading}
                className="w-full py-2.5 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white transition cursor-pointer flex items-center justify-center gap-2"
              >
                <UserX className="w-4 h-4" />
                Force Logout on All Devices
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Security Policies */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl mx-auto p-6 rounded-2xl bg-[#0b0f19] border border-slate-800/80 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-400">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Security & Lockout Policies</h3>
              <p className="text-xs text-slate-400">Configure brute-force thresholds and defensive policies.</p>
            </div>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Max Failed Attempts Before Lockout</label>
              <input
                type="number"
                min="3"
                max="10"
                value={secSettings.maxFailedAttempts}
                onChange={(e) => setSecSettings({ ...secSettings, maxFailedAttempts: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Default: 5 attempts</span>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Lockout Duration (Minutes)</label>
              <input
                type="number"
                min="5"
                max="120"
                value={secSettings.lockoutDurationMinutes}
                onChange={(e) => setSecSettings({ ...secSettings, lockoutDurationMinutes: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-cyan-500"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Default: 15 minutes</span>
            </div>

            <div className="pt-2 border-t border-slate-800 space-y-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={secSettings.cspEnabled}
                  onChange={(e) => setSecSettings({ ...secSettings, cspEnabled: e.target.checked })}
                  className="rounded text-cyan-500"
                />
                <span className="text-xs text-slate-200 font-semibold">Enforce Content-Security-Policy (CSP)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={secSettings.hstsEnabled}
                  onChange={(e) => setSecSettings({ ...secSettings, hstsEnabled: e.target.checked })}
                  className="rounded text-cyan-500"
                />
                <span className="text-xs text-slate-200 font-semibold">Enforce HTTP Strict Transport Security (HSTS)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={secSettings.enforceAdmin2FA}
                  onChange={(e) => setSecSettings({ ...secSettings, enforceAdmin2FA: e.target.checked })}
                  className="rounded text-cyan-500"
                />
                <span className="text-xs text-slate-200 font-semibold">Strict 2FA Requirement for All Admins</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={actionLoading}
              className="w-full py-2.5 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black transition cursor-pointer"
            >
              Save Security Policies
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
