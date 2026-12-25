import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { startGoogleLogin } from '../services/adminGoogle';
import { protectedRead } from '../services/protectedRead';
import api from '../services/api';

export function ApiViewPage() {
  const { pathname, search } = useLocation();
  const destination = pathname + search;
  const read = protectedRead(destination);
  const { token, user, loading, isAdmin } = useAuth();
  const allowed = token && user && read && (read.role === 'User' ||
    (read.role === 'Staff' ? isAdmin : ['admin', 'super_admin'].includes(user.role)));
  if (!read) return <p role="alert">Invalid API link. Open a GET link from the API list.</p>;
  if (loading) return <p>Checking your session…</p>;
  return (
    <main className="min-h-screen bg-slate-950 text-white p-6">
      <h1 className="text-xl font-bold">Meow Store · API</h1>
      <code className="block my-4 break-all text-pink-300">GET /api{read.path}</code>
      <ReadResult key={destination + ':' + user?.id + ':' + Boolean(allowed)}
        path={read.path} destination={destination} allowed={allowed} role={read.role} />
    </main>
  );
}

function ReadResult({ path, destination, allowed, role }) {
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!allowed) return;
    const controller = new AbortController();
    setResult('');
    setError('');
    api.get(path, { signal: controller.signal }).then(({ data }) => {
      if (!controller.signal.aborted) setResult(JSON.stringify(data, null, 2));
    }).catch(err => {
      if (!controller.signal.aborted) setError(err.response?.data?.message || 'Request failed. Try again.');
    });
    return () => controller.abort();
  }, [allowed, path, attempt]);

  async function signIn() {
    try { await startGoogleLogin(destination); }
    catch { setError('Could not start Google sign-in. Please try again.'); }
  }
  return <>
    {!allowed && <p>Sign in with an authorized {role.toLowerCase()} account to view this response.</p>}
    {error && <p role="alert" className="text-rose-300">{error}</p>}
    <button className="my-4 rounded-lg bg-white text-slate-900 px-4 py-2"
      onClick={allowed ? () => setAttempt(n => n + 1) : signIn}>
      {allowed ? 'Refresh' : 'Continue with Google'}
    </button>
    {allowed && !error && <pre className="overflow-auto rounded-lg bg-slate-900 p-4">{result || 'Loading…'}</pre>}
  </>;
}
