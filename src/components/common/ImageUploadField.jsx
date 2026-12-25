import React, { useState, useRef } from 'react';
import api from '../../services/api';
import {
  Upload,
  Image as ImageIcon,
  X,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  Loader2,
  FolderOpen
} from 'lucide-react';

export const ImageUploadField = ({
  label = 'Image',
  value = '',
  onChange,
  placeholder = 'https://... or upload a file',
  helperText = '',
  presetOptions = [],
  accept = 'image/png, image/jpeg, image/jpg, image/webp, image/gif, image/svg+xml'
}) => {
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [showGalleryModal, setShowGalleryModal] = useState(false);
  const [galleryImages, setGalleryImages] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileUpload = async (file) => {
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert('File size exceeds 10MB limit.');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const res = await api.post('/upload', formData);

      if (res.data?.data?.url) {
        const targetUrl =
          res.data.data.storage === 'supabase'
            ? res.data.data.url
            : (res.data.data.relative_url || res.data.data.url);
        onChange(targetUrl);
      }
    } catch (err) {
      console.error('Upload error:', err);
      const msg = err.response?.data?.message;
      if (msg) {
        alert(msg);
      } else {
        // Fallback to Base64 only if backend upload route is unreachable
        const reader = new FileReader();
        reader.onload = (e) => {
          onChange(e.target.result);
        };
        reader.readAsDataURL(file);
      }
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  };

  const handleCopyUrl = () => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openGalleryPicker = async () => {
    setShowGalleryModal(true);
    setGalleryLoading(true);
    try {
      const res = await api.get('/upload/gallery');
      if (res.data?.data?.images) {
        setGalleryImages(res.data.data.images);
      }
    } catch (err) {
      console.warn('Could not load gallery images:', err);
    } finally {
      setGalleryLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-white font-bold text-xs flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
            <span>{label}</span>
          </label>
          {value && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="text-[10px] text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied!' : 'Copy URL'}</span>
              </button>
              <button
                type="button"
                onClick={() => onChange('')}
                className="text-[10px] text-rose-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" />
                <span>Remove</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* Preset Fast Picker */}
      {presetOptions && presetOptions.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pb-1">
          {presetOptions.map((opt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onChange(opt.src)}
              className={`px-2 py-1 rounded-lg border text-[10px] font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                value === opt.src
                  ? 'bg-cyan-950/80 border-cyan-400 text-cyan-300 ring-1 ring-cyan-400'
                  : 'bg-dark-bg border-dark-border text-slate-400 hover:text-white'
              }`}
            >
              {opt.icon && <img src={opt.icon} alt={opt.label} className="w-3.5 h-3.5 object-contain rounded" />}
              <span>{opt.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main Upload / Dropzone & Input Row */}
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="flex-1 px-3 py-2 rounded-xl bg-dark-bg border border-dark-border text-white text-xs focus:outline-none focus:border-cyan-400"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black flex items-center gap-1.5 shadow-md shadow-cyan-500/20 disabled:opacity-50 shrink-0 cursor-pointer"
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            <span>{uploading ? 'Uploading...' : 'Upload'}</span>
          </button>

          <button
            type="button"
            onClick={openGalleryPicker}
            title="Browse Media Library"
            className="p-2 rounded-xl bg-dark-bg border border-dark-border hover:border-cyan-400 text-slate-300 hover:text-white shrink-0 cursor-pointer"
          >
            <FolderOpen className="w-4 h-4 text-purple-400" />
          </button>
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={(e) => {
            if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
          }}
          className="hidden"
        />

        {/* Drag & Drop Visual Area or Image Preview */}
        {value ? (
          <div className="relative p-2.5 rounded-xl bg-dark-bg border border-dark-border/80 flex items-center gap-3">
            <div className="w-14 h-14 rounded-lg bg-black/40 border border-dark-border flex items-center justify-center shrink-0 overflow-hidden">
              <img
                src={value}
                alt="preview"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/assets/games/free-fire-kh.png';
                }}
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-bold text-white truncate">{value}</div>
              <div className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                <Check className="w-3 h-3" /> Image linked & active
              </div>
            </div>
          </div>
        ) : (
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`p-3 rounded-xl border border-dashed text-center cursor-pointer transition-all ${
              dragOver
                ? 'bg-cyan-950/40 border-cyan-400 text-cyan-300'
                : 'bg-dark-bg/60 border-dark-border/70 hover:border-slate-500 text-slate-400'
            }`}
          >
            <div className="flex items-center justify-center gap-2 text-xs">
              <Upload className="w-4 h-4 text-cyan-400" />
              <span>Drag & drop image here, or <strong className="text-cyan-400 underline">browse file</strong></span>
            </div>
            <span className="text-[10px] text-slate-500 block mt-0.5">PNG, JPG, WEBP, SVG, GIF up to 10MB</span>
          </div>
        )}
      </div>

      {helperText && <p className="text-[10px] text-slate-400">{helperText}</p>}

      {/* Media Library Picker Modal */}
      {showGalleryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-3xl rounded-2xl border border-purple-500/40 p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-dark-border">
              <div className="flex items-center gap-2">
                <FolderOpen className="w-5 h-5 text-purple-400" />
                <h3 className="text-base font-black text-white">Select from Media Library</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGalleryModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {galleryLoading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-400 text-xs">
                <Loader2 className="w-6 h-6 animate-spin text-purple-400" />
                <span>Loading media assets...</span>
              </div>
            ) : galleryImages.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No images found in the gallery. Upload an image above to start.
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 max-h-96 overflow-y-auto p-1">
                {galleryImages.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onChange(img.relative_url || img.url);
                      setShowGalleryModal(false);
                    }}
                    className="p-2 rounded-xl bg-dark-bg border border-dark-border hover:border-purple-400 hover:bg-purple-950/30 flex flex-col items-center gap-1.5 transition-all text-left cursor-pointer group"
                  >
                    <div className="w-16 h-16 rounded-lg bg-black/40 flex items-center justify-center overflow-hidden">
                      <img
                        src={img.url}
                        alt={img.name}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-300 truncate w-full text-center">
                      {img.name}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex justify-end pt-3 border-t border-dark-border">
              <button
                type="button"
                onClick={() => setShowGalleryModal(false)}
                className="px-4 py-1.5 rounded-xl bg-dark-bg text-slate-300 text-xs font-bold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
