import { loadGames } from '../services/catalog';
import React, { useState, useEffect } from 'react';
import { GameCard } from '../components/GameCard';
import { filterPublicGames } from '../utils/gameAssets';
import { useTranslation } from '../context/LanguageContext';
import { Search, SlidersHorizontal, Gamepad2 } from 'lucide-react';

export const GamesPage = () => {
  const { t } = useTranslation();
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState('popular');

  useEffect(() => {
    loadGames()
      .then(games => setGames(filterPublicGames(games)))
      .catch(err => console.error('Failed to load games', err))
      .finally(() => setLoading(false));
  }, []);

  // Build the category filter from live data so new games always appear here.
  const categories = ['all', ...Array.from(new Set(games.map((g) => g.category).filter(Boolean)))];

  let filtered = games.filter((g) => {
    const matchCat = category === 'all' || g.category === category;
    const matchSearch = !search || g.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  if (sortBy === 'price-low') {
    filtered.sort((a, b) => (a.starting_price || 0) - (b.starting_price || 0));
  } else if (sortBy === 'price-high') {
    filtered.sort((a, b) => (b.starting_price || 0) - (a.starting_price || 0));
  } else if (sortBy === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-3">
          <Gamepad2 className="w-8 h-8 text-cyan-400" />
          <span>All Games & Top-Up Products</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          Select your game to reload diamonds, UC, Robux, or redemption codes with automated delivery.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card p-4 rounded-2xl border border-dark-border mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search game title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-dark-bg border border-dark-border text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
          />
        </div>

        {/* Categories & Sorting */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-xs text-slate-300 focus:outline-none focus:border-cyan-400"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c === 'all' ? 'All Categories' : c}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-xs text-slate-300 focus:outline-none focus:border-cyan-400"
          >
            <option value="popular">Most Popular</option>
            <option value="name">Alphabetical (A-Z)</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Games Grid: 3 columns on phone, 6 on desktop */}
      {loading ? (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3.5 lg:gap-4.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
            <div key={i} className="aspect-square rounded-xl sm:rounded-2xl bg-dark-card animate-pulse border border-dark-border" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 bg-dark-card rounded-2xl border border-dark-border">
          <p className="text-sm text-slate-400">No games found matching your search criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2 sm:gap-3.5 lg:gap-4.5">
          {filtered.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      )}

    </div>
  );
};
