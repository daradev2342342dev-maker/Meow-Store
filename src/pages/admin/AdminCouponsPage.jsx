import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Tag, Plus, Trash2, X, CheckCircle2 } from 'lucide-react';

export const AdminCouponsPage = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form State
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [discountType, setDiscountType] = useState('fixed');
  const [discountValue, setDiscountValue] = useState('1.00');
  const [minimumAmount, setMinimumAmount] = useState('5.00');
  const [maximumDiscount, setMaximumDiscount] = useState('1.00');
  const [usageLimit, setUsageLimit] = useState('500');
  const [saving, setSaving] = useState(false);

  const fetchCoupons = () => {
    setLoading(true);
    api.get('/coupons/admin/all')
      .then((res) => {
        if (res.data?.data?.coupons) setCoupons(res.data.data.coupons);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/coupons/admin', {
        code,
        description,
        discount_type: discountType,
        discount_value: Number(discountValue),
        minimum_amount: Number(minimumAmount || 0),
        maximum_discount: maximumDiscount ? Number(maximumDiscount) : null,
        usage_limit: usageLimit ? parseInt(usageLimit, 10) : null
      });
      setShowModal(false);
      fetchCoupons();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to create coupon');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete coupon?')) return;
    try {
      await api.delete(`/coupons/admin/${id}`);
      fetchCoupons();
    } catch (err) {
      alert('Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Tag className="w-5 h-5 text-cyan-400" />
            <span>Discount Coupons & Promotions</span>
          </h1>
          <p className="text-xs text-slate-400">Configure promotional discount codes with strict backend validation</p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCode('');
            setDescription('');
            setShowModal(true);
          }}
          className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow"
        >
          <Plus className="w-4 h-4" />
          <span>Create Coupon</span>
        </button>
      </div>

      <div className="glass-card rounded-2xl border border-dark-border p-6 overflow-x-auto">
        {loading ? (
          <p className="text-xs text-slate-400 py-10 text-center">Loading coupons...</p>
        ) : coupons.length === 0 ? (
          <p className="text-xs text-slate-400 py-10 text-center">No active coupons found.</p>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-dark-border/80 text-slate-400">
                <th className="pb-3 font-semibold">Code</th>
                <th className="pb-3 font-semibold">Type</th>
                <th className="pb-3 font-semibold">Discount</th>
                <th className="pb-3 font-semibold">Min Spend</th>
                <th className="pb-3 font-semibold">Max Cap</th>
                <th className="pb-3 font-semibold">Usage</th>
                <th className="pb-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/40">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-slate-800/30">
                  <td className="py-3 font-mono font-bold text-cyan-400">{c.code}</td>
                  <td className="py-3 capitalize text-slate-300">{c.discount_type}</td>
                  <td className="py-3 font-bold text-emerald-400">
                    {c.discount_type === 'percentage' ? `${c.discount_value}%` : `$${c.discount_value}`}
                  </td>
                  <td className="py-3 text-slate-300">${c.minimum_amount || 0}</td>
                  <td className="py-3 text-slate-300">{c.maximum_discount ? `$${c.maximum_discount}` : 'None'}</td>
                  <td className="py-3 text-slate-400">{c.usage_count || 0} / {c.usage_limit || '∞'}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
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

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-card max-w-md w-full p-6 rounded-3xl border border-dark-border space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-dark-border">
              <h3 className="text-base font-bold text-white">Create Promo Coupon</h3>
              <button type="button" onClick={() => setShowModal(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCoupon} className="space-y-3.5 text-xs">
              <div>
                <label className="text-slate-300 font-semibold block mb-1">Coupon Code *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. FLASH50"
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border uppercase font-mono text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Discount Type</label>
                  <select
                    value={discountType}
                    onChange={(e) => setDiscountType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="fixed">Fixed Amount ($)</option>
                    <option value="percentage">Percentage (%)</option>
                  </select>
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Discount Value *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={discountValue}
                    onChange={(e) => setDiscountValue(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Min Spend ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={minimumAmount}
                    onChange={(e) => setMinimumAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="text-slate-300 font-semibold block mb-1">Max Cap ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={maximumDiscount}
                    onChange={(e) => setMaximumDiscount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="text-slate-300 font-semibold block mb-1">Total Usage Limit</label>
                <input
                  type="number"
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex gap-2 pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                >
                  {saving ? 'Creating...' : 'Save Coupon'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-white text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
