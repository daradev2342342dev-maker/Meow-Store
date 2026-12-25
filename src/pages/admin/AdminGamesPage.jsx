import { GameImagePicker } from '../../components/admin/GameImagePicker';
import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import {
  Gamepad2,
  Plus,
  Edit2,
  Trash2,
  X,
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  Sparkles,
  Layers,
  ExternalLink,
  Search,
  Eye,
  EyeOff,
  Star,
  Flame,
  Check,
  Globe,
  Sliders,
  PlusCircle,
  Trash,
  MoveUp,
  MoveDown,
  Diamond,
  AlertCircle
} from 'lucide-react';

// Official Authentic Real Game Asset Library
export const AVAILABLE_GAME_ICONS = [
  { id: 'mobile-legends', name: 'Mobile Legends (MLBB)', icon: '/assets/games/mobile-legends-pink.webp', banner: '/assets/mlbb-header-banner.jpg', category: 'MOBA', publisher: 'Moonton', flag: '🇰🇭', tag: 'ALLSTAR' },
  { id: 'mobile-legends-ph', name: 'Mobile Legends PH', icon: '/assets/games/mobile-legends-ph.png', banner: '/assets/mlbb-hero-banner.jpg', category: 'MOBA', publisher: 'Moonton', flag: '🇵🇭', tag: 'ALLSTAR' },
  { id: 'free-fire-kh', name: 'Free Fire KH/SG', icon: '/assets/games/free-fire-kh-sg.webp', banner: '/assets/ff-details-banner.jpg', category: 'Battle Royale', publisher: 'Garena', flag: '🇰🇭', tag: 'GARENA' },
  { id: 'pubg-mobile', name: 'PUBG Mobile UC', icon: '/assets/games/pubg-mobile.png', banner: '/assets/banner-ff-genztopup.jpg', category: 'Battle Royale', publisher: 'Level Infinite', flag: '🌐', tag: 'FOR EVERY #1' },
  { id: 'roblox', name: 'Roblox Robux', icon: '/assets/games/roblox-send.webp', banner: '/assets/genztopup-hero.jpg', category: 'Adventure / Sandbox', publisher: 'Roblox Corporation', flag: '🌐', tag: 'ROBUX' },
  { id: 'telegram', name: 'Telegram', icon: '/assets/games/telegram.webp', banner: '/assets/banner-meowstore.jpg', category: 'Social', publisher: 'Telegram', flag: '🌐', tag: '' },
  { id: 'ros-legacy', name: 'ROS LEGACY', icon: '/assets/games/ros-legacy.webp', banner: '/assets/banner-meowstore.jpg', category: 'Battle Royale', publisher: '', flag: '🌐', tag: '' },
  { id: 'magic-chest-gogo', name: 'Magic Chest GoGo', icon: '/assets/games/magic-chest-gogo-s8.webp', banner: '/assets/mlbb-details-banner.jpg', category: 'Strategy / MOBA', publisher: 'Moonton', flag: '🌐', tag: 'S4' },
  { id: 'free-fire-global', name: 'Free Fire Global', icon: '/assets/games/free-fire-global.svg', banner: '/assets/banners/free-fire-global.svg', category: 'Battle Royale', publisher: 'Garena', flag: '🌐', tag: 'GARENA' },
  { id: 'valorant', name: 'Valorant', icon: '/assets/games/valorant.svg', banner: '/assets/banners/valorant.svg', category: 'Tactical Shooter', publisher: 'Riot Games', flag: '🌐', tag: 'VP' },
  { id: 'call-of-duty-mobile', name: 'Call of Duty Mobile', icon: '/assets/games/call-of-duty-mobile.svg', banner: '/assets/banners/call-of-duty-mobile.svg', category: 'Tactical Shooter', publisher: 'Activision', flag: '🌐', tag: 'CP' },
  { id: 'genshin-impact', name: 'Genshin Impact', icon: '/assets/games/genshin-impact.svg', banner: '/assets/banners/genshin-impact.svg', category: 'Action RPG', publisher: 'HoYoverse', flag: '🌐', tag: 'GENESIS' },
  { id: 'honkai-star-rail', name: 'Honkai: Star Rail', icon: '/assets/games/honkai-star-rail.svg', banner: '/assets/banners/honkai-star-rail.svg', category: 'Action RPG', publisher: 'HoYoverse', flag: '🌐', tag: 'STELLAR' },
  { id: 'clash-of-clans', name: 'Clash of Clans', icon: '/assets/games/clash-of-clans.svg', banner: '/assets/banners/clash-of-clans.svg', category: 'Strategy', publisher: 'Supercell', flag: '🌐', tag: 'GEMS' },
  { id: 'clash-royale', name: 'Clash Royale', icon: '/assets/games/clash-royale.svg', banner: '/assets/banners/clash-royale.svg', category: 'Strategy', publisher: 'Supercell', flag: '🌐', tag: 'PASS' },
  { id: 'honor-of-kings', name: 'Honor of Kings', icon: '/assets/games/honor-of-kings.webp', banner: '/assets/banners/honor-of-kings-meow.webp', category: 'MOBA', publisher: 'Level Infinite', flag: '🌐', tag: 'HOK' },
  { id: 'tiktok-coins', name: 'TikTok Coins', icon: '/assets/games/tiktok-coins.svg', banner: '/assets/banners/tiktok-coins.svg', category: 'Social', publisher: 'TikTok', flag: '🌐', tag: 'COINS' },
  { id: 'steam-wallet', name: 'Steam Wallet', icon: '/assets/games/steam-wallet.svg', banner: '/assets/banners/steam-wallet.svg', category: 'Gift Cards', publisher: 'Valve', flag: '🌐', tag: 'GIFT CARD' }
];

const GAME_PRESETS = [
  {
    name: 'Telegram', slug: 'telegram', category: 'Social',
    platform: 'Mobile', publisher: 'Telegram', country_flag: '🌐', server_region: 'Global',
    logo: '/assets/games/telegram.webp', banner: '/assets/banner-meowstore.jpg',
    description: 'Send Stars or Telegram Premium to a Telegram username.',
    account_fields: [
      { name: 'player_id', label: 'TELEGRAM USERNAME', placeholder: '@username', required: true }
    ]
  },
  {
    name: 'ROS LEGACY', slug: 'ros-legacy', category: 'Battle Royale',
    platform: 'Mobile', publisher: '', country_flag: '🌐', server_region: 'Global',
    logo: '/assets/games/ros-legacy.webp', banner: '/assets/banner-meowstore.jpg',
    description: 'Top up ROS LEGACY diamonds with your Player ID and Server ID.',
    account_fields: [
      { name: 'player_id', label: 'PLAYER ID', placeholder: 'Enter Player ID', required: true },
      { name: 'server_id', label: 'SERVER ID', placeholder: 'Server ID', required: true }
    ]
  },
  {
    name: 'Free Fire KH/SG',
    slug: 'free-fire-kh',
    category: 'Battle Royale',
    platform: 'Mobile (Android & iOS)',
    publisher: 'Garena',
    country_flag: '🇰🇭',
    server_region: 'Cambodia',
    event_tag: 'GARENA',
    logo: '/assets/games/free-fire-kh-sg.webp',
    banner: '/assets/ff-details-banner.jpg',
    description: 'Instant Garena Free Fire Diamond reload! Fast, cheapest prices with automatic delivery.',
    account_fields: [
      { name: 'player_id', label: 'USER ID', placeholder: 'Enter Player ID (e.g. 262856740)', required: true }
    ]
  },
  {
    name: 'Mobile Legends',
    slug: 'mobile-legends',
    category: 'MOBA',
    platform: 'Mobile (Android & iOS)',
    publisher: 'Moonton',
    country_flag: '🇰🇭',
    server_region: 'Cambodia',
    event_tag: 'ALLSTAR',
    logo: '/assets/games/mobile-legends-pink.webp',
    banner: '/assets/mlbb-header-banner.jpg',
    description: 'Top up MLBB Diamonds instantly! 100% legal, fast delivery within seconds directly to your MLBB account.',
    account_fields: [
      { name: 'player_id', label: 'USER ID', placeholder: 'Enter User ID (e.g. 12345678)', required: true },
      { name: 'server_id', label: 'ZONE ID', placeholder: 'Enter Zone ID (e.g. 2001)', required: true }
    ]
  },
  {
    name: 'PUBG Mobile',
    slug: 'pubg-mobile',
    category: 'Battle Royale',
    platform: 'Mobile (Android & iOS)',
    publisher: 'Level Infinite',
    country_flag: '🌐',
    server_region: 'Global',
    event_tag: 'FOR EVERY #1',
    logo: '/assets/games/pubg-mobile.png',
    banner: '/assets/banner-ff-genztopup.jpg',
    description: 'Purchase PUBG Mobile UC (Unknown Cash) at official discounted rates.',
    account_fields: [
      { name: 'player_id', label: 'CHARACTER ID', placeholder: 'Enter 10-digit Character ID', required: true }
    ]
  },
  {
    name: 'Roblox',
    slug: 'roblox',
    category: 'Adventure / Sandbox',
    platform: 'Cross-Platform',
    publisher: 'Roblox Corporation',
    country_flag: '🌐',
    server_region: 'Global',
    event_tag: 'ROBUX',
    logo: '/assets/games/roblox-send.webp',
    banner: '/assets/genztopup-hero.jpg',
    description: 'Buy Roblox Robux codes & vouchers. Redeem immediately on your Roblox account.',
    account_fields: [
      { name: 'player_id', label: 'ROBLOX USERNAME', placeholder: 'Enter Roblox account username', required: true }
    ]
  }
];

export const AdminGamesPage = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Form State
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('MOBA');
  const [platform, setPlatform] = useState('Mobile (Android & iOS)');
  const [publisher, setPublisher] = useState('');
  const [countryFlag, setCountryFlag] = useState('🇰🇭');
  const [serverRegion, setServerRegion] = useState('Cambodia');
  const [eventTag, setEventTag] = useState('');
  const [logo, setLogo] = useState('');
  const [banner, setBanner] = useState('');
  const [description, setDescription] = useState('');
  const [featured, setFeatured] = useState(false);
  const [popular, setPopular] = useState(false);
  const [sortOrder, setSortOrder] = useState('1');
  const [saving, setSaving] = useState(false);

  // Account Fields Configuration
  const [accountFields, setAccountFields] = useState([
    { name: 'player_id', label: 'User ID', placeholder: 'Enter Player ID', required: true }
  ]);

  // Image Editor Mode ('logo' | 'banner') & Sub-tab ('library' | 'upload' | 'url')
  const [imageEditorTarget, setImageEditorTarget] = useState('logo');
  const [files, setFiles] = useState({});
  const [saveError, setSaveError] = useState('');
  const [progress, setProgress] = useState('');
  const resetArtwork = () => {
    setImageEditorTarget('logo');
    setFiles({});
    setSaveError('');
    setProgress('');
  };

  const fetchGames = () => {
    setLoading(true);
    api.get('/games/admin/all')
      .then((res) => {
        if (res.data?.data?.games) setGames(res.data.data.games);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchGames();
  }, []);

  const applyPreset = (preset) => {
    resetArtwork();
    setName(preset.name);
    setSlug(preset.slug);
    setCategory(preset.category);
    setPlatform(preset.platform);
    setPublisher(preset.publisher);
    setCountryFlag(preset.country_flag || '🇰🇭');
    setServerRegion(preset.server_region || 'Cambodia');
    setEventTag(preset.event_tag || '');
    setLogo(preset.logo);
    setBanner(preset.banner);
    setDescription(preset.description || '');
    setAccountFields(preset.account_fields || [
      { name: 'player_id', label: 'User ID', placeholder: 'Enter ID', required: true }
    ]);
  };

  const openCreateModal = () => {
    resetArtwork();
    setEditingGame(null);
    setName('');
    setSlug('');
    setCategory('MOBA');
    setPlatform('Mobile (Android & iOS)');
    setPublisher('Moonton');
    setCountryFlag('🇰🇭');
    setServerRegion('Cambodia');
    setEventTag('');
    setLogo('/assets/games/mobile-legends-pink.webp');
    setBanner('/assets/mlbb-header-banner.jpg');
    setDescription('');
    setFeatured(false);
    setPopular(true);
    setSortOrder(String(games.length + 1));
    setAccountFields([
      { name: 'player_id', label: 'User ID', placeholder: 'e.g. 12345678', required: true }
    ]);
    setShowModal(true);
  };

  const openEditModal = (game) => {
    resetArtwork();
    setEditingGame(game);
    setName(game.name || '');
    setSlug(game.slug || '');
    setCategory(game.category || 'MOBA');
    setPlatform(game.platform || 'Mobile');
    setPublisher(game.publisher || '');
    setCountryFlag(game.country_flag || '🇰🇭');
    setServerRegion(game.server_region || 'Cambodia');
    setEventTag(game.event_tag || '');
    setLogo(game.logo || '/assets/games/mobile-legends-pink.webp');
    setBanner(game.banner || '/assets/mlbb-header-banner.jpg');
    setDescription(game.description || '');
    setFeatured(Boolean(game.featured));
    setPopular(Boolean(game.popular));
    setSortOrder(String(game.sort_order || 1));
    setAccountFields(game.account_fields && game.account_fields.length > 0
      ? game.account_fields
      : [{ name: 'player_id', label: 'User ID', placeholder: 'Enter ID', required: true }]
    );
    setShowModal(true);
  };

  const handleAddField = () => {
    setAccountFields(prev => [
      ...prev,
      { name: `field_${Date.now().toString(36)}`, label: 'Zone ID / Server', placeholder: 'e.g. 2001', required: true }
    ]);
  };

  const handleUpdateField = (index, key, value) => {
    setAccountFields(prev => {
      const next = [...prev];
      next[index] = { ...next[index], [key]: value };
      return next;
    });
  };

  const handleRemoveField = (index) => {
    if (accountFields.length <= 1) {
      alert('Every game needs at least 1 account verification field (e.g. Player ID / UID).');
      return;
    }
    setAccountFields(prev => prev.filter((_, i) => i !== index));
  };

  const handleSaveGame = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setSaveError('');
    try {
      const artwork = {logo, banner};
      for (const target of ['logo', 'banner']) {
        if (!files[target]) continue;
        setProgress(target === 'logo' ? 'Uploading game icon…' : 'Uploading banner…');
        const form = new FormData();
        form.append('target', target);
        form.append('image', files[target]);
        const {data} = await api.post('/upload/game-image', form);
        if (!data?.data?.url) throw new Error('Missing uploaded image URL.');
        artwork[target] = data.data.url;
        if (target === 'logo') setLogo(artwork.logo);
        else setBanner(artwork.banner);
        setFiles(current => ({...current,[target]:null}));
      }
      setProgress('Saving game…');
      const payload = {
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        category,
        platform,
        publisher,
        country_flag: countryFlag,
        server_region: serverRegion,
        event_tag: eventTag,
        ...artwork,
        description,
        featured,
        popular,
        sort_order: parseInt(sortOrder || 1, 10),
        account_fields: accountFields
      };

      if (editingGame) {
        await api.put(`/games/${editingGame.id}`, payload);
      } else {
        await api.post('/games', payload);
      }

      setShowModal(false);
      fetchGames();
    } catch (err) {
      setSaveError(err.response?.data?.message || err.message || 'Failed to save game');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGame = async (id) => {
    if (!window.confirm('Are you sure you want to delete this game from the catalog?')) return;
    try {
      await api.delete(`/games/${id}`);
      fetchGames();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const filteredGames = games.filter(g => {
    if (categoryFilter !== 'ALL' && g.category !== categoryFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        g.name.toLowerCase().includes(q) ||
        g.slug.toLowerCase().includes(q) ||
        (g.publisher && g.publisher.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-fade-in-up">
      
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2.5">
            <Gamepad2 className="w-6 h-6 text-cyan-400 drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]" />
            <span>Game Catalog & Real Image System</span>
          </h1>
          <p className="text-xs text-slate-300 font-medium mt-0.5">
            Manage authentic game icons, banners, account verification fields, and storefront listings
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={openCreateModal}
            className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/25 transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Add New Game</span>
          </button>
        </div>
      </div>

      {/* 2. Real Game Icon Asset Gallery Strip */}
      <div className="p-4 rounded-2xl bg-dark-card border border-dark-border space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span>Real Game Assets & Icon Library ({AVAILABLE_GAME_ICONS.length} Ready Assets)</span>
          </div>
          <span className="text-[11px] text-slate-400">High-Resolution WebP / PNG Icons</span>
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-11 gap-2.5 overflow-x-auto pb-1">
          {AVAILABLE_GAME_ICONS.map((asset) => (
            <div
              key={asset.id}
              className="p-2 rounded-xl bg-[#090d16] border border-dark-border/80 flex flex-col items-center gap-1.5 hover:border-cyan-400/60 transition-all group cursor-default"
              title={`${asset.name} (${asset.publisher})`}
            >
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-dark-bg p-0.5 shadow-md relative group-hover:scale-105 transition-transform">
                <img
                  src={asset.icon}
                  alt={asset.name}
                  className="w-full h-full object-cover rounded-lg"
                  loading="lazy"
                />
                {asset.flag && (
                  <span className="absolute bottom-0 right-0 text-[10px] bg-black/60 rounded px-0.5">
                    {asset.flag}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-bold text-slate-300 text-center truncate w-full">
                {asset.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Search & Category Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search games by name, slug, publisher..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-dark-card border border-dark-border text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none pb-1">
          {['ALL', 'MOBA', 'Battle Royale', 'Strategy / MOBA', 'Adventure / Sandbox', 'Digital Apps'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-cyan-500 text-slate-950 font-black shadow-md'
                  : 'bg-dark-card border border-dark-border text-slate-300 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Game Catalog Grid */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-10 h-10 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400 font-semibold mt-3">Loading game catalog...</p>
        </div>
      ) : filteredGames.length === 0 ? (
        <div className="p-12 text-center rounded-2xl glass-card border border-dark-border space-y-3">
          <Gamepad2 className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No games found</h3>
          <p className="text-xs text-slate-400">Try adjusting your search filter or create a new game.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredGames.map((game) => (
            <div
              key={game.id}
              className="glass-card rounded-2xl border border-dark-border overflow-hidden flex flex-col justify-between hover:border-slate-600 transition-all group hover:-translate-y-1 duration-200"
            >
              {/* Card Banner */}
              <div className="h-28 relative bg-[#090d16] overflow-hidden">
                <img
                  src={game.banner || game.logo}
                  alt={game.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    e.currentTarget.src = '/assets/mlbb-header-banner.jpg';
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0e1422] via-[#0e1422]/40 to-transparent" />

                {/* Event Tag */}
                {game.event_tag && (
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-rose-500/90 text-white shadow">
                    {game.event_tag}
                  </span>
                )}

                {/* Country Flag & Category */}
                <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                  {game.country_flag && (
                    <span className="px-2 py-0.5 rounded-md text-xs bg-black/60 backdrop-blur-sm border border-white/10">
                      {game.country_flag}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-black/60 backdrop-blur-sm text-cyan-300 border border-cyan-500/30">
                    {game.category}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4 pt-0 space-y-3 -mt-6 relative z-10 flex-1 flex flex-col justify-between">
                
                <div className="flex items-end gap-3">
                  <button type="button" onClick={() => openEditModal(game)} title="Change game icon"
                    aria-label={'Change icon for ' + game.name}
                    className="relative w-14 h-14 rounded-2xl bg-[#090d16] border-2 border-cyan-500/40 p-0.5 overflow-hidden shadow-xl shrink-0">
                    <img
                      src={game.logo}
                      alt={game.name}
                      className="w-full h-full object-cover rounded-xl"
                      onError={(e) => {
                        e.currentTarget.src = '/assets/games/mobile-legends-pink.webp';
                      }}
                    />
                    <span className="absolute bottom-0 right-0 rounded-tl-lg bg-slate-950/90 p-1 text-cyan-300"><Upload size={13}/></span>
                  </button>
                  <div className="min-w-0 flex-1 pb-1">
                    <h3 className="font-black text-white text-sm truncate group-hover:text-cyan-300 transition-colors">
                      {game.name}
                    </h3>
                    <p className="text-[11px] text-slate-400 font-mono truncate">/{game.slug}</p>
                  </div>
                </div>

                <p className="text-[11px] text-slate-300 line-clamp-2 leading-relaxed">
                  {game.description || 'Top-up game diamonds and credits instantly.'}
                </p>

                {/* Meta details */}
                <div className="grid grid-cols-2 gap-2 p-2 rounded-xl bg-[#090d16] text-[11px] text-slate-300 border border-dark-border/40">
                  <div>
                    <span className="text-slate-500 text-[10px] block">Publisher</span>
                    <span className="font-bold truncate block">{game.publisher || 'Official'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">Platform</span>
                    <span className="font-bold truncate block">{game.platform || 'Mobile'}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-dark-border/50">
                  <div className="flex items-center gap-1.5">
                    {game.popular && (
                      <span className="p-1 rounded-md bg-amber-500/15 text-amber-300 text-[10px] font-bold flex items-center gap-0.5">
                        <Flame className="w-3 h-3" />
                        <span>Hot</span>
                      </span>
                    )}
                    {game.featured && (
                      <span className="p-1 rounded-md bg-cyan-500/15 text-cyan-300 text-[10px] font-bold flex items-center gap-0.5">
                        <Star className="w-3 h-3" />
                        <span>Featured</span>
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <a
                      href={`/game/${game.slug}`}
                      target="_blank"
                      rel="noreferrer"
                      title="View on Storefront"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => openEditModal(game)}
                      title="Edit"
                      className="p-1.5 rounded-lg text-cyan-400 hover:bg-cyan-500/10"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteGame(game.id)}
                      title="Delete"
                      className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>

            </div>
          ))}
        </div>
      )}

      {/* 5. Create / Edit Game Modal with Real Image System & Account Builder */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="glass-card w-full max-w-4xl rounded-3xl border border-cyan-500/40 p-6 space-y-6 max-h-[92vh] overflow-y-auto shadow-2xl shadow-cyan-950/60">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-dark-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 shadow-md">
                  <Gamepad2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    {editingGame ? `Edit Game: ${editingGame.name}` : 'Add New Game to Catalog'}
                  </h3>
                  <p className="text-xs text-slate-400">Configure visual assets, pricing parameters, and account verification rules</p>
                </div>
              </div>
              <button disabled={saving} onClick={() => setShowModal(false)} className="p-2 rounded-xl bg-dark-card border border-dark-border text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick 1-Click Game Presets */}
            {!editingGame && (
              <div className="p-4 rounded-2xl bg-dark-bg border border-dark-border space-y-2">
                <div className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>1-Click Load Official Game Presets:</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {GAME_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      type="button"
                      disabled={saving} onClick={() => applyPreset(p)}
                      className="px-3.5 py-1.5 rounded-xl bg-dark-card hover:bg-cyan-500 hover:text-slate-950 text-white border border-dark-border text-xs font-bold transition-all cursor-pointer shadow"
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSaveGame} className="space-y-6 text-xs">
              
              <fieldset disabled={saving} className="min-w-0 space-y-6">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#0c1224] to-dark-bg border border-cyan-500/30 space-y-4">
                <div className="flex flex-wrap gap-3 items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ImageIcon className="w-4 h-4 text-cyan-400" />
                    <span className="text-xs font-black uppercase text-white tracking-wider">
                      Game artwork
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setImageEditorTarget('logo')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        imageEditorTarget === 'logo'
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-dark-card text-slate-400 hover:text-white'
                      }`}
                    >
                      App Icon (1:1)
                    </button>
                    <button
                      type="button"
                      onClick={() => setImageEditorTarget('banner')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                        imageEditorTarget === 'banner'
                          ? 'bg-cyan-500 text-slate-950'
                          : 'bg-dark-card text-slate-400 hover:text-white'
                      }`}
                    >
                      Hero Banner (16:9)
                    </button>
                  </div>
                </div>

                <GameImagePicker key={imageEditorTarget} target={imageEditorTarget}
                  file={files[imageEditorTarget]} url={imageEditorTarget === 'logo' ? logo : banner}
                  onUrl={imageEditorTarget === 'logo' ? setLogo : setBanner}
                  onFile={file => {
                    setFiles(current => ({...current, [imageEditorTarget]:file}));
                    setSaveError('');
                  }} />
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                    <span>Or choose a preset</span>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-11 gap-2 p-2 bg-dark-bg rounded-xl border border-dark-border overflow-x-auto">
                    {AVAILABLE_GAME_ICONS.map((item) => {
                      const isSelected = !files[imageEditorTarget] && (imageEditorTarget === 'logo' ? logo === item.icon : banner === item.banner);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setFiles(current => ({...current, [imageEditorTarget]:null}));
                            if (imageEditorTarget === 'logo') setLogo(item.icon);
                            else setBanner(item.banner);
                          }}
                          className={`rounded-xl p-1 shrink-0 border-2 transition-all cursor-pointer overflow-hidden relative group ${
                            isSelected ? 'border-cyan-400 ring-2 ring-cyan-400/50 scale-105 bg-cyan-950/30' : 'border-transparent hover:border-slate-500'
                          }`}
                          title={item.name}
                        >
                          <img
                            src={imageEditorTarget === 'logo' ? item.icon : item.banner}
                            alt={item.name}
                            className={`object-cover rounded-lg ${imageEditorTarget === 'logo' ? 'w-10 h-10' : 'w-full h-10'}`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

              </div>

              {/* SECTION B: GAME DETAILS & PUBLISHING METADATA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                <div>
                  <label className="text-white font-bold block mb-1">Game Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Free Fire KH/SG, Mobile Legends"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400 font-semibold"
                  />
                </div>

                <div>
                  <label className="text-white font-bold block mb-1">Slug (URL Path) *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="e.g. free-fire-kh, mobile-legends"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-cyan-300 font-mono focus:outline-none focus:border-cyan-400 font-semibold"
                  />
                </div>

                <div>
                  <label className="text-white font-bold block mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400 font-semibold"
                  >
                    <option value="MOBA">MOBA</option>
                    <option value="Battle Royale">Battle Royale</option>
                    <option value="Adventure / Sandbox">Adventure / Sandbox</option>
                    <option value="Strategy / MOBA">Strategy / MOBA</option>
                    <option value="Digital Apps">Digital Apps</option>
                    <option value="MMORPG">MMORPG</option>
                    <option value="FPS / Shooter">FPS / Shooter</option>
                    <option value="Sports / Football">Sports / Football</option>
                  </select>
                </div>

                <div>
                  <label className="text-white font-bold block mb-1">Platform</label>
                  <input
                    type="text"
                    value={platform}
                    onChange={(e) => setPlatform(e.target.value)}
                    placeholder="Mobile (Android & iOS)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-white font-bold block mb-1">Publisher Studio</label>
                  <input
                    type="text"
                    value={publisher}
                    onChange={(e) => setPublisher(e.target.value)}
                    placeholder="e.g. Garena, Moonton, ByteDance"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

                <div>
                  <label className="text-white font-bold block mb-1">Country Flag & Event Tag</label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={countryFlag}
                      onChange={(e) => setCountryFlag(e.target.value)}
                      placeholder="Flag (🇰🇭, 🌐)"
                      className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white text-center"
                    />
                    <input
                      type="text"
                      value={eventTag}
                      onChange={(e) => setEventTag(e.target.value)}
                      placeholder="Tag (e.g. 100% BONUS)"
                      className="w-full px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white font-bold"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-white font-bold block">Storefront Description & SEO Copy</label>
                  </div>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Short description shown to customers during top up..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>

              </div>

              {/* SECTION C: ACCOUNT VERIFICATION FIELDS BUILDER */}
              <div className="p-4 rounded-2xl bg-dark-bg border border-dark-border space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-black uppercase text-white tracking-wider flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-cyan-400" />
                      <span>Account Verification Input Fields</span>
                    </h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Specify what player inputs are required at checkout (e.g. Player ID, Server ID, Riot Tag)
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddField}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    <span>Add Field</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {accountFields.map((field, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-dark-card border border-dark-border flex flex-col sm:flex-row items-start sm:items-center gap-3"
                    >
                      <span className="w-6 h-6 rounded-lg bg-cyan-500/20 text-cyan-300 text-xs font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
                        <div>
                          <label className="text-[10px] text-slate-400 font-bold block mb-0.5">Field Label</label>
                          <input
                            type="text"
                            value={field.label}
                            onChange={(e) => handleUpdateField(idx, 'label', e.target.value)}
                            placeholder="e.g. USER ID, ZONE ID"
                            required
                            className="w-full px-2.5 py-1.5 rounded-lg bg-dark-bg border border-dark-border text-white text-xs font-bold"
                          />
                        </div>

                        <div>
                          <label className="text-[10px] text-slate-400 font-bold block mb-0.5">Placeholder</label>
                          <input
                            type="text"
                            value={field.placeholder || ''}
                            onChange={(e) => handleUpdateField(idx, 'placeholder', e.target.value)}
                            placeholder="e.g. Enter 9-digit Player ID"
                            className="w-full px-2.5 py-1.5 rounded-lg bg-dark-bg border border-dark-border text-white text-xs"
                          />
                        </div>

                        <div className="flex items-center gap-3 pt-4 sm:pt-0">
                          <label className="flex items-center gap-1.5 cursor-pointer text-slate-300 font-bold">
                            <input
                              type="checkbox"
                              checked={field.required !== false}
                              onChange={(e) => handleUpdateField(idx, 'required', e.target.checked)}
                              className="w-3.5 h-3.5 rounded accent-cyan-400"
                            />
                            <span>Required</span>
                          </label>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemoveField(idx)}
                        className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors self-end sm:self-center cursor-pointer"
                        title="Delete Field"
                      >
                        <Trash className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* SECTION D: TOGGLES & DISPLAY CONTROLS */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-dark-bg border border-dark-border">
                <label className="flex items-center gap-2 cursor-pointer text-white font-bold">
                  <input
                    type="checkbox"
                    checked={popular}
                    onChange={(e) => setPopular(e.target.checked)}
                    className="w-4 h-4 rounded accent-cyan-400"
                  />
                  <span>Popular / Hot Game</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-white font-bold">
                  <input
                    type="checkbox"
                    checked={featured}
                    onChange={(e) => setFeatured(e.target.checked)}
                    className="w-4 h-4 rounded accent-cyan-400"
                  />
                  <span>Featured Carousel</span>
                </label>

                <div className="flex items-center gap-2">
                  <label className="text-white font-bold text-xs shrink-0">Sort Order:</label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-20 px-2.5 py-1 rounded-lg bg-dark-card border border-dark-border text-white text-center font-bold"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              </fieldset>
              {saveError && <div role="alert" className="rounded-xl bg-rose-500/10 p-3 text-rose-300">{saveError}</div>}
              <div className="flex justify-end gap-3 pt-3 border-t border-dark-border">
                <button
                  type="button"
                  disabled={saving} onClick={() => setShowModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-dark-bg text-slate-300 font-bold hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-7 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs shadow-lg shadow-cyan-500/25 disabled:opacity-50 cursor-pointer"
                >
                  {saving ? progress : editingGame ? 'Save changes' : 'Publish game'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}
    </div>
  );
};
