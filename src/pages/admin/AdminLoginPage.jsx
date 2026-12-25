import { protectedRead } from '../../services/protectedRead';
import { GoogleIcon } from '../../components/GoogleSignIn';
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, LoaderCircle, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { finishGoogleLogin, getLoginDestination, startGoogleLogin } from '../../services/adminGoogle';

export const AdminLoginPage = () => {
  const { googleLogin, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [destination] = useState(() => getLoginDestination(params));
  const read = protectedRead(destination);
  const adminOnly = read ? read.role !== 'User' : destination.startsWith('/admin');
  const [busy, setBusy] = useState(params.has('code'));
  const [error, setError] = useState('');
  const started = useRef(false);

  useEffect(() => {
    if (started.current || loading) return;
    const code = params.get('code');
    if (params.has('error') || window.location.hash.includes('error=')) {
      started.current = true;
      window.history.replaceState(window.history.state, '', '/admin/login');
      setError('Google sign-in was cancelled or declined. Please try again.');
      setBusy(false);
    } else if (code) {
      started.current = true;
      window.history.replaceState(window.history.state, '', '/admin/login');
      finishGoogleLogin(code, googleLogin, adminOnly)
        .then(() => navigate(destination, {replace:true}))
        .catch(err => {
          const unavailable = err.code === 'ERR_NETWORK' || err.response?.status === 503;
          setError(unavailable
            ? 'Could not reach the store login service. Please try signing in again in a moment.'
            : err.response?.data?.message || err.message || 'Unable to verify this account.');
          setBusy(false);
        });
    } else if (isAdmin) navigate(destination, {replace:true});
  }, [params, loading, adminOnly, isAdmin, destination, googleLogin, navigate]);

  async function begin() {
    setBusy(true);
    setError('');
    try { await startGoogleLogin(destination); }
    catch (err) {
      setError(err.message || 'Could not start Google sign-in.');
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#180415] text-white px-5 py-12"
      style={{backgroundImage:'radial-gradient(ellipse at top, #521338 0%, transparent 62%)'}}>
      <section className="w-full max-w-sm rounded-3xl border border-white/10 bg-[#250b23] p-8 text-center shadow-2xl">
        <Link to="/"><img className="mx-auto h-16 w-16 rounded-2xl" src="/assets/genz-logo.png" alt="Meow store" /></Link>
        <div className="mt-6 flex items-center justify-center gap-2 text-xs font-bold tracking-widest text-pink-300">
          <ShieldCheck size={16} /> Meow store
        </div>
        <h1 className="text-2xl font-bold mt-2">{adminOnly ? 'login dashboard' : 'Customer sign-in'}</h1>
        <p className="text-sm text-slate-300 mt-2 mb-6">{adminOnly ? 'Sign in with your authorized Google account.' : 'Sign in to top up games and manage your wallet.'}</p>
        {error && <div role="alert" className="mb-4 flex items-center gap-2 rounded-xl bg-rose-500/10 p-3 text-left text-sm text-rose-200">
          <AlertCircle size={18} className="shrink-0" />{error}
        </div>}
        <button type="button" onClick={begin} disabled={busy || loading}
          className="flex w-full items-center justify-center gap-3 rounded-xl bg-white py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100 disabled:opacity-60">
          {busy ? <LoaderCircle className="animate-spin" size={20}/> :
            <GoogleIcon />}
          {busy ? 'Signing in…' : 'Continue with Google'}
        </button>
        <Link to="/" className="inline-block mt-6 text-sm text-slate-400 hover:text-white">Back to store</Link>
      </section>
    </main>
  );
};

