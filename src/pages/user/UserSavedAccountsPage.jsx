import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { GameThumb } from '../../components/GameThumb';
import { slugFromGameName } from '../../utils/gameAssets';
import { filterPublicGames } from '../../utils/gameAssets';
import { Bookmark, Plus, Trash2, CheckCircle2, ShieldCheck, Loader2, AlertCircle, Sparkles } from 'lucide-react';

export const UserSavedAccountsPage = () => {
  const { user } = useAuth();
  const [savedAccounts, setSavedAccounts] = useState(user?.saved_accounts || []);
  const [gamesList, setGamesList] = useState([]);
  const [gameTitle, setGameTitle] = useState('Free Fire');
  const [playerId, setPlayerId] = useState('');
  const [serverId, setServerId] = useState('');
  const [nickname, setNickname] = useState('');
  const [verifiedNickname, setVerifiedNickname] = useState(null);
  const [checkingId, setCheckingId] = useState(false);
  const [checkError, setCheckError] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const getSlugFromGameTitle = (title) => {
    const t = title.toLowerCase();
    if (t.includes('free fire')) return 'free-fire-kh';
    if (t.includes('mobile legends')) return 'mobile-legends';
    if (t.includes('pubg')) return 'pubg-mobile';
    if (t.includes('roblox')) return 'roblox';
    const match = gamesList.find((g) => (g.name || '').toLowerCase() === t);
    if (match) return match.slug;
    return slugFromGameName(title);
  };

  useEffect(() => {
    api.get('/games')
      .then((res) => {
        if (res.data?.data?.games) setGamesList(filterPublicGames(res.data.data.games));
      })
      .catch(() => {});
  }, []);

  const handleCheckId = async () => {
    if (!playerId.trim()) {
      setCheckError('Please enter a User ID first.');
      return;
    }
    setCheckingId(true);
    setCheckError('');
    setVerifiedNickname(null);

    try {
      const slug = getSlugFromGameTitle(gameTitle);
      const res = await api.post('/games/check-id', {
        slug,
        player_id: playerId.trim(),
        server_id: serverId.trim()
      });

      if (res.data?.success && res.data.data?.valid) {
        const inGameName = res.data.data.username;
        setVerifiedNickname(inGameName);
        if (!nickname.trim()) {
          setNickname(inGameName);
        }
      } else {
        setCheckError(res.data?.message || 'Player ID not found.');
      }
    } catch (err) {
      setCheckError(err.response?.data?.message || 'Player ID not found or account is invalid.');
    } finally {
      setCheckingId(false);
    }
  };

  const handleAddAccount = async (e) => {
    e.preventDefault();
    if (!playerId.trim()) return;

    const newAcc = {
      id: `acc-${Date.now()}`,
      game: gameTitle,
      playerId: playerId.trim(),
      serverId: serverId.trim() || null,
      nickname: nickname.trim() || verifiedNickname || 'My Account',
      verified_nickname: verifiedNickname || null
    };

    const updated = [...savedAccounts, newAcc];
    setSaving(true);
    try {
      await api.put('/auth/profile', { saved_accounts: updated });
      setSavedAccounts(updated);
      setPlayerId('');
      setServerId('');
      setNickname('');
      setVerifiedNickname(null);
      setCheckError('');
      setMsg('Game account verified & saved successfully!');
      setTimeout(() => setMsg(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (accId) => {
    const updated = savedAccounts.filter(a => a.id !== accId);
    try {
      await api.put('/auth/profile', { saved_accounts: updated });
      setSavedAccounts(updated);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Add New Saved ID Form */}
      <div className="glass-card rounded-2xl border border-dark-border p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-cyan-400" />
            <span>Save New Game ID with Real-Time Nickname Verification</span>
          </h2>
          <span className="text-[10px] text-cyan-400 font-bold flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Live Check ID
          </span>
        </div>

        {msg && (
          <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>{msg}</span>
          </div>
        )}

        <form onSubmit={handleAddAccount} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Select Game</label>
              <select
                value={gameTitle}
                onChange={(e) => {
                  setGameTitle(e.target.value);
                  setVerifiedNickname(null);
                  setCheckError('');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-xs text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="Free Fire">Free Fire</option>
                <option value="Mobile Legends: Bang Bang">Mobile Legends: Bang Bang</option>
                <option value="PUBG Mobile">PUBG Mobile</option>
                <option value="Roblox">Roblox</option>
                {gamesList
                  .filter((g) => !['mobile-legends', 'free-fire-kh', 'pubg-mobile', 'roblox'].includes(g.slug))
                  .map((g) => (
                    <option key={g.slug} value={g.name}>{g.name}</option>
                  ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Account Label / Custom Name</label>
              <input
                type="text"
                placeholder="e.g. Main FF Account"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">User ID / Player ID *</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="e.g. 12345678"
                  value={playerId}
                  onChange={(e) => {
                    setPlayerId(e.target.value);
                    setVerifiedNickname(null);
                    setCheckError('');
                  }}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-xs font-mono text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={handleCheckId}
                  disabled={checkingId}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 font-black text-xs transition-all flex items-center gap-1 shadow-md shrink-0"
                >
                  {checkingId ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                  <span>{checkingId ? 'Checking...' : 'Check ID'}</span>
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1">Zone ID / Server (Optional)</label>
              <input
                type="text"
                placeholder="e.g. 2015"
                value={serverId}
                onChange={(e) => {
                  setServerId(e.target.value);
                  setVerifiedNickname(null);
                  setCheckError('');
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-dark-bg border border-dark-border text-xs font-mono text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          {/* Verification Box */}
          {verifiedNickname && (
            <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/40 text-emerald-300 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Verified In-Game Nickname: <strong className="text-white font-bold">{verifiedNickname}</strong></span>
            </div>
          )}

          {checkError && (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{checkError}</span>
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all shadow-md"
            >
              {saving ? 'Saving...' : 'Save Game Account'}
            </button>
          </div>
        </form>
      </div>

      {/* Saved Accounts List */}
      <div className="glass-card rounded-2xl border border-dark-border p-6 space-y-4">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Bookmark className="w-4 h-4 text-cyan-400" />
          <span>Saved Game Accounts ({savedAccounts.length})</span>
        </h3>

        {savedAccounts.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">
            No saved game IDs yet. Add your main game IDs above to auto-fill during top-up checkout.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {savedAccounts.map((acc) => (
              <div key={acc.id} className="p-4 rounded-xl bg-dark-bg border border-dark-border flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <GameThumb game={{ name: acc.game }} className="w-11 h-11" rounded="rounded-xl" />
                  <div className="min-w-0">
                    <span className="text-[10px] uppercase font-bold text-cyan-400">{acc.game}</span>
                    <h4 className="text-sm font-bold text-white truncate">{acc.nickname}</h4>
                    <p className="text-xs font-mono text-slate-300 mt-0.5">
                      ID: {acc.playerId} {acc.serverId ? `(${acc.serverId})` : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDelete(acc.id)}
                  className="p-2 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
