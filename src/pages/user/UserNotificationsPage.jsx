import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { Bell, Check, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export const UserNotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/notifications')
      .then((res) => {
        if (res.data?.data?.notifications) {
          setNotifications(res.data.data.notifications);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="glass-card rounded-2xl border border-dark-border p-6 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-dark-border/80">
        <h2 className="text-base font-bold text-white flex items-center gap-2">
          <Bell className="w-5 h-5 text-cyan-400" />
          <span>Notifications Inbox</span>
        </h2>
        <span className="text-xs text-slate-400">
          {notifications.filter(n => !n.is_read).length} Unread
        </span>
      </div>

      {loading ? (
        <div className="py-12 text-center text-xs text-slate-400">Loading notifications...</div>
      ) : notifications.length === 0 ? (
        <div className="py-16 text-center text-xs text-slate-400 bg-dark-bg rounded-xl border border-dark-border">
          No notifications in your inbox.
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-xl border transition-all flex items-start justify-between gap-4 ${
                n.is_read ? 'bg-dark-bg border-dark-border/60 opacity-70' : 'bg-cyan-950/20 border-cyan-500/30'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">{n.title}</span>
                  {!n.is_read && (
                    <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{n.message}</p>
                <div className="flex items-center gap-3 pt-1 text-[10px] text-slate-500">
                  <span>{formatDate(n.created_at)}</span>
                  {n.link && (
                    <Link to={n.link} className="text-cyan-400 font-bold hover:underline flex items-center gap-1">
                      <span>View Order</span>
                      <ExternalLink className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              </div>

              {!n.is_read && (
                <button
                  type="button"
                  onClick={() => handleMarkAsRead(n.id)}
                  className="px-2.5 py-1 rounded-lg bg-dark-card border border-dark-border text-slate-400 hover:text-white text-[10px] font-semibold shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
