import React from 'react';
import { QrCode } from 'lucide-react';

export function KhqrLoading() {
  return (
    <div role="status" className="mx-auto w-full max-w-xs overflow-hidden rounded-2xl bg-white text-center shadow-xl">
      <div className="bg-red-500 py-3 font-mono text-lg font-black tracking-widest text-white">KHQR</div>
      <div className="py-8">
        <QrCode aria-hidden="true" className="mx-auto size-32 text-slate-200" strokeWidth={1.5} />
        <p className="mt-5 text-sm font-bold text-slate-700">Generating KHQR…</p>
      </div>
    </div>
  );
}
