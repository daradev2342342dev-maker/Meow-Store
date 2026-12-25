import { createClient } from '@supabase/supabase-js';
import api from './api';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const catalog = url && key?.startsWith('sb_publishable_')
  ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } })
  : null;

// Legacy SKUs were uppercase. The store uses TopupFox's lowercase item codes.
export function isStorePackage(pkg) {
  if (!(Number(pkg.price) > 0) || pkg.deleted_at || (pkg.status && pkg.status !== 'active')) return false;
  return ['digital_code', 'voucher'].includes(pkg.stock_type) || /^[a-z0-9_-]+$/.test(pkg.provider_product_code || '');
}

// Public catalog reads only. Customer, wallet and checkout requests use the store API.
export async function loadGames() {
  if (catalog) {
    const { data, error } = await catalog.from('games').select('*,packages(price,provider_product_code,stock_type,status,deleted_at)')
      .eq('status', 'active').is('deleted_at', null).order('sort_order');
    if (!error) return data.map(({ packages: all, ...game }) => {
      const packages = all.filter(isStorePackage);
      return {
        ...game, package_count: packages.length,
        starting_price: packages.length ? Math.min(...packages.map(p => p.price)) : 0
      };
    });
  }
  const response = await api.get('/games');
  return response.data.data.games;
}

export async function loadGame(slug) {
  if (catalog) {
    const { data, error } = await catalog.from('games').select('*,packages(*)')
      .eq('slug', slug).eq('status', 'active').is('deleted_at', null).maybeSingle();
    if (!error) {
      if (!data) throw new Error('Game unavailable');
      const { packages, ...game } = data;
      return { game, packages: packages.filter(isStorePackage).sort((a, b) => a.sort_order - b.sort_order) };
    }
  }
  const response = await api.get('/games/' + encodeURIComponent(slug));
  return response.data.data;
}
