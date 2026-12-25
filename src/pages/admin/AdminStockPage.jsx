import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { formatDate } from '../../utils/formatters';
import { Layers, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

export const AdminStockPage = () => {
  const [games, setGames] = useState([]);
  const [packages, setPackages] = useState([]);
  const [selectedPkgId, setSelectedPkgId] = useState('');
  const [stockItems, setStockItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Add stock state
  const [batchCodes, setBatchCodes] = useState('');
  const [adding, setAdding] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/games').then(async (res) => {
      const gList = res.data?.data?.games || [];
      setGames(gList);
      
      // Load packages for digital voucher games (like Roblox)
      const pkgsAcc = [];
      for (const g of gList) {
        try {
          const pRes = await api.get(`/packages/game/${g.id}`);
          if (pRes.data?.data?.packages) pkgsAcc.push(...pRes.data.data.packages);
        } catch (e) {}
      }
      setPackages(pkgsAcc);
      const codePkg = pkgsAcc.find(p => p.stock_type === 'digital_code') || pkgsAcc[0];
      if (codePkg) setSelectedPkgId(codePkg.id);
    });
  }, []);

  const fetchStock = (pkgId) => {
    if (!pkgId) return;
    setLoading(true);
    api.get(`/stock/admin/all?packageId=${pkgId}`)
      .then((res) => {
        setStockItems(res.data?.data?.stockItems || []);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (selectedPkgId) fetchStock(selectedPkgId);
  }, [selectedPkgId]);

  const handleAddBatch = async (e) => {
    e.preventDefault();
    if (!batchCodes.trim() || !selectedPkgId) return;

    setAdding(true);
    try {
      const res = await api.post('/stock/admin/add', {
        package_id: selectedPkgId,
        codes: batchCodes
      });
      setMsg(`Successfully added ${res.data?.data?.count || 'new'} codes!`);
      setBatchCodes('');
      fetchStock(selectedPkgId);
      setTimeout(() => setMsg(''), 4000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add codes');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this stock voucher code?')) return;
    try {
      await api.delete(`/stock/admin/${id}`);
      fetchStock(selectedPkgId);
    } catch (err) {
      alert('Delete failed');
    }
  };

  const availableCount = stockItems.filter(s => s.status === 'available').length;
  const soldCount = stockItems.filter(s => s.status === 'sold').length;

  return (
    <div className="space-y-6">
      
      <div>
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-purple-400" />
          <span>Digital Code Voucher Stock</span>
        </h1>
        <p className="text-xs text-slate-400">
          Deposit digital redeem vouchers (e.g. Roblox Robux, Steam, Valorant codes) for instant delivery
        </p>
      </div>

      {/* Package Selector & KPI */}
      <div className="glass-card p-5 rounded-2xl border border-dark-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <label className="text-xs font-semibold text-slate-300 block mb-1">Select Target Package</label>
          <select
            value={selectedPkgId}
            onChange={(e) => setSelectedPkgId(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-dark-bg border border-dark-border text-xs text-white focus:outline-none focus:border-cyan-400"
          >
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.sku}) [{p.stock_type}]
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold">
            {availableCount} Available
          </div>
          <div className="px-3 py-1.5 rounded-xl bg-slate-800 border border-dark-border text-slate-400 text-xs font-bold">
            {soldCount} Sold
          </div>
        </div>
      </div>

      {/* Bulk Add Vouchers Box */}
      <div className="glass-card p-6 rounded-2xl border border-dark-border space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Plus className="w-4 h-4 text-cyan-400" />
          <span>Batch Add Voucher Codes</span>
        </h3>

        {msg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{msg}</span>
          </div>
        )}

        <form onSubmit={handleAddBatch} className="space-y-3">
          <textarea
            rows={3}
            required
            placeholder="Paste voucher codes here (one code per line)...&#10;e.g.&#10;RBLX-800-A93K-4819-PL91&#10;RBLX-800-B21X-9948-MV77"
            value={batchCodes}
            onChange={(e) => setBatchCodes(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-dark-bg border border-dark-border font-mono text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
          />

          <button
            type="submit"
            disabled={adding || !batchCodes.trim()}
            className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow-md disabled:opacity-50"
          >
            {adding ? 'Uploading Codes...' : 'Upload Stock Codes'}
          </button>
        </form>
      </div>

      {/* Stock Items Table */}
      <div className="glass-card rounded-2xl border border-dark-border p-6 overflow-x-auto">
        {loading ? (
          <p className="text-xs text-slate-400 py-10 text-center">Loading stock items...</p>
        ) : stockItems.length === 0 ? (
          <p className="text-xs text-slate-400 py-10 text-center">No codes in stock for this package yet. Paste some above.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-dark-border/80 text-slate-400">
                <th className="pb-3 font-semibold">Redeem Code</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Sold To Order</th>
                <th className="pb-3 font-semibold">Created At</th>
                <th className="pb-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/40">
              {stockItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/30">
                  <td className="py-3 font-mono font-bold text-cyan-300">{item.code}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.status === 'available' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'
                    }`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 font-mono text-slate-300">{item.sold_order_id || '-'}</td>
                  <td className="py-3 text-slate-400">{formatDate(item.created_at)}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(item.id)}
                      className="p-1 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

    </div>
  );
};
