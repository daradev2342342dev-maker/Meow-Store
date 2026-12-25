import React, { useState } from 'react';
import { LoaderCircle } from 'lucide-react';
import { customerDestination, startGoogleLogin } from '../services/adminGoogle';

export function GoogleIcon() {
  return (<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.57c2.09-1.92 3.27-4.75 3.27-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.76c-.98.66-2.23 1.06-3.71 1.06a6.6 6.6 0 0 1-6.17-4.56H2.14v2.84A11 11 0 0 0 12 23z"/>
              <path fill="#FBBC05" d="M5.83 14.08a6.6 6.6 0 0 1 0-4.16V7.08H2.14a11 11 0 0 0 0 9.84z"/>
              <path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.2 1.64l3.15-3.15A10.56 10.56 0 0 0 12 1a11 11 0 0 0-9.86 6.08l3.69 2.84A6.6 6.6 0 0 1 12 5.36z"/>
            </svg>);
}

export function GoogleSignIn({ destination, compact = false }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function begin() {
    setBusy(true);
    setError('');
    try {
      await startGoogleLogin(customerDestination(destination));
    } catch {
      setError('Google sign-in is unavailable. Please try again.');
      setBusy(false);
    }
  }
  return (
    <div className="relative">
      <button type="button" onClick={begin} disabled={busy} aria-label="Sign in with Google"
        className="flex items-center justify-center gap-2 w-full rounded-xl px-3 py-2 bg-white text-slate-900 text-xs font-bold shadow-sm hover:bg-pink-50 disabled:opacity-60 whitespace-nowrap">
        {busy ? <LoaderCircle size={20} className="animate-spin" /> : <GoogleIcon />}
        {compact ? <span>Sign in<span className="hidden xl:inline"> with Google</span></span> : 'Sign in with Google'}
      </button>
      {error && <p role="alert" className="absolute top-full mt-1 right-0 z-50 w-52 rounded-lg bg-slate-900 p-2 text-xs text-rose-200">{error}</p>}
    </div>
  );
}
