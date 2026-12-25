import { protectedRead } from './protectedRead';
import { createClient } from '@supabase/supabase-js';

const storageKey = 'genz-admin-google';
const destinationKey = storageKey + '-destination';
let client;
function auth() {
  const url = import.meta.env.VITE_SUPABASE_URL;
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Google login requires Supabase configuration.');
  client ??= createClient(url, key, { auth: {
    storage: window.sessionStorage, storageKey, flowType: 'pkce',
    autoRefreshToken: false, detectSessionInUrl: false, persistSession: true
  } });
  return client.auth;
}

export async function startGoogleLogin(destination) {
  sessionStorage.setItem(destinationKey, destination);
  const { error } = await auth().signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin + '/admin/login',
      queryParams: { prompt: 'select_account' }
    }
  });
  if (error) throw error;
}

// Only return to known storefront routes after the shared PKCE callback.
export function customerDestination(path) {
  return /^\/(?:game\/[a-z0-9-]+|user\/(?:dashboard|orders|security|accounts|notifications))$/.test(path)
    ? path : '/user/dashboard';
}

export function getLoginDestination(params) {
  const saved = sessionStorage.getItem(destinationKey);
  if (params.has('code') && protectedRead(saved)) return saved;
  if ((params.has('code') || params.has('error') || window.location.hash.includes('error=')) &&
      saved && saved === customerDestination(saved)) return saved;
  if (params.has('code') && saved?.startsWith('/admin/topupfox?')) return saved;
  const page = params.has('code') ? saved : params.get('next');
  if (/^\/admin\/(orders|games|packages|stock|media|payments|coupons|tickets|users|audit|security|settings|backup)$/.test(page)) return page;
  if (!params.has('topupfox')) return '/admin';
  const query = new URLSearchParams();
  for (const key of ['view','game_code','id']) if (params.has(key)) query.set(key, params.get(key));
  return '/admin/topupfox?' + query;
}

export async function finishGoogleLogin(code, signIn, adminOnly = true) {
  try {
    const { data, error } = await auth().exchangeCodeForSession(code);
    if (error || !data.session) throw new Error('Google sign-in expired. Please try again.');
    return await signIn({ accessToken: data.session.access_token, adminOnly });
  } finally {
    sessionStorage.removeItem(storageKey);
    sessionStorage.removeItem(storageKey + '-code-verifier');
    sessionStorage.removeItem(destinationKey);
  }
}

