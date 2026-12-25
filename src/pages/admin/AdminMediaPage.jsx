import React, { useState, useEffect, useMemo, useRef } from 'react';
import api from '../../services/api';
import {
  Image as ImageIcon,
  Upload,
  UploadCloud,
  Trash2,
  Copy,
  Check,
  Search,
  Filter,
  RefreshCw,
  ExternalLink,
  Eye,
  X,
  FileImage,
  FolderOpen,
  Sparkles,
  Layers,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export const AdminMediaPage = () => {
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState('ALL'); // 'ALL' | 'uploads' | 'game_icons' | 'preset_banners'
  const [previewImage, setPreviewImage] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const fetchMedia = async () => {
    setLoading(true);
    try {
      const res = await api.get('/upload/gallery');
      if (res.data?.data?.images) {
        setMediaList(res.data.data.images);
      }
    } catch (err) {
      console.error('Failed to fetch media gallery:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleUploadFiles = async (files) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadProgress(10);
    try {
      const formData = new FormData();
      if (files.length === 1) {
        formData.append('image', files[0]);
        await api.post('/upload', formData, {
          onUploadProgress: (p) => {
            if (p.total) setUploadProgress(Math.round((p.loaded * 100) / p.total));
          }
        });
      } else {
        for (let i = 0; i < files.length; i++) {
          formData.append('images', files[i]);
        }
        await api.post('/upload/multiple', formData, {
          onUploadProgress: (p) => {
            if (p.total) setUploadProgress(Math.round((p.loaded * 100) / p.total));
          }
        });
      }
      fetchMedia();
    } catch (err) {
      alert(err.response?.data?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUploadFiles(e.dataTransfer.files);
    }
  };

  const handleDeleteImage = async (item) => {
    if (item.source !== 'uploads') {
      alert('Built-in system assets cannot be deleted.');
      return;
    }
    if (!window.confirm(`Are you sure you want to delete '${item.filename}'?`)) return;

    try {
      await api.delete(`/upload/${item.filename}`);
      fetchMedia();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete image');
    }
  };

  const handleCopyUrl = (item) => {
    const targetUrl = item.relative_url || item.url;
    navigator.clipboard.writeText(targetUrl);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredMedia = useMemo(() => {
    let list = mediaList;
    if (sourceFilter !== 'ALL') {
      list = list.filter(m => m.source === sourceFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(m => m.name.toLowerCase().includes(q) || m.filename.toLowerCase().includes(q));
    }
    return list;
  }, [mediaList, sourceFilter, searchQuery]);

  const stats = useMemo(() => {
    const total = mediaList.length;
    const uploads = mediaList.filter(m => m.source === 'uploads').length;
    const gameIcons = mediaList.filter(m => m.source === 'game_icons').length;
    const banners = mediaList.filter(m => m.source === 'preset_banners').length;
    return { total, uploads, gameIcons, banners };
  }, [mediaList]);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* 1. Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <ImageIcon className="w-5 h-5" />
            </div>
            <h1 className="text-2xl font-black text-white">Media Library & Image Manager</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Upload, preview, organize and copy image assets for Games, Products, Banners and Storefront.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchMedia}
            disabled={loading}
            className="p-2 rounded-xl bg-dark-bg border border-dark-border text-slate-300 hover:text-white transition-all cursor-pointer"
            title="Refresh Media Gallery"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>{uploading ? `Uploading (${uploadProgress}%)...` : 'Upload Images'}</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                handleUploadFiles(e.target.files);
              }
            }}
            className="hidden"
          />
        </div>
      </div>

      {/* 2. Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`p-6 rounded-2xl border-2 border-dashed transition-all text-center cursor-pointer ${
          dragOver
            ? 'bg-cyan-950/40 border-cyan-400 ring-4 ring-cyan-400/20'
            : 'glass-card border-dark-border/80 hover:border-cyan-500/50'
        }`}
      >
        <div className="max-w-md mx-auto space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mx-auto text-cyan-400">
            <UploadCloud className="w-6 h-6 animate-bounce" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">
              Drop your images here, or <span className="text-cyan-400 underline">browse files</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Supports PNG, JPG, WEBP, GIF, SVG up to 10MB each. Upload single or multiple images at once.
            </p>
          </div>
        </div>
      </div>

      {/* 3. Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="glass-card p-3.5 rounded-xl border border-dark-border/60">
          <div className="text-[11px] font-semibold text-slate-400">Total Media Assets</div>
          <div className="text-xl font-black text-white mt-1">{stats.total}</div>
        </div>
        <div className="glass-card p-3.5 rounded-xl border border-cyan-500/30">
          <div className="text-[11px] font-semibold text-cyan-400">Uploaded by Admin</div>
          <div className="text-xl font-black text-white mt-1">{stats.uploads}</div>
        </div>
        <div className="glass-card p-3.5 rounded-xl border border-amber-500/30">
          <div className="text-[11px] font-semibold text-amber-400">Official Game Icons</div>
          <div className="text-xl font-black text-white mt-1">{stats.gameIcons}</div>
        </div>
        <div className="glass-card p-3.5 rounded-xl border border-purple-500/30">
          <div className="text-[11px] font-semibold text-purple-400">Banners & Promos</div>
          <div className="text-xl font-black text-white mt-1">{stats.banners}</div>
        </div>
      </div>

      {/* 4. Filters & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1">
          {[
            { id: 'ALL', label: 'All Assets', count: stats.total },
            { id: 'uploads', label: 'Uploaded', count: stats.uploads },
            { id: 'game_icons', label: 'Game Icons', count: stats.gameIcons },
            { id: 'preset_banners', label: 'Banners', count: stats.banners }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSourceFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                sourceFilter === tab.id
                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                  : 'bg-dark-bg border border-dark-border text-slate-400 hover:text-white'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search image name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-dark-bg border border-dark-border text-white text-xs focus:outline-none focus:border-cyan-400"
          />
        </div>
      </div>

      {/* 5. Media Grid */}
      {loading ? (
        <div className="py-16 text-center text-slate-400 space-y-3">
          <div className="w-8 h-8 border-3 border-cyan-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs">Loading media assets...</p>
        </div>
      ) : filteredMedia.length === 0 ? (
        <div className="glass-card p-12 text-center rounded-2xl border border-dark-border text-slate-400 space-y-2">
          <FileImage className="w-10 h-10 mx-auto text-slate-600" />
          <p className="text-sm font-bold text-white">No media files found</p>
          <p className="text-xs">Upload images using the drag & drop area above.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {filteredMedia.map((item) => {
            const isCopied = copiedId === item.id;
            const isUpload = item.source === 'uploads';

            return (
              <div
                key={item.id}
                className="group glass-card rounded-2xl border border-dark-border/80 overflow-hidden hover:border-cyan-500/50 transition-all flex flex-col justify-between"
              >
                {/* Thumbnail */}
                <div
                  onClick={() => setPreviewImage(item)}
                  className="relative h-32 bg-black/50 flex items-center justify-center p-2 cursor-pointer overflow-hidden"
                >
                  <img
                    src={item.url}
                    alt={item.name}
                    className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = '/assets/games/free-fire-kh.png';
                    }}
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <span className="p-1.5 rounded-lg bg-white/20 backdrop-blur text-white">
                      <Eye className="w-4 h-4" />
                    </span>
                  </div>
                  {/* Badge */}
                  <div className="absolute top-1.5 left-1.5">
                    <span className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                      item.source === 'uploads' ? 'bg-cyan-500 text-slate-950' :
                      item.source === 'game_icons' ? 'bg-amber-500 text-slate-950' : 'bg-purple-500 text-white'
                    }`}>
                      {item.source === 'uploads' ? 'Upload' : item.source === 'game_icons' ? 'Game' : 'Banner'}
                    </span>
                  </div>
                </div>

                {/* Info & Actions */}
                <div className="p-2.5 space-y-1.5 border-t border-dark-border/60 bg-[#090d16]">
                  <div className="text-[11px] font-bold text-white truncate" title={item.name}>
                    {item.name}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-slate-400">
                    <span>{item.size ? `${(item.size / 1024).toFixed(0)} KB` : 'Asset'}</span>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      onClick={() => handleCopyUrl(item)}
                      className={`flex-1 py-1 px-2 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                        isCopied
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-dark-bg hover:bg-cyan-500 hover:text-slate-950 text-slate-300 border border-dark-border'
                      }`}
                    >
                      {isCopied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{isCopied ? 'Copied!' : 'Copy URL'}</span>
                    </button>

                    {isUpload && (
                      <button
                        onClick={() => handleDeleteImage(item)}
                        className="p-1 rounded-lg bg-dark-bg hover:bg-rose-500/20 text-rose-400 border border-dark-border transition-all cursor-pointer"
                        title="Delete image"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. Lightbox Preview Modal */}
      {previewImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in">
          <div className="glass-card max-w-2xl w-full rounded-2xl border border-cyan-500/40 p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-dark-border">
              <div className="font-bold text-white text-sm truncate max-w-md">
                {previewImage.name}
              </div>
              <button
                onClick={() => setPreviewImage(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="h-80 bg-black/60 rounded-xl border border-dark-border flex items-center justify-center p-4 overflow-hidden">
              <img
                src={previewImage.url}
                alt={previewImage.name}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            <div className="p-3 rounded-xl bg-dark-bg border border-dark-border space-y-2">
              <div className="text-[11px] text-slate-400 flex items-center justify-between">
                <span>Public Image URL / Path:</span>
                <span>{previewImage.size ? `${(previewImage.size / 1024).toFixed(1)} KB` : ''}</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={previewImage.relative_url || previewImage.url}
                  className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-dark-border font-mono text-cyan-400 text-xs"
                />
                <button
                  onClick={() => handleCopyUrl(previewImage)}
                  className="px-4 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shrink-0 flex items-center gap-1.5 cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
