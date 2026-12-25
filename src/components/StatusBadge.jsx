import React from 'react';

export const StatusBadge = ({ status }) => {
  const getStyle = (s) => {
    switch (s?.toLowerCase()) {
      case 'completed':
      case 'paid':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'awaiting_payment':
      case 'pending':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'processing':
      case 'delivering':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 animate-pulse';
      case 'failed':
      case 'cancelled':
        return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'refunded':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      default:
        return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
    }
  };

  const getLabel = (s) => {
    switch (s?.toLowerCase()) {
      case 'completed': return 'Completed';
      case 'paid': return 'Paid';
      case 'awaiting_payment': return 'Awaiting Payment';
      case 'pending': return 'Pending';
      case 'processing': return 'Processing';
      case 'delivering': return 'Delivering';
      case 'failed': return 'Failed';
      case 'cancelled': return 'Cancelled';
      case 'refunded': return 'Refunded';
      default: return s || 'Unknown';
    }
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStyle(status)}`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5"></span>
      {getLabel(status)}
    </span>
  );
};
