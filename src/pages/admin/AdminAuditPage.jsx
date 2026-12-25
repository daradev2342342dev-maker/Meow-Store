import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { FileText, Shield } from 'lucide-react';

export const AdminAuditPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/activity-logs')
      .then((res) => {
        if (res.data?.data?.logs) setLogs(res.data.data.logs);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-cyan-400" />
          <span>Security Audit & Activity Logs</span>
        </h1>
        <p className="text-xs text-slate-400">Chronological trail of administrative actions, price adjustments, and system events</p>
      </div>

      <div className="glass-card rounded-2xl border border-dark-border p-6 overflow-x-auto">
        {loading ? (
          <p className="text-xs text-slate-400 py-10 text-center">Loading audit log stream...</p>
        ) : logs.length === 0 ? (
          <p className="text-xs text-slate-400 py-10 text-center">No activity logged yet.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-dark-border/80 text-slate-400">
                <th className="pb-3 font-semibold">Timestamp</th>
                <th className="pb-3 font-semibold">Admin</th>
                <th className="pb-3 font-semibold">Action</th>
                <th className="pb-3 font-semibold">Entity</th>
                <th className="pb-3 font-semibold">Entity ID</th>
                <th className="pb-3 font-semibold">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/40">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-800/30">
                  <td className="py-3 text-slate-400">{formatDate(log.created_at)}</td>
                  <td className="py-3 font-bold text-white">{log.admin_username || 'system'}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 uppercase">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 capitalize text-slate-300">{log.entity}</td>
                  <td className="py-3 font-mono text-slate-400">{log.entity_id || '-'}</td>
                  <td className="py-3 font-mono text-slate-500">{log.ip_address || '127.0.0.1'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
};
