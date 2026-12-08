import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Edit3,
  Eye,
  FileCode,
  Image as ImageIcon,
  Plus,
  Search,
  Trash2,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { MediaAsset } from '../../types/cms';
import { compressImageToDataUrl, formatBytes } from '../../lib/imageUtils';
import { SmartImage } from '../SmartImage';

interface MediaLibraryModuleProps {
  onSelectAsset?: (url: string) => void;
  compact?: boolean;
}

export const MediaLibraryModule: React.FC<MediaLibraryModuleProps> = ({
  onSelectAsset,
  compact = false,
}) => {
  const { media, saveMedia, deleteMedia } = useApp();

  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | MediaAsset['kind']>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAsset | null>(null);
  const [editingAsset, setEditingAsset] = useState<MediaAsset | null>(null);

  const [newName, setNewName] = useState('');
  const [newKind, setNewKind] = useState<MediaAsset['kind']>('image');
  const [newCategory, setNewCategory] = useState('Studio Uploads');
  const [newUrl, setNewUrl] = useState('');
  const [uploadError, setUploadError] = useState('');
  const [saving, setSaving] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return media.filter((m) => {
      if (kindFilter !== 'all' && m.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.kind.toLowerCase().includes(q)
      );
    });
  }, [media, search, kindFilter]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setSaving(true);
    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      if (file.type.startsWith('image/')) {
        const compressed = await compressImageToDataUrl(file);
        const asset: MediaAsset = {
          id: `media-${Date.now()}`,
          name: file.name,
          kind: ext === 'svg' ? 'svg' : 'image',
          category: newCategory || 'Studio Uploads',
          url: compressed.dataUrl,
          mimeType: file.type || 'image/jpeg',
          sizeBytes: compressed.sizeBytes,
          dimensions: `${compressed.width}x${compressed.height}`,
        };
        await saveMedia(asset);
      } else if (ext === 'led' || ext === 'cfg' || ext === 'json' || file.type.startsWith('text/')) {
        const text = await file.text();
        if (text.length > 280_000) {
          throw new Error('Pattern file exceeds 280 KB Firestore free-tier limit.');
        }
        const dataUrl = `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`;
        const asset: MediaAsset = {
          id: `media-${Date.now()}`,
          name: file.name,
          kind: 'led',
          category: 'LED Patterns',
          url: dataUrl,
          mimeType: 'text/plain',
          sizeBytes: text.length,
          dimensions: 'Pattern Data',
        };
        await saveMedia(asset);
      } else {
        throw new Error(
          'Videos & large binaries should be linked by HTTPS URL below to stay within the Firebase Spark free tier.'
        );
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setSaving(false);
      e.target.value = '';
    }
  };

  const handleAddExternal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newUrl.trim()) {
      setUploadError('Please provide both an asset name and a valid URL.');
      return;
    }
    setUploadError('');
    setSaving(true);
    try {
      await saveMedia({
        id: `media-${Date.now()}`,
        name: newName.trim(),
        kind: newKind,
        category: newCategory.trim() || 'External Media',
        url: newUrl.trim(),
        mimeType: newKind === 'video' ? 'video/mp4' : newKind === 'svg' ? 'image/svg+xml' : 'image/jpeg',
        sizeBytes: newUrl.length,
      });
      setNewName('');
      setNewUrl('');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Could not save asset URL.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingAsset) return;
    setSaving(true);
    try {
      await saveMedia(editingAsset);
      setEditingAsset(null);
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = (asset: MediaAsset) => {
    navigator.clipboard.writeText(asset.url);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-headline text-lg font-semibold">Upload &amp; Free-Tier Media Registry</h2>
            <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
              Images are auto-compressed below 280 KB for Firebase Spark free-tier storage. Videos and large assets can be registered by HTTPS URL.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold cursor-pointer hover:opacity-90">
            <Upload className="w-4 h-4" aria-hidden="true" />
            <span>{saving ? 'Processing...' : 'Upload Image / SVG / .LED'}</span>
            <input
              type="file"
              accept="image/*,.svg,.led,.cfg,.json"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        <form onSubmit={handleAddExternal} className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Asset name (e.g. Stage LED Demo MP4)"
            className="md:col-span-3 px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
          />
          <select
            value={newKind}
            onChange={(e) => setNewKind(e.target.value as MediaAsset['kind'])}
            className="md:col-span-2 px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
          >
            <option value="image">Image</option>
            <option value="video">Video URL</option>
            <option value="svg">SVG Graphic</option>
            <option value="led">.LED Pattern</option>
          </select>
          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="Category"
            className="md:col-span-2 px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
          />
          <input
            type="text"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder="https://... or /src/assets/images/..."
            className="md:col-span-3 px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
          />
          <button
            type="submit"
            disabled={saving}
            className="md:col-span-2 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add URL</span>
          </button>
        </form>

        {uploadError && <p className="text-xs text-error">{uploadError}</p>}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search media assets by name or category..."
            className="w-full pl-9 pr-3 py-2 rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-xs"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'image', 'video', 'svg', 'led'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setKindFilter(k)}
              className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-colors ${
                kindFilter === k
                  ? 'bg-accent text-on-accent font-semibold'
                  : 'border border-light-outline dark:border-dark-outline hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
              }`}
            >
              {k === 'all' ? 'All Media' : k}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-4'} gap-4`}>
        {filtered.map((asset) => (
          <article
            key={asset.id}
            className="rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden flex flex-col justify-between"
          >
            <div className="relative aspect-[4/3] bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center overflow-hidden">
              {asset.kind === 'image' || asset.kind === 'svg' ? (
                <SmartImage
                  src={asset.url}
                  alt={asset.name}
                  className="w-full h-full object-cover"
                />
              ) : asset.kind === 'video' ? (
                <div className="flex flex-col items-center gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <Video className="w-8 h-8" aria-hidden="true" />
                  <span className="font-mono text-xs">Video Stream</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <FileCode className="w-8 h-8" aria-hidden="true" />
                  <span className="font-mono text-xs">.LED Pattern</span>
                </div>
              )}
              <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/75 text-white font-mono text-[10px] uppercase">
                {asset.kind}
              </span>
            </div>

            <div className="p-3.5 flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="text-xs font-semibold truncate">{asset.name}</h3>
                  <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                    {asset.category} · {asset.dimensions || formatBytes(asset.sizeBytes)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                {onSelectAsset && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset(asset.url)}
                    className="px-2.5 py-1 rounded-full bg-accent text-on-accent text-[11px] font-semibold"
                  >
                    Use Asset
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleCopy(asset)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-light-outline dark:border-dark-outline text-[11px] hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                  title="Copy URL"
                >
                  {copiedId === asset.id ? <Check className="w-3 h-3 text-success" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === asset.id ? 'Copied' : 'URL'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewAsset(asset)}
                  className="p-1.5 rounded-full border border-light-outline dark:border-dark-outline hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                  title="Preview"
                >
                  <Eye className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setEditingAsset(asset)}
                  className="p-1.5 rounded-full border border-light-outline dark:border-dark-outline hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
                  title="Edit / Replace"
                >
                  <Edit3 className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteMedia(asset.id)}
                  className="p-1.5 rounded-full border border-light-outline dark:border-dark-outline text-error hover:bg-error/10 ml-auto"
                  title="Delete"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="p-10 rounded-md border border-dashed border-light-outline dark:border-dark-outline text-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-60" />
          No media assets match your filter. Upload a compressed image or add an asset URL above.
        </div>
      )}

      {/* Preview Modal */}
      {previewAsset && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full rounded-lg border border-dark-outline bg-light-surface dark:bg-dark-surface p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-lg font-semibold truncate">{previewAsset.name}</h3>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                className="p-1.5 rounded-full border border-light-outline dark:border-dark-outline"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="rounded bg-black/90 flex items-center justify-center max-h-[60vh] overflow-hidden">
              {previewAsset.kind === 'video' ? (
                <video src={previewAsset.url} controls className="max-h-[55vh] w-full" />
              ) : previewAsset.kind === 'led' ? (
                <pre className="p-4 text-xs font-mono text-accent overflow-auto max-h-[50vh] w-full">
                  {previewAsset.url.startsWith('data:')
                    ? decodeURIComponent(previewAsset.url.split(',')[1] || '')
                    : previewAsset.url}
                </pre>
              ) : (
                <SmartImage src={previewAsset.url} alt={previewAsset.name} className="max-h-[55vh] object-contain" />
              )}
            </div>
            <div className="text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant break-all">
              URL: {previewAsset.url.slice(0, 140)}
              {previewAsset.url.length > 140 ? '…' : ''}
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingAsset && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEdit}
            className="max-w-lg w-full rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface p-6 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-lg font-semibold">Edit / Replace Media Asset</h3>
              <button
                type="button"
                onClick={() => setEditingAsset(null)}
                className="p-1.5 rounded-full border border-light-outline dark:border-dark-outline"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Asset Name</span>
              <input
                type="text"
                value={editingAsset.name}
                onChange={(e) => setEditingAsset({ ...editingAsset, name: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Category</span>
              <input
                type="text"
                value={editingAsset.category}
                onChange={(e) => setEditingAsset({ ...editingAsset, category: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Asset URL / Data URI</span>
              <input
                type="text"
                value={editingAsset.url}
                onChange={(e) => setEditingAsset({ ...editingAsset, url: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-xs font-mono"
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingAsset(null)}
                className="px-4 py-2 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
