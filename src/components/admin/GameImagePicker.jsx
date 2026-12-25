import React, { useEffect, useRef, useState } from 'react';
import { Upload, X } from 'lucide-react';

export function GameImagePicker({ target, url, file, onFile, onUrl }) {
  const input = useRef(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const icon = target === 'logo';
  const label = icon ? 'game icon' : 'banner';

  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const src = URL.createObjectURL(file);
    setPreview(src);
    return () => URL.revokeObjectURL(src);
  }, [file]);

  function select(next) {
    if (!next) return;
    if (!['image/jpeg','image/png','image/webp'].includes(next.type) || !next.size || next.size > 10*1024*1024) {
      setError('Choose a PNG, JPEG or WebP file up to 10 MB.');
      return;
    }
    setError('');
    onFile(next);
  }

  return (
    <div className="space-y-3">
      <div className={'flex flex-wrap items-center gap-4 rounded-2xl border border-dashed p-4 ' +
        (dragging ? 'bg-cyan-400/10 border-cyan-300' : 'bg-slate-950/60 border-slate-600')}
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); select(e.dataTransfer.files[0]); }}>
        <div className={'shrink-0 overflow-hidden rounded-xl bg-slate-900 ring-1 ring-white/15 ' +
          (icon ? 'w-20 h-20' : 'w-36 aspect-video')}>
          {(preview || url) && <img src={preview || url} alt={label + ' preview'}
            className="h-full w-full object-cover" />}
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="font-bold text-white truncate">{file?.name || (icon ? 'Game icon' : 'Hero banner')}</p>
          <p className="text-slate-400 text-[11px]">Drop a PNG, JPEG or WebP here · Up to 10 MB</p>
          <p className="text-slate-400 text-[11px]">Center crop · {icon ? '512 × 512' : '1600 × 900'} px</p>
          {file && <button type="button" className="inline-flex items-center gap-1 text-cyan-300" onClick={() => {onFile(null);setError('');}}>
            <X size={13}/> Undo selection
          </button>}
        </div>
        <input type="file" ref={input} className="hidden" accept="image/png,image/jpeg,image/webp"
          onChange={e => {select(e.target.files?.[0]);e.target.value='';}} />
        <button type="button" onClick={() => input.current.click()}
          className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 text-slate-950 px-4 py-2.5 font-bold hover:bg-cyan-300">
          <Upload size={16}/> Upload {label}
        </button>
      </div>
      {error && <p role="alert" className="text-rose-300">{error}</p>}
      {file ? <p className="text-cyan-300">Save the game to upload this {label}.</p> :
        <label className="block text-slate-300">Image URL or asset path
          <input type="text" value={url} required={icon} onChange={e=>onUrl(e.target.value)}
            className="mt-1 block w-full rounded-lg bg-dark-bg border border-dark-border px-3 py-2 text-white text-xs" />
        </label>}
    </div>
  );
}

