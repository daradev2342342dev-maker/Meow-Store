import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { Users } from 'lucide-react';

export const AdminUsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = () => {
    setLoading(true);
    api.get('/users/admin/all')
      .then((res) => {
        if (res.data?.data?.users) setUsers(res.data.data.users);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Users className="w-5 h-5 text-cyan-400" />
          <span>User Accounts</span>
        </h1>
        <p className="text-xs text-slate-400">View user roles and account status</p>
      </div>

      <div className="glass-card rounded-2xl border border-dark-border p-6 overflow-x-auto">
        {loading ? (
          <p className="text-xs text-slate-400 py-10 text-center">Loading users...</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-dark-border/80 text-slate-400">
                <th className="pb-3 font-semibold">Username</th>
                <th className="pb-3 font-semibold">Email</th>
                <th className="pb-3 font-semibold">Role</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Created At</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/40">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/30">
                  <td className="py-3 font-bold text-white">{u.username}</td>
                  <td className="py-3 text-slate-300">{u.email}</td>
                  <td className="py-3">
                    <span className="px-2 py-0.5 rounded font-extrabold uppercase text-[10px] bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${u.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                      {u.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="py-3 text-slate-400">{formatDate(u.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
};
