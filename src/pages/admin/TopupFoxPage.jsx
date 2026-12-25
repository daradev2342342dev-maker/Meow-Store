import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const tabs = {
  profile: 'Profile', balance: 'Balance', games: 'Games', products: 'Products',
  orders: 'Orders', deposits: 'Deposits', check_order: 'Check order', sync: 'Sync preview'
};

function catalogCode(input) {
  const value = input.trim();
  return /^roblox(?:[ _-]?send)?$/i.test(value) ? 'roblox_send' : value;
}

export function TopupFoxPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const view = Object.hasOwn(tabs, params.get('view')) ? params.get('view') : 'profile';
  const check = view === 'check_order';
  const catalog = view === 'products' || view === 'sync';
  const value = check ? params.get('id') || '' : catalogCode(params.get('game_code') || 'mlbb');
  const [refresh, setRefresh] = useState(0);
  const [result, setResult] = useState({});
  const allowed = ['admin','super_admin'].includes(user?.role);

  useEffect(() => {
    if (!allowed || (check && !value)) return;
    const controller = new AbortController();
    const options = {signal:controller.signal};
    setResult({loading:true});
    const request = view === 'sync'
      ? api.post('/packages/sync-provider', {game_code:value}, options)
      : api.get('/games/provider/' + view, {
          ...options, params:check ? {id:value} : catalog ? {game_code:value} : {}
        });
    request.then(({data}) => {
      if (controller.signal.aborted) return;
      const items = data.products ?? data.categories ?? data.data?.products ?? data.data;
      const rows = items == null ? [{uid:data.uid, balance:data.balance}]
        : Array.isArray(items) ? items : [items];
      setResult({rows});
    }).catch(error => {
      if (!controller.signal.aborted) setResult({error:error.response?.data?.message || 'Unable to reach the store API.'});
    });
    return () => controller.abort();
  }, [view, value, refresh, allowed, check, catalog]);

  if (!allowed) return <p>Only store administrators can access the reseller account.</p>;
  const rows = result.rows || [];
  const columns = ['uid','balance','id','name','code','product_code','price','input_fields','reference','amount','currency','status','created_at']
    .filter(key => rows.some(row => row[key] != null));
  const waiting = check && !value;
  return (
    <section className="space-y-5 max-w-6xl mx-auto">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">TopupFox</h1>
        <button className="flex items-center gap-2 text-sm" disabled={waiting || result.loading}
          onClick={() => setRefresh(n => n+1)}><RefreshCw size={16} /> Refresh</button>
      </header>
      <nav className="flex flex-wrap gap-2">
        {Object.entries(tabs).map(([key,label]) => (
          <button key={key} aria-pressed={view === key} onClick={() => setParams(catalog && ['products','sync'].includes(key) ? {view:key,game_code:value} : {view:key})}
            className={'rounded-xl px-4 py-2 text-sm font-semibold ' + (view === key ? 'bg-cyan-400 text-slate-950' : 'border border-slate-500/40')}>
            {label}
          </button>
        ))}
      </nav>
      {['profile', 'balance'].includes(view) && rows[0]?.balance != null && Number(rows[0].balance) <= 0 && (
        <p role="alert" className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-sm text-amber-500">
          TopupFox has no available funds. Add funds to your reseller account, then refresh this balance.
          Check provider order history before retrying a paid order.
        </p>
      )}
      {(catalog || check) && <form className="flex gap-2 flex-wrap" key={view + value} onSubmit={event => {
        event.preventDefault();
        const field = event.currentTarget.elements.lookup;
        const input = check ? field.value.trim() : catalogCode(field.value);
        field.value = input;
        setParams({view,[check ? 'id' : 'game_code']:input});
        if (input === value) setRefresh(n => n+1);
      }}>
        <input className="rounded-xl border border-slate-500/40 bg-transparent px-3 py-2"
          aria-label={check ? 'Reseller order ID' : 'Game code'} name="lookup" required maxLength={100} pattern={check ? '[a-zA-Z0-9_\\-]{1,100}' : '[a-zA-Z0-9_ \\-]{1,100}'}
          defaultValue={value} placeholder={check ? 'Reseller order ID' : 'Game code'} />
        <button className="rounded-xl bg-cyan-400 text-slate-950 px-4 font-bold">{check ? 'Check order' : 'Load products'}</button>
      </form>}
      {view === 'sync' && <p>Preview only. Choose what to import in <Link className="underline" to="/admin/packages">Packages</Link>.</p>}
      <div aria-live="polite" className="overflow-auto rounded-2xl border border-slate-500/30 p-4">
        {waiting ? 'Enter a TopupFox order ID from Orders.' : result.loading ? 'Loading…' :
          result.error ? <p className="text-rose-500">{result.error}</p> :
          !rows.length ? 'No records yet.' :
          <table className="w-full text-sm text-left">
            <thead><tr>{columns.map(key => <th key={key} className="uppercase p-3 text-xs">{key.replaceAll('_',' ')}</th>)}</tr></thead>
            <tbody>{rows.map((row,index) => <tr key={index} className="border-t border-slate-500/20">
              {columns.map(key => <td key={key} className="p-3">
                {key === 'code' && view === 'games' ? <button className="underline" onClick={() => setParams({view:'products',game_code:catalogCode(row.code)})}>{row.code}</button> :
                 key === 'id' && view === 'orders' ? <button className="underline" onClick={() => setParams({view:'check_order',id:row.id})}>{row.id}</button> :
                 Array.isArray(row[key]) ? row[key].join(', ') : String(row[key] ?? '—')}
              </td>)}
            </tr>)}</tbody>
          </table>}
      </div>
    </section>
  );
}

