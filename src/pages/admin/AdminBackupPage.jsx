import React, { useState } from 'react';
import api from '../../services/api';
import { Database, Download, CheckCircle2, ShieldCheck, AlertTriangle } from 'lucide-react';

export const AdminBackupPage = () => {
  const [loading, setLoading] = useState(false);
  const [backupResult, setBackupResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const handleCreateBackup = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await api.post('/admin/backup');
      if (res.data?.data) {
        setBackupResult(res.data.data);
      }
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Backup failed');
    } finally {
      setLoading(false);
    }
  };

  const downloadJSON = () => {
    if (!backupResult) return;
    const blob = new Blob([JSON.stringify(backupResult.backupSnapshot, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daratopup-checkpoint-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Database className="w-5 h-5 text-cyan-400" />
          <span>Database Checkpoint & Backup Management</span>
        </h1>
        <p className="text-xs text-slate-400">
          Generate structured snapshot backups of orders, payment logs, stock vouchers, and game catalog
        </p>
      </div>

      {/* Safety Alert Banner */}
      <div className="p-4 rounded-2xl bg-cyan-950/30 border border-cyan-500/30 text-xs text-slate-300 flex items-start gap-3">
        <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-cyan-300 block mb-0.5">Accidental Data Loss Prevention (Rule 28 Enforced)</span>
          <p className="text-slate-400 leading-relaxed">
            All destructive deletions on games and products use soft-deletes (with timestamps) so historical customer orders, payments, and stock audit trails are preserved indefinitely.
          </p>
        </div>
      </div>

      <div className="glass-card p-6 sm:p-8 rounded-3xl border border-dark-border space-y-6">
        <div>
          <h3 className="text-base font-bold text-white">Create Immediate System Snapshot</h3>
          <p className="text-xs text-slate-400 mt-1">
            Generates a validated backup snapshot from the active database layer and writes an audit event.
          </p>
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={handleCreateBackup}
          className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-cyan-500/20 disabled:opacity-50"
        >
          <Database className="w-4 h-4" />
          <span>{loading ? 'Generating Checkpoint...' : 'Generate New Database Backup Checkpoint'}</span>
        </button>

        {backupResult && (
          <div className="p-5 rounded-2xl bg-dark-bg border border-emerald-500/30 space-y-4">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
              <CheckCircle2 className="w-4 h-4" />
              <span>Checkpoint Successfully Created & Verified</span>
            </div>

            <div className="text-xs space-y-1 text-slate-300 font-mono">
              <p>Timestamp: {backupResult.timestamp}</p>
              <p>Games: {backupResult.backupSnapshot?.games?.length || 0} records</p>
              <p>Packages: {backupResult.backupSnapshot?.packages?.length || 0} records</p>
              <p>Orders: {backupResult.backupSnapshot?.orders?.length || 0} records</p>
              <p>Payments: {backupResult.backupSnapshot?.payments?.length || 0} records</p>
              <p>Coupons: {backupResult.backupSnapshot?.coupons?.length || 0} records</p>
              <p>Stock Items: {backupResult.backupSnapshot?.stock_items?.length || 0} records</p>
            </div>

            <button
              type="button"
              onClick={downloadJSON}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow"
            >
              <Download className="w-4 h-4" />
              <span>Download Snapshot JSON</span>
            </button>
          </div>
        )}
      </div>

    </div>
  );
};
