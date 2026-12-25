import React, { useState, useEffect, useMemo, useRef } from 'react';
import { isStorePackage } from '../../services/catalog';
import api from '../../services/api';
import { GameThumb } from '../../components/GameThumb';
import { formatUSD } from '../../utils/formatters';
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  Copy,
  X,
  Layers,
  Zap,
  Search,
  CheckCircle2,
  Tag,
  Diamond,
  Flame,
  Crown,
  Ticket,
  Box,
  Image as ImageIcon,
  Check,
  Eye,
  EyeOff,
  Filter,
  ArrowUpDown,
  RefreshCw,
  Percent,
  Sliders,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import { PackageArt } from '../../components/GameIcons';

function providerTitle(item, slug) {
  const name = String(item.name || item.product_name || item.product_code);
  const unit = {roblox:'Robux', 'honor-of-kings':'Tokens', 'mobile-legends':'Diamonds',
    'magic-chest-gogo':'Diamonds', 'free-fire-kh':'Diamonds', 'free-fire-global':'Diamonds'}[slug];
  return unit && /^\d+$/.test(name) ? name + ' ' + unit : name;
}

function SellingPrice({ pkg, onSaved }) {
  const [value, setValue] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (value === null) return (
    <button type="button" aria-label={'Edit selling price for ' + pkg.name}
      onClick={() => { setValue(Number(pkg.price).toFixed(2)); setError(''); }}
      className="inline-flex items-center gap-1 font-bold text-cyan-300 hover:underline">
      {formatUSD(pkg.price)} <Edit2 size={12} />
    </button>
  );
  async function save(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    try {
      const {data} = await api.put('/packages/' + pkg.id, { price: Number(value) });
      onSaved(data.data.package);
      setValue(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save price.');
    } finally { setBusy(false); }
  }
  return (
    <form onSubmit={save} className="flex flex-wrap justify-end items-center gap-1 text-xs">
      <input aria-label="Selling price in USD" type="number" required min="0.01" step="0.01" autoFocus
        className="w-20 rounded border border-slate-600 bg-slate-900 p-1 text-white"
        value={value} onChange={e => setValue(e.target.value)} />
      <button type="submit" disabled={busy} className="rounded bg-cyan-400 p-1 text-slate-950">Save</button>
      <button type="button" disabled={busy} aria-label="Cancel price change" onClick={() => setValue(null)}><X size={16} /></button>
      {error && <span role="alert" className="w-full text-rose-300">{error}</span>}
    </form>
  );
}

export const AdminPackagesPage = () => {
  const latestRequest = useRef(0);
  const [loadError, setLoadError] = useState('');
  const [games, setGames] = useState([]);
  const [selectedGameId, setSelectedGameId] = useState('');
  const [packages, setPackages] = useState([]);
  const updatePrice = saved => setPackages(rows => rows.map(row => row.id === saved.id ? saved : row));
  const [searchQuery, setSearchQuery] = useState('');
  const [sectionFilter, setSectionFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPkg, setEditingPkg] = useState(null);

  // Selection for bulk actions
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkActionOpen, setBulkActionOpen] = useState(false);
  const [priceMultiplier, setPriceMultiplier] = useState('1.10'); // +10%

  const [foxBalance, setFoxBalance] = useState(null);
  // Provider Sync Modal state
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false);
  const [providerProducts, setProviderProducts] = useState([]);
  const [syncMarkup, setSyncMarkup] = useState('15'); // 15% profit margin
  const [selectedProviderSkus, setSelectedProviderSkus] = useState([]);

  // Form State
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [providerProductCode, setProviderProductCode] = useState('');
  const [section, setSection] = useState('BEST SELLING');
  const [price, setPrice] = useState('');
  const [comparePrice, setComparePrice] = useState('');
  const [diamondCount, setDiamondCount] = useState('');
  const [bonusCount, setBonusCount] = useState('');
  const [iconType, setIconType] = useState('diamond');
  const [imageUrl, setImageUrl] = useState('');
  const [stockType, setStockType] = useState('unlimited');
  const [stockQuantity, setStockQuantity] = useState('9999');
  const [autoDelivery, setAutoDelivery] = useState(true);
  const [badge, setBadge] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [status, setStatus] = useState('active');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/games/admin/all').then((res) => {
      const gList = res.data?.data?.games || [];
      setGames(gList);
      if (gList.length > 0) setSelectedGameId(gList[0].id);
      else { setLoading(false); setLoadError('Add a game before creating a package.'); }
    }).catch(err => {
      setLoading(false);
      setLoadError(err.response?.data?.message || 'Could not load games.');
    });
  }, []);

  const fetchPackages = (gameId) => {
    if (!gameId) return;
    setLoading(true);
    const request = ++latestRequest.current;
    setLoadError('');
    // Request with ?all=true so inactive items are visible and manageable
    api.get(`/packages/game/${gameId}?all=true`)
      .then((res) => {
        if (request !== latestRequest.current) return;
        setPackages(res.data?.data?.packages || []);
        setSelectedIds([]);
      })
      .catch(err => {
        if (request !== latestRequest.current) return;
        setPackages([]);
        setLoadError(err.response?.data?.message || 'Could not load packages.');
      })
      .finally(() => { if (request === latestRequest.current) setLoading(false); });
  };

  useEffect(() => {
    if (selectedGameId) fetchPackages(selectedGameId);
  }, [selectedGameId]);

  const selectedGame = useMemo(() => {
    return games.find(g => g.id === selectedGameId);
  }, [games, selectedGameId]);

  const existingCodes = useMemo(() => new Set(packages.map(p => p.provider_product_code).filter(Boolean)), [packages]);
  const missingProducts = providerProducts.filter(p => !existingCodes.has(p.product_code));
  const [catalogError, setCatalogError] = useState('');
  const [formError, setFormError] = useState('');
  const [uploading, setUploading] = useState(false);
  const voucher = ['digital_code', 'voucher'].includes(stockType);

  useEffect(() => {
    if (!showModal || !selectedGameId || voucher) return;
    let active = true;
    setProviderProducts([]);
    setCatalogError('');
    setSyncLoading(true);
    api.post('/packages/sync-provider', { game_id: selectedGameId })
      .then(res => { if (active) setProviderProducts(res.data.data.products); })
      .catch(err => { if (active) setCatalogError(err.response?.data?.message || 'Cannot load TopupFox products.'); })
      .finally(() => { if (active) setSyncLoading(false); });
    return () => { active = false; };
  }, [showModal, selectedGameId, voucher]);

  const filteredPackages = useMemo(() => {
    let result = packages;
    if (sectionFilter !== 'ALL') {
      result = result.filter(p => (p.section || 'BEST SELLING').toUpperCase() === sectionFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.name.toLowerCase().includes(q) ||
        (p.sku && p.sku.toLowerCase().includes(q)) ||
        (p.provider_product_code && p.provider_product_code.toLowerCase().includes(q)) ||
        (p.badge && p.badge.toLowerCase().includes(q))
      );
    }
    return result;
  }, [packages, searchQuery, sectionFilter]);

  // Statistics Summary
  const stats = useMemo(() => {
    const total = packages.length;
    const active = packages.filter(p => p.status === 'active' || !p.status).length;
    const autoCount = packages.filter(p => p.auto_delivery !== false).length;
    const avgPrice = total > 0 ? (packages.reduce((acc, p) => acc + (Number(p.price) || 0), 0) / total).toFixed(2) : '0.00';
    return { total, active, autoCount, avgPrice };
  }, [packages]);

  // Selection handlers
  const handleSelectAll = () => {
    if (selectedIds.length === filteredPackages.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredPackages.map(p => p.id));
    }
  };

  const toggleSelectOne = (id) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const openCreateModal = () => {
    setEditingPkg(null);
    setName('');
    setSku(`SKU-${Date.now()}`);
    setProviderProductCode('');
    setSection('BEST SELLING');
    setPrice('');
    setComparePrice('');
    setDiamondCount('');
    setBonusCount('0');
    setIconType('diamond');
    setImageUrl('');
    setStockType('unlimited');
    setStockQuantity('9999');
    setAutoDelivery(true);
    setBadge('POPULAR');
    setDescription('');
    setSortOrder(String(packages.length + 1));
    setStatus('active');
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (pkg) => {
    setEditingPkg(pkg);
    setName(pkg.name);
    setSku(pkg.sku || '');
    setProviderProductCode(pkg.provider_product_code || '');
    setSection(pkg.section || 'BEST SELLING');
    setPrice(String(pkg.price));
    setComparePrice(pkg.compare_price ? String(pkg.compare_price) : '');
    setDiamondCount(pkg.diamond_count ? String(pkg.diamond_count) : '');
    setBonusCount(pkg.bonus_count ? String(pkg.bonus_count) : '');
    setIconType(pkg.icon_type || 'diamond');
    setImageUrl(pkg.image_url || '');
    setStockType(pkg.stock_type || 'unlimited');
    setStockQuantity(String(pkg.stock_quantity ?? 9999));
    setAutoDelivery(pkg.auto_delivery !== false);
    setBadge(pkg.badge || '');
    setDescription(pkg.description || '');
    setSortOrder(String(pkg.sort_order || 0));
    setStatus(pkg.status || 'active');
    setFormError('');
    setShowModal(true);
  };

  const handleDuplicatePackage = (pkg) => {
    setEditingPkg(null);
    setName(`${pkg.name} (Copy)`);
    setSku(`SKU-${Date.now()}`);
    setProviderProductCode(pkg.provider_product_code || '');
    setSection(pkg.section || 'BEST SELLING');
    setPrice(String(pkg.price));
    setComparePrice(pkg.compare_price ? String(pkg.compare_price) : '');
    setDiamondCount(pkg.diamond_count ? String(pkg.diamond_count) : '');
    setBonusCount(pkg.bonus_count ? String(pkg.bonus_count) : '');
    setIconType(pkg.icon_type || 'diamond');
    setImageUrl(pkg.image_url || '');
    setStockType(pkg.stock_type || 'unlimited');
    setStockQuantity(String(pkg.stock_quantity ?? 9999));
    setAutoDelivery(pkg.auto_delivery !== false);
    setBadge(pkg.badge || '');
    setDescription(pkg.description || '');
    setSortOrder(String((pkg.sort_order || 0) + 1));
    setStatus('active');
    setFormError('');
    setShowModal(true);
  };

  const selectProduct = code => {
    const item = providerProducts.find(p => p.product_code === code);
    setProviderProductCode(code);
    setFormError('');
    if (!item) return;
    const robux = /^roblox_send_(\d+)$/.exec(code);
    setName(providerTitle(item,selectedGame?.slug));
    if (robux) setDiamondCount(robux[1]);
    if (!editingPkg) {
      setPrice((Number(item.price) * (1 + Number(syncMarkup) / 100)).toFixed(2));
      if (!robux) setDiamondCount(item.name.match(/(\d+)\s*diamonds?/i)?.[1] || '');
    }
  };

  // Provider Sync Functions
  const handleOpenSyncModal = async () => {
    setShowSyncModal(true);
    setFoxBalance(null);
    api.get('/games/provider/balance').then(res => setFoxBalance(res.data.balance)).catch(() => {});
    setSyncLoading(true);
    setProviderProducts([]);
    setSelectedProviderSkus([]);
    try {
      const res = await api.post('/packages/sync-provider', {
        game_id: selectedGameId
      });
      if (res.data?.data?.products) {
        setProviderProducts(res.data.data.products);
        setSelectedProviderSkus([]);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Could not fetch products from provider gateway');
    } finally {
      setSyncLoading(false);
    }
  };

  const handleImportSelectedProviderProducts = async () => {
    const selected = missingProducts.filter(p =>
      selectedProviderSkus.includes(p.product_code || p.code || p.sku || p.name)
    );
    if (selected.length === 0) {
      alert('Please select at least one provider product');
      return;
    }

    const markup = 1 + (Number(syncMarkup || 0) / 100);
    const convertedPackages = selected.map((p, index) => {
      const baseCost = Number(p.price || p.cost);
      const sellPrice = (baseCost * markup).toFixed(2);
      const title = providerTitle(p, selectedGame?.slug);
      const numMatch = title.match(/^(\d+) (?:diamonds?|robux)$/i);
      const diamondVal = numMatch ? parseInt(numMatch[1], 10) : null;

      return {
        name: title,
        price: sellPrice,
        image_url: ['telegram','honor-of-kings'].includes(selectedGame?.slug) ? selectedGame.logo : null,
        provider_product_code: p.product_code || p.code || p.sku,
        sku: `SKU-${p.product_code || p.code || index}-${Date.now().toString().slice(-4)}`,
        section: index < 3 ? 'BEST SELLING' : 'GENERAL',
        icon_type: diamondVal && diamondVal > 500 ? 'chest' : 'diamond',
        diamond_count: diamondVal,
        badge: index === 0 ? 'POPULAR' : index === 1 ? 'HOT' : null,
        auto_delivery: true,
        stock_type: 'unlimited',
        sort_order: packages.length + index + 1
      };
    });

    try {
      setLoading(true);
      setShowSyncModal(false);
      await api.post('/packages/batch', {
        game_id: selectedGameId,
        fromProvider: true,
        packages: convertedPackages
      });
      setSearchQuery('');
      setSectionFilter('ALL');
      fetchPackages(selectedGameId);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to import provider products');
    } finally {
      setLoading(false);
    }
  };

  // Bulk Actions
  const handleBulkStatus = async (newStatus) => {
    if (selectedIds.length === 0) return;
    try {
      await api.put('/packages/bulk-status', {
        ids: selectedIds,
        status: newStatus
      });
      fetchPackages(selectedGameId);
    } catch (err) {
      alert(err.response?.data?.message || 'Bulk status update failed');
    }
  };

  const handleBulkPrice = async () => {
    if (selectedIds.length === 0) return;
    const mult = Number(priceMultiplier);
    if (isNaN(mult) || mult <= 0) {
      alert('Invalid multiplier');
      return;
    }
    try {
      await api.put('/packages/bulk-price', {
        ids: selectedIds,
        multiplier: mult
      });
      setBulkActionOpen(false);
      fetchPackages(selectedGameId);
    } catch (err) {
      fetchPackages(selectedGameId);
      alert(err.response?.data?.message || 'Bulk price adjustment failed');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} diamond packages?`)) return;
    try {
      for (const id of selectedIds) {
        await api.delete(`/packages/${id}`);
      }
      fetchPackages(selectedGameId);
    } catch (err) {
      alert('Bulk delete failed');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert('Image file size must be under 10MB');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('image', file);
      setUploading(true);
      setFormError('');
      const res = await api.post('/upload/game-image', formData);
      setImageUrl(res.data.data.url);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Image upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleToggleStatus = async (pkg) => {
    const newStatus = pkg.status === 'active' || !pkg.status ? 'inactive' : 'active';
    try {
      await api.put(`/packages/${pkg.id}`, { status: newStatus });
      fetchPackages(selectedGameId);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  const handleSavePackage = async (e) => {
    e.preventDefault();
    if (saving || uploading) return;
    setFormError('');
    setSaving(true);
    try {
      const payload = {
        game_id: selectedGameId,
        name,
        sku,
        provider_product_code: voucher ? null : providerProductCode.trim() || null,
        section: section || 'BEST SELLING',
        price: Number(price),
        compare_price: comparePrice ? Number(comparePrice) : null,
        diamond_count: diamondCount ? Number(diamondCount) : null,
        bonus_count: bonusCount ? Number(bonusCount) : null,
        icon_type: iconType || 'diamond',
        image_url: imageUrl.trim() || null,
        currency: 'USD',
        stock_type: stockType,
        stock_quantity: parseInt(stockQuantity || 9999, 10),
        auto_delivery: autoDelivery,
        badge: badge || null,
        description: description || null,
        sort_order: parseInt(sortOrder || 0, 10),
        status: status || 'active'
      };

      if (editingPkg) {
        await api.put(`/packages/${editingPkg.id}`, payload);
      } else {
        await api.post('/packages', payload);
      }
      setShowModal(false);
      setSectionFilter('ALL');
      setSearchQuery('');
      fetchPackages(selectedGameId);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save package');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePackage = async (id) => {
    if (!window.confirm('Are you sure you want to delete this diamond package?')) return;
    try {
      await api.delete(`/packages/${id}`);
      fetchPackages(selectedGameId);
    } catch (err) {
      alert('Delete failed');
    }
  };


  return (
    <div className="space-y-6 animate-fade-in-up">
      
      {/* 1. Header with Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <Diamond className="w-6 h-6 text-cyan-400 drop-shadow-[0_0_10px_rgba(6,182,212,0.6)]" />
            <span className="tracking-tight">Diamond Products & Packages</span>
          </h1>
          <p className="text-xs text-slate-300 font-medium mt-0.5">
            Full diamond catalog management, live provider SKU sync (<code className="text-cyan-400 font-mono">TopupFox</code>), and storefront pricing
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleOpenSyncModal}
            disabled={!selectedGameId}
            className="px-3.5 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/40 font-bold text-xs flex items-center gap-2 transition-all shadow-sm cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5 text-purple-400" />
            <span>Sync Provider SKUs</span>
          </button>



          <button
            type="button"
            disabled={!selectedGameId}
            onClick={openCreateModal}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/25 transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add Package</span>
          </button>
        </div>
      </div>

      {loadError && <p role="alert" className="text-rose-300">{loadError}</p>}
      {/* 2. KPI Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-2xl bg-dark-card/90 border border-dark-border flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Tiers</div>
            <div className="text-base font-black text-white">{stats.total}</div>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-dark-card/90 border border-dark-border flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active on Store</div>
            <div className="text-base font-black text-white">{stats.active}</div>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-dark-card/90 border border-dark-border flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 font-bold">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Auto-Delivery</div>
            <div className="text-base font-black text-white">{stats.autoCount} / {stats.total}</div>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-dark-card/90 border border-dark-border flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 font-bold">
            <Tag className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Average Price</div>
            <div className="text-base font-black text-white">${stats.avgPrice}</div>
          </div>
        </div>
      </div>

      {/* 3. Game Selector Tabs & Controls */}
      <div className="space-y-3 bg-dark-bg/80 p-4 rounded-2xl border border-dark-border">
        
        {/* Game Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
          {games.map((g) => (
            <button
              key={g.id}
              onClick={() => { setSelectedGameId(g.id); setSearchQuery(''); setSectionFilter('ALL'); }}
              className={`px-4 py-2 rounded-xl text-xs font-black whitespace-nowrap transition-all flex items-center gap-2 cursor-pointer ${
                selectedGameId === g.id
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 ring-2 ring-cyan-400'
                  : 'bg-dark-card text-slate-200 hover:text-white hover:bg-slate-800 border border-dark-border'
              }`}
            >
              {g.country_flag && <span>{g.country_flag}</span>}
              <GameThumb game={g} className="w-6 h-6" rounded="rounded-md" />
              <span>{g.name}</span>
            </button>
          ))}
        </div>

        {/* Section Filter & Search & View Toggle */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-dark-border/50">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {['ALL', 'BEST SELLING', 'GENERAL', 'RECOMMEND'].map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setSectionFilter(sec)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                  sectionFilter === sec
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                    : 'bg-dark-card text-slate-400 hover:text-white border border-transparent'
                }`}
              >
                {sec === 'ALL' ? 'All Sections' : sec}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search name, code, sku..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-dark-card border border-dark-border text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <button
              onClick={() => setViewMode(viewMode === 'cards' ? 'table' : 'cards')}
              className="p-2 rounded-xl bg-dark-card border border-dark-border text-slate-300 hover:text-white text-xs font-bold shrink-0"
              title="Toggle View Mode"
            >
              {viewMode === 'cards' ? 'Table View' : 'Card View'}
            </button>
          </div>
        </div>

        {/* Bulk Action Bar (Visible when items selected) */}
        {selectedIds.length > 0 && (
          <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/40 flex flex-wrap items-center justify-between gap-3 animate-fade-in">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-cyan-500 text-slate-950 font-black text-xs">
                {selectedIds.length} Selected
              </span>
              <button
                onClick={handleSelectAll}
                className="text-xs text-cyan-300 hover:underline font-semibold"
              >
                {selectedIds.length === filteredPackages.length ? 'Deselect All' : 'Select All'}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleBulkStatus('active')}
                className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold"
              >
                Set Active
              </button>
              <button
                onClick={() => handleBulkStatus('inactive')}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
              >
                Set Inactive
              </button>

              <div className="relative">
                <button
                  onClick={() => setBulkActionOpen(!bulkActionOpen)}
                  className="px-3 py-1.5 rounded-lg bg-purple-500/20 hover:bg-purple-500/30 text-purple-300 border border-purple-500/40 text-xs font-bold flex items-center gap-1.5"
                >
                  <Percent className="w-3 h-3" />
                  <span>Adjust Price</span>
                </button>

                {bulkActionOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 p-3 rounded-xl bg-[#0e1422] border border-dark-border shadow-2xl z-20 space-y-2.5">
                    <div className="text-xs font-bold text-white">Price Multiplier</div>
                    <div className="flex gap-1.5">
                      {['1.05', '1.10', '1.15', '0.90'].map(m => (
                        <button
                          key={m}
                          onClick={() => setPriceMultiplier(m)}
                          className={`px-2 py-1 rounded text-[11px] font-bold ${
                            priceMultiplier === m ? 'bg-cyan-500 text-slate-950' : 'bg-dark-card text-slate-300'
                          }`}
                        >
                          {m === '1.05' ? '+5%' : m === '1.10' ? '+10%' : m === '1.15' ? '+15%' : '-10%'}
                        </button>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        step="0.01"
                        value={priceMultiplier}
                        onChange={(e) => setPriceMultiplier(e.target.value)}
                        className="w-24 px-2 py-1 rounded bg-dark-bg border border-dark-border text-xs text-white"
                      />
                      <button
                        onClick={handleBulkPrice}
                        className="flex-1 py-1 rounded bg-cyan-500 text-slate-950 font-bold text-xs"
                      >
                        Apply
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={handleBulkDelete}
                className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-bold"
              >
                Delete Selected
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 4. Diamond Packages Grid / Table */}
      {loading ? (
        <div className="py-20 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filteredPackages.length === 0 ? (
        <div className="py-16 text-center bg-dark-card/50 rounded-2xl border border-dark-border p-6 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mx-auto">
            <Diamond className="w-7 h-7" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">No Diamond Packages Found</h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
              Add a package or import available products from TopupFox.
            </p>
          </div>
          <div className="flex justify-center gap-3">
            <button
              onClick={handleOpenSyncModal}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
            >
              Sync Provider SKUs
            </button>
            <button
              disabled={!selectedGameId}
              onClick={openCreateModal}
              className="px-4 py-2 rounded-xl bg-dark-card border border-dark-border text-white text-xs font-bold"
            >
              Create Diamond Tier
            </button>
          </div>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredPackages.map((pkg) => {
            const isSelected = selectedIds.includes(pkg.id);
            const isActive = pkg.status === 'active' || !pkg.status;

            return (
              <div
                key={pkg.id}
                className={`relative rounded-2xl p-4 transition-all duration-200 border flex flex-col justify-between ${
                  isSelected
                    ? 'bg-cyan-950/30 border-cyan-400 ring-2 ring-cyan-400/40 shadow-lg shadow-cyan-500/10'
                    : isActive
                    ? 'bg-[#0d121f] border-dark-border hover:border-slate-600 hover:-translate-y-0.5'
                    : 'bg-[#080b12] border-dark-border/40 opacity-60'
                }`}
              >
                {/* Top Badge & Checkbox */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => toggleSelectOne(pkg.id)}
                      className="w-4 h-4 rounded accent-cyan-400 cursor-pointer"
                    />
                    {pkg.badge && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-black tracking-wide uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30">
                        {pkg.badge}
                      </span>
                    )}
                  </div>

                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                    pkg.section === 'BEST SELLING'
                      ? 'bg-cyan-500/15 text-cyan-300'
                      : pkg.section === 'RECOMMEND'
                      ? 'bg-purple-500/15 text-purple-300'
                      : 'bg-slate-800 text-slate-300'
                  }`}>
                    {pkg.section || 'BEST SELLING'}
                  </span>
                </div>

                {/* Main Body */}
                <div className="flex items-center gap-3.5 mb-4">
                  <div className="w-12 h-12 rounded-xl bg-dark-bg/80 border border-dark-border/60 flex items-center justify-center shrink-0 shadow-inner">
                    <PackageArt pkg={pkg} gameSlug={selectedGame?.slug} className="w-9 h-9" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold text-white text-sm truncate">{pkg.name}</div>
                    {!isStorePackage({...pkg,status:'active'}) && <span className="text-xs text-amber-300">Needs product mapping</span>}
                    <div className="text-[11px] font-mono text-cyan-400 truncate mt-0.5">
                      {pkg.provider_product_code || pkg.sku || 'UNMAPPED'}
                    </div>
                  </div>
                </div>

                {/* Pricing & Diamond Count Details */}
                <div className="p-2.5 rounded-xl bg-[#090d16] border border-dark-border/40 space-y-1.5 mb-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400 text-[11px]">Selling Price:</span>
                    <SellingPrice pkg={pkg} onSaved={updatePrice} />
                  </div>
                  {pkg.compare_price && (
                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Original Price:</span>
                      <span className="line-through">{formatUSD(pkg.compare_price)}</span>
                    </div>
                  )}
                  {pkg.diamond_count && (
                    <div className="flex items-center justify-between text-[11px] text-cyan-300">
                      <span>Diamonds:</span>
                      <span className="font-bold">{pkg.diamond_count} {pkg.bonus_count ? `(+${pkg.bonus_count})` : ''}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-dark-border/40">
                    <span>Fulfillment:</span>
                    <span className={pkg.auto_delivery !== false ? 'text-amber-300 font-semibold flex items-center gap-1' : 'text-slate-400'}>
                      {pkg.auto_delivery !== false && <Zap className="w-3 h-3" />}
                      {pkg.auto_delivery !== false ? 'Instant Auto' : 'Manual'}
                    </span>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-dark-border/40">
                  <button
                    onClick={() => handleToggleStatus(pkg)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                    }`}
                  >
                    {isActive ? '● Live' : '○ Inactive'}
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDuplicatePackage(pkg)}
                      title="Duplicate"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => openEditModal(pkg)}
                      title="Edit"
                      className="p-1.5 rounded-lg text-cyan-400 hover:bg-cyan-500/10"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeletePackage(pkg.id)}
                      title="Delete"
                      className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="overflow-x-auto rounded-2xl border border-dark-border bg-dark-card/90">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#090d16] text-slate-400 font-bold border-b border-dark-border">
              <tr>
                <th className="p-3.5 w-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === filteredPackages.length && filteredPackages.length > 0}
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded accent-cyan-400 cursor-pointer"
                  />
                </th>
                <th className="p-3.5">Product / Tier</th>
                <th className="p-3.5">Provider Code</th>
                <th className="p-3.5">Section</th>
                <th className="p-3.5">Diamonds</th>
                <th className="p-3.5">Price (USD)</th>
                <th className="p-3.5">Delivery</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-dark-border/50">
              {filteredPackages.map((pkg) => {
                const isSelected = selectedIds.includes(pkg.id);
                const isActive = pkg.status === 'active' || !pkg.status;

                return (
                  <tr key={pkg.id} className={isSelected ? 'bg-cyan-950/20' : 'hover:bg-slate-800/40'}>
                    <td className="p-3.5">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelectOne(pkg.id)}
                        className="w-4 h-4 rounded accent-cyan-400 cursor-pointer"
                      />
                    </td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-dark-bg flex items-center justify-center shrink-0">
                          <PackageArt pkg={pkg} gameSlug={selectedGame?.slug} className="w-9 h-9" />
                        </div>
                        <div>
                          <div className="font-bold text-white">{pkg.name}</div>
                          <div className="text-[10px] text-slate-400">{pkg.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 font-mono text-cyan-400 text-[11px]">
                      {isStorePackage({...pkg,status:'active'}) ? pkg.provider_product_code || 'Voucher' : 'Needs product mapping'}
                    </td>
                    <td className="p-3.5 text-[11px] font-semibold text-slate-300">
                      {pkg.section || 'BEST SELLING'}
                    </td>
                    <td className="p-3.5 font-bold text-cyan-300">
                      {pkg.diamond_count ? `${pkg.diamond_count}${pkg.bonus_count ? ` (+${pkg.bonus_count})` : ''}` : '-'}
                    </td>
                    <td className="p-3.5 font-black text-white">
                      <SellingPrice pkg={pkg} onSaved={updatePrice} />
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        pkg.auto_delivery !== false ? 'bg-amber-500/15 text-amber-300' : 'bg-slate-800 text-slate-400'
                      }`}>
                        {pkg.auto_delivery !== false ? 'Auto' : 'Manual'}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <button
                        onClick={() => handleToggleStatus(pkg)}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isActive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-800 text-slate-400'
                        }`}
                      >
                        {isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleDuplicatePackage(pkg)}
                          className="p-1 rounded text-slate-400 hover:text-white"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => openEditModal(pkg)}
                          className="p-1 rounded text-cyan-400 hover:bg-cyan-500/10"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeletePackage(pkg.id)}
                          className="p-1 rounded text-rose-400 hover:bg-rose-500/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* 5. Provider SKUs Sync Modal */}
      {showSyncModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-2xl rounded-2xl border border-purple-500/40 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-dark-border">
              <div className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-black text-white">TopupFox catalog</h3>
              </div>
              <button onClick={() => setShowSyncModal(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300">
              Fetched directly from <code className="text-cyan-400 font-mono">TopupFox</code> for {selectedGame?.name}. Select products to import. Existing packages and prices are preserved.
            </p>

            {Number.isFinite(foxBalance) && <p className="text-xs font-semibold text-cyan-300">Reseller balance USD {foxBalance.toFixed(2)}</p>}

            {/* Markup profit setting */}
            <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-500/30 flex items-center justify-between">
              <div className="text-xs">
                <span className="font-bold text-white block">Profit Margin Markup:</span>
                <span className="text-[11px] text-purple-300">Automatically adjust selling price over provider cost</span>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  value={syncMarkup}
                  onChange={(e) => setSyncMarkup(e.target.value)}
                  className="w-16 px-2 py-1 rounded-lg bg-dark-bg border border-purple-500/50 text-white font-bold text-xs text-center"
                />
                <span className="text-xs text-purple-300 font-bold">%</span>
              </div>
            </div>

            {syncLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-3">
                <div className="w-8 h-8 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-slate-400">Connecting to upstream provider API...</span>
              </div>
            ) : providerProducts.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No available TopupFox products. Check the game mapping and API configuration.
              </div>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                {missingProducts.length === 0 && <p className="py-4 text-center text-sm">All available products are already in this game.</p>}
                {missingProducts.length > 0 && <button type="button" className="text-xs text-cyan-300 font-bold"
                  onClick={() => setSelectedProviderSkus(selectedProviderSkus.length === missingProducts.length ? [] : missingProducts.map(p => p.product_code))}>
                  {selectedProviderSkus.length === missingProducts.length ? 'Clear selection' : 'Select all missing products'}
                </button>}
                {missingProducts.map((p, idx) => {
                  const skuCode = p.product_code || p.code || p.sku || p.name;
                  const isChecked = selectedProviderSkus.includes(skuCode);
                  return (
                    <label
                      key={idx}
                      className={`flex items-center justify-between p-3 rounded-xl border text-xs cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-purple-950/40 border-purple-500/50 text-white'
                          : 'bg-dark-bg border-dark-border text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            if (e.target.checked) setSelectedProviderSkus(prev => [...prev, skuCode]);
                            else setSelectedProviderSkus(prev => prev.filter(k => k !== skuCode));
                          }}
                          className="w-4 h-4 rounded accent-purple-400 cursor-pointer"
                        />
                        <div>
                          <div className="font-bold text-white">{providerTitle(p,selectedGame?.slug)}</div>
                          <div className="text-[10px] font-mono text-purple-300">{skuCode}</div>
                        </div>
                      </div>
                      <div className="font-bold text-emerald-400">
                        ${p.price || p.cost || '0.00'}
                      </div>
                    </label>
                  );
                })}
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-dark-border">
              <span className="text-xs text-slate-400">
                {selectedProviderSkus.length} of {missingProducts.length} new items selected
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowSyncModal(false)}
                  className="px-4 py-2 rounded-xl bg-dark-bg text-slate-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImportSelectedProviderProducts}
                  disabled={selectedProviderSkus.length === 0}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black shadow-lg shadow-purple-600/30 disabled:opacity-50"
                >
                  Import packages
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* 6. Create / Edit Diamond Package Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div role="dialog" aria-label="Package editor" className="glass-card w-full max-w-2xl rounded-2xl border border-cyan-500/40 p-4 sm:p-6 space-y-5 max-h-[90dvh] overflow-y-auto">
            
            <div className="flex items-center justify-between pb-3 border-b border-dark-border">
              <div className="flex items-center gap-2">
                <Diamond className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-black text-white">
                  {editingPkg ? 'Edit Package' : 'Add Package'}
                </h3>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSavePackage} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {!voucher && <div className="sm:col-span-2">
                  <label htmlFor="fox-item" className="block font-bold text-white mb-1">TopupFox product · {selectedGame?.name}</label>
                  <select id="fox-item" className="w-full rounded-xl bg-dark-bg border border-dark-border p-3 text-white"
                    disabled={syncLoading} value={providerProducts.some(p => p.product_code === providerProductCode) ? providerProductCode : ''}
                    onChange={e => selectProduct(e.target.value)}>
                    <option value="">{syncLoading ? 'Loading products…' : 'Choose a product or enter its code below'}</option>
                    {providerProducts.map(p => <option key={p.product_code} value={p.product_code}>
                      {providerTitle(p,selectedGame?.slug)} · {formatUSD(p.price)} · {p.product_code}
                    </option>)}
                  </select>
                  {editingPkg && !syncLoading && !catalogError && !providerProducts.some(p => p.product_code === providerProductCode) &&
                    <p className="mt-2 text-amber-300">No current product matches this code. Editing the price does not enable delivery.</p>}
                  <p className="mt-1 text-slate-300">{catalogError || (editingPkg ? 'Changing products keeps your selling price.' : 'Selecting a product suggests a price with ' + syncMarkup + '% markup. You can edit it below.')}</p>
                </div>}
                {/* Package Name */}
                <div className="sm:col-span-2">
                  <label className="text-white font-bold block mb-1">Package Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. 100 Diamonds + 10 Bonus, Weekly Pass, 660 UC"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Diamonds & Bonus Count */}
                <div>
                  <label className="text-white font-bold block mb-1">Base Diamond Count</label>
                  <input
                    type="number"
                    placeholder="e.g. 100"
                    value={diamondCount}
                    onChange={(e) => setDiamondCount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-white font-bold block mb-1">Bonus Diamonds (Optional)</label>
                  <input
                    type="number"
                    placeholder="e.g. 10"
                    value={bonusCount}
                    onChange={(e) => setBonusCount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Section & SKU */}
                <div>
                  <label className="text-white font-bold block mb-1">Storefront Section *</label>
                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white font-bold focus:outline-none focus:border-cyan-400"
                  >
                    <option value="BEST SELLING">BEST SELLING (Top Grid)</option>
                    <option value="GENERAL">GENERAL (Main Diamond Tiers)</option>
                    <option value="RECOMMEND">RECOMMEND (Passes & Memberships)</option>
                  </select>
                </div>

                <div>
                  <label className="text-white font-bold block mb-1">SKU / Code *</label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Price & Compare Price */}
                <div>
                  <label className="text-white font-bold block mb-1">Selling Price (USD $) *</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white font-bold focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-white font-bold block mb-1">Compare Price (Crossed Out $)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 1.20"
                    value={comparePrice}
                    onChange={(e) => setComparePrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                {/* Provider Fulfillment Product Code */}
                <div className="sm:col-span-2">
                  <label className="text-white font-bold block mb-1">
                    Provider Fulfillment Product Code (<code className="text-cyan-400 font-mono">TopupFox</code>)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. mlbb_55"
                    disabled={voucher}
                    required={!voucher && status === 'active'}
                    value={providerProductCode}
                    onChange={(e) => setProviderProductCode(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-cyan-300 font-mono text-[11px] focus:outline-none focus:border-cyan-400"
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Use the exact TopupFox item code. Delivery starts after payment confirmation.
                  </span>
                </div>

                {/* Icon Type & Badge */}
                <div>
                  <label className="text-white font-bold block mb-1">Badge Tag</label>
                  <select
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white font-semibold focus:outline-none focus:border-cyan-400"
                  >
                    <option value="">No Badge</option>
                    <option value="HOT">HOT</option>
                    <option value="POPULAR">POPULAR</option>
                    <option value="BEST VALUE">BEST VALUE</option>
                    <option value="100% BONUS">100% BONUS</option>
                    <option value="WEEKLY">WEEKLY</option>
                    <option value="MEGA">MEGA</option>
                    <option value="VIP">VIP</option>
                    <option value="PASS">PASS</option>
                  </select>
                </div>

                <div>
                  <label className="text-white font-bold block mb-1">Fallback Vector Icon</label>
                  <select
                    value={iconType}
                    onChange={(e) => setIconType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white font-semibold focus:outline-none focus:border-cyan-400"
                  >
                    <option value="diamond">💎 Diamond Crystal</option>
                    <option value="chest">📦 Diamond Chest</option>
                    <option value="pass">🎟️ Pass Ticket</option>
                  </select>
                </div>

                {/* Comprehensive Product Artwork & Image System */}
                <div className="sm:col-span-2 space-y-3 p-4 rounded-2xl bg-[#0b101b] border border-cyan-500/20">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ImageIcon className="w-4 h-4 text-cyan-400" />
                      <label className="text-white font-black text-xs">Product Artwork & Image System</label>
                    </div>
                    {imageUrl && (
                      <button
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="text-[11px] font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                        Reset to Vector Art
                      </button>
                    )}
                  </div>

                  {/* Preset Game Icon Gallery */}
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">
                      1-Click Preset Game Image (From Asset Catalog):
                    </span>
                    <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                      {[
                        { label: 'Diamond', src: '/assets/pink-diamond.png' },
                        { label: 'Free Fire', src: '/assets/games/free-fire-kh-sg.webp' },
                        { label: 'MLBB PH', src: '/assets/games/mobile-legends-ph.png' },
                        { label: 'MLBB KH', src: '/assets/games/mobile-legends-pink.webp' },
                        { label: 'PUBG UC', src: '/assets/games/pubg-mobile.png' },
                        { label: 'Roblox', src: '/assets/games/roblox-send.webp' },
                        { label: 'Magic Chest', src: '/assets/games/magic-chest-gogo-s8.webp' }
                      ].map((asset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setImageUrl(asset.src)}
                          className={`p-2 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                            imageUrl === asset.src
                              ? 'bg-cyan-950/60 border-cyan-400 ring-2 ring-cyan-400/40'
                              : 'bg-dark-bg border-dark-border hover:border-slate-600'
                          }`}
                        >
                          <img src={asset.src} alt={asset.label} className="w-8 h-8 object-contain rounded" />
                          <span className="text-[9px] font-bold text-slate-300 truncate w-full text-center">
                            {asset.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Custom URL or Direct Upload */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-dark-border/50">
                    <div>
                      <span className="text-[11px] font-semibold text-slate-300 block mb-1">
                        Option A: Image URL / Web Link
                      </span>
                      <input
                        type="text"
                        placeholder="https://... or /assets/games/..."
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white text-xs focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                    <div>
                      <span className="text-[11px] font-semibold text-slate-300 block mb-1">
                        Option B: Upload Custom File
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp" disabled={uploading}
                        onChange={handleImageUpload}
                        className="w-full text-xs text-slate-400 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-cyan-500 file:text-slate-950 hover:file:bg-cyan-400 cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Live Product Card Preview in Modal */}
                  <div className="pt-2 border-t border-dark-border/50">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 block mb-1.5">
                      Live Customer Card Preview:
                    </span>
                    <div className="max-w-xs mx-auto p-3.5 rounded-xl bg-[#090d16] border border-cyan-500/40 relative overflow-hidden flex items-center justify-between">
                      {badge && (
                        <div className="absolute top-0 right-0 bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 text-[9px] font-black px-2 py-0.5 rounded-bl-lg uppercase tracking-wider">
                          {badge}
                        </div>
                      )}
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-dark-bg border border-cyan-500/30 flex items-center justify-center shrink-0 p-1">
                          <PackageArt pkg={{name, icon_type:iconType, image_url:imageUrl}} gameSlug={selectedGame?.slug} className="w-9 h-9" />
                        </div>
                        <div>
                          <div className="font-black text-white text-xs leading-tight">
                            {name || 'Product Package Name'}
                          </div>
                          <div className="text-[10px] font-bold text-cyan-400">
                            {diamondCount ? `${diamondCount} Diamonds` : section}
                            {bonusCount ? ` (+${bonusCount} Bonus)` : ''}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-black text-white">
                          ${price || '0.00'}
                        </div>
                        {comparePrice && (
                          <div className="text-[10px] text-slate-500 line-through">
                            ${comparePrice}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                </div>

                {/* Stock Mode & Sort Order */}
                <div>
                  <label className="text-white font-bold block mb-1">Stock Mode</label>
                  <select
                    value={stockType}
                    onChange={(e) => setStockType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  >
                    <option value="unlimited">Unlimited (Direct Reload)</option>
                    <option value="digital_code">Digital Voucher Code</option>
                    <option value="quantity">Inventory Quantity</option>
                    <option value="manual_delivery">Manual Fulfillment</option>
                  </select>
                </div>

                <div>
                  <label className="text-white font-bold block mb-1">Sort Order (0 = Top)</label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

              </div>

              {/* Instant Auto Delivery Checkbox */}
              <div className="p-3 rounded-xl bg-dark-bg border border-dark-border flex items-center gap-3">
                <input
                  type="checkbox"
                  id="auto_delivery_toggle"
                  checked={autoDelivery}
                  onChange={(e) => setAutoDelivery(e.target.checked)}
                  className="w-4 h-4 rounded accent-cyan-400 cursor-pointer"
                />
                <label htmlFor="auto_delivery_toggle" className="text-white font-bold cursor-pointer text-xs flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Instant Automated Delivery via Gateway upon Payment</span>
                </label>
              </div>

              <label className="block text-white font-bold">Package status
                <select className="ml-2 rounded-lg p-2 bg-dark-bg" value={status} onChange={e => setStatus(e.target.value)}>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive draft</option>
                </select>
              </label>
              {formError && <p role="alert" className="rounded-lg bg-rose-500/10 text-rose-300 p-3">{formError}</p>}
              {/* Actions */}
              <div className="flex justify-end gap-3 pt-3 border-t border-dark-border">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-dark-bg hover:bg-slate-800 text-slate-300 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="px-6 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black shadow-lg shadow-cyan-500/25 disabled:opacity-50 cursor-pointer"
                >
                  {uploading ? 'Uploading…' : saving ? 'Saving...' : editingPkg ? 'Update Package' : 'Save Package'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
};
