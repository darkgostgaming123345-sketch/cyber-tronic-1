import React, { useEffect, useState } from 'react';
import { Monitor, Plus, Save, Smartphone, Trash2, Upload } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Banner } from '../../types/cms';
import { compressImageToDataUrl } from '../../lib/imageUtils';
import { SmartImage } from '../SmartImage';

export const BannerCreator: React.FC = () => {
  const { banners, media, saveBanner, deleteBanner } = useApp();

  const [selectedId, setSelectedId] = useState<string>(banners[0]?.id || 'home-hero');
  const [draft, setDraft] = useState<Banner>(
    banners[0] || {
      id: 'home-hero',
      title: 'Precision LED Control Systems.',
      subtitle: 'Custom matrices, WiFi & SD card controllers, and addressable pixel hardware engineered in Sri Lanka.',
      kicker: 'Sri Lanka · Architectural & Event LED',
      ctaLabel: 'Shop LED Hardware',
      ctaUrl: '/shop',
      secondaryCtaLabel: 'Browse Themes',
      secondaryCtaUrl: '/themes',
      desktopImage: '/src/assets/images/hero_led_studio_1796721800274.jpg',
      mobileImage: '/src/assets/images/hero_led_studio_1796721800274.jpg',
      bgColor: '#111111',
      textColor: '#F7F7F3',
      fontFamily: 'Red Hat Text',
      fontSize: 44,
      overlayOpacity: 0.35,
      imagePosition: 'center center',
      slot: 'home-hero',
      published: true,
    }
  );
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const found = banners.find((b) => b.id === selectedId);
    if (found) setDraft(found);
  }, [selectedId, banners]);

  const handleImageUpload = async (
    target: 'desktopImage' | 'mobileImage',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 1280, 260_000);
      setDraft((prev) => ({ ...prev, [target]: compressed.dataUrl }));
      setStatusMsg('Compressed image loaded into preview.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      e.target.value = '';
    }
  };

  const handleCreateBanner = () => {
    const nextId = `banner-${Date.now()}`;
    const newBanner: Banner = {
      ...draft,
      id: nextId,
      title: 'New Promotional LED Banner',
      slot: 'promo-banner',
      published: false,
    };
    setDraft(newBanner);
    setSelectedId(nextId);
  };

  const handleSave = async (publishOverride?: boolean) => {
    setSaving(true);
    setStatusMsg('');
    try {
      const toSave: Banner = {
        ...draft,
        published: publishOverride !== undefined ? publishOverride : draft.published,
      };
      await saveBanner(toSave);
      setDraft(toSave);
      setStatusMsg(toSave.published ? 'Banner saved & published live.' : 'Banner draft saved.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Failed to save banner.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Top Toolbar */}
      <div className="p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedId}
            onChange={(e) => setSelectedId(e.target.value)}
            className="px-3.5 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-semibold"
          >
            {banners.map((b) => (
              <option key={b.id} value={b.id}>
                {b.title.slice(0, 36)} ({b.slot}) {b.published ? '· Live' : '· Draft'}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleCreateBanner}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Banner Slot</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-full border border-light-outline dark:border-dark-outline p-0.5">
            <button
              type="button"
              onClick={() => setPreviewDevice('desktop')}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                previewDevice === 'desktop' ? 'bg-accent text-on-accent font-semibold' : ''
              }`}
            >
              <Monitor className="w-3.5 h-3.5" /> Desktop
            </button>
            <button
              type="button"
              onClick={() => setPreviewDevice('mobile')}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                previewDevice === 'mobile' ? 'bg-accent text-on-accent font-semibold' : ''
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Mobile
            </button>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(false)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5" /> Save Draft
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold"
          >
            Publish Banner
          </button>
          {banners.length > 1 && draft.id !== 'home-hero' && (
            <button
              type="button"
              onClick={() => deleteBanner(draft.id)}
              className="p-2 rounded-full border border-light-outline dark:border-dark-outline text-error"
              title="Delete banner"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {statusMsg && (
        <div className="px-4 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-xs font-medium">
          {statusMsg}
        </div>
      )}

      {/* Interactive Live Preview + Controls */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Live Canvas Preview */}
        <div className="xl:col-span-7 flex flex-col gap-3">
          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Live {previewDevice === 'desktop' ? 'Desktop (1200px)' : 'Mobile (390px)'} Banner Preview
          </span>
          <div className="p-4 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container flex justify-center">
            <div
              style={{
                backgroundColor: draft.bgColor,
                color: draft.textColor,
                fontFamily: draft.fontFamily,
              }}
              className={`relative overflow-hidden rounded-lg border border-dark-outline transition-all ${
                previewDevice === 'mobile' ? 'w-[360px] min-h-[420px]' : 'w-full min-h-[340px]'
              }`}
            >
              <SmartImage
                src={previewDevice === 'mobile' ? draft.mobileImage || draft.desktopImage : draft.desktopImage}
                alt={draft.title}
                className={`absolute inset-0 w-full h-full object-cover ${
                  draft.imagePosition === 'center top'
                    ? 'object-top'
                    : draft.imagePosition === 'center bottom'
                    ? 'object-bottom'
                    : draft.imagePosition === 'left center'
                    ? 'object-left'
                    : draft.imagePosition === 'right center'
                    ? 'object-right'
                    : 'object-center'
                }`}
              />
              <div
                className="absolute inset-0"
                style={{ backgroundColor: draft.bgColor, opacity: draft.overlayOpacity }}
              />
              <div className="relative z-10 p-6 sm:p-8 flex flex-col justify-center gap-4 h-full min-h-[inherit]">
                <span className="font-mono text-xs opacity-90">{draft.kicker}</span>
                <h2
                  style={{
                    fontSize:
                      previewDevice === 'mobile'
                        ? `${Math.max(24, Math.round(draft.fontSize * 0.68))}px`
                        : `${draft.fontSize}px`,
                    lineHeight: 1.12,
                  }}
                  className="font-bold tracking-tight max-w-xl"
                >
                  {draft.title}
                </h2>
                <p className="text-sm opacity-90 max-w-lg leading-relaxed">{draft.subtitle}</p>
                <div className="flex flex-wrap items-center gap-3 pt-2">
                  {draft.ctaLabel && (
                    <span className="px-5 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold">
                      {draft.ctaLabel}
                    </span>
                  )}
                  {draft.secondaryCtaLabel && (
                    <span className="px-5 py-2 rounded-full border border-current text-xs font-semibold">
                      {draft.secondaryCtaLabel}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Graphical Banner Settings Panel */}
        <div className="xl:col-span-5 p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4">
          <h3 className="font-headline text-base font-semibold">Banner Design Controls</h3>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Kicker Label</span>
            <input
              type="text"
              value={draft.kicker}
              onChange={(e) => setDraft({ ...draft, kicker: e.target.value })}
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Banner Headline</span>
            <input
              type="text"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-xs font-semibold">Subtitle Text</span>
            <textarea
              rows={2}
              value={draft.subtitle}
              onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })}
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Primary Button Text</span>
              <input
                type="text"
                value={draft.ctaLabel}
                onChange={(e) => setDraft({ ...draft, ctaLabel: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Primary Link</span>
              <input
                type="text"
                value={draft.ctaUrl}
                onChange={(e) => setDraft({ ...draft, ctaUrl: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Secondary Button Text</span>
              <input
                type="text"
                value={draft.secondaryCtaLabel}
                onChange={(e) => setDraft({ ...draft, secondaryCtaLabel: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Secondary Link</span>
              <input
                type="text"
                value={draft.secondaryCtaUrl}
                onChange={(e) => setDraft({ ...draft, secondaryCtaUrl: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Font Family</span>
              <select
                value={draft.fontFamily}
                onChange={(e) => setDraft({ ...draft, fontFamily: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              >
                <option value="Red Hat Text">Red Hat Text</option>
                <option value="Instrument Sans">Instrument Sans</option>
                <option value="Red Hat Mono">Red Hat Mono</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Headline Size ({draft.fontSize}px)</span>
              <input
                type="range"
                min={24}
                max={72}
                value={draft.fontSize}
                onChange={(e) => setDraft({ ...draft, fontSize: Number(e.target.value) })}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Overlay Color</span>
              <input
                type="color"
                value={draft.bgColor}
                onChange={(e) => setDraft({ ...draft, bgColor: e.target.value })}
                className="w-full h-9 rounded border border-light-outline dark:border-dark-outline"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Text Color</span>
              <input
                type="color"
                value={draft.textColor}
                onChange={(e) => setDraft({ ...draft, textColor: e.target.value })}
                className="w-full h-9 rounded border border-light-outline dark:border-dark-outline"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Overlay Opacity ({Math.round(draft.overlayOpacity * 100)}%)</span>
              <input
                type="range"
                min={0}
                max={0.9}
                step={0.05}
                value={draft.overlayOpacity}
                onChange={(e) => setDraft({ ...draft, overlayOpacity: Number(e.target.value) })}
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-semibold">Image Focal Position</span>
              <select
                value={draft.imagePosition}
                onChange={(e) => setDraft({ ...draft, imagePosition: e.target.value })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              >
                <option value="center center">Center</option>
                <option value="center top">Top</option>
                <option value="center bottom">Bottom</option>
                <option value="left center">Left</option>
                <option value="right center">Right</option>
              </select>
            </label>
          </div>

          <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold">Desktop Image</span>
              <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-light-outline dark:border-dark-outline text-[11px] cursor-pointer">
                <Upload className="w-3 h-3" /> Upload
                <input type="file" accept="image/*" onChange={(e) => handleImageUpload('desktopImage', e)} className="hidden" />
              </label>
            </div>
            <input
              type="text"
              value={draft.desktopImage}
              onChange={(e) => setDraft({ ...draft, desktopImage: e.target.value })}
              className="px-3 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
            />

            <div className="flex items-center justify-between gap-2 mt-1">
              <span className="text-xs font-semibold">Mobile Image</span>
              <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-light-outline dark:border-dark-outline text-[11px] cursor-pointer">
                <Upload className="w-3 h-3" /> Upload
                <input type="file" accept="image/*" onChange={(e) => handleImageUpload('mobileImage', e)} className="hidden" />
              </label>
            </div>
            <input
              type="text"
              value={draft.mobileImage}
              onChange={(e) => setDraft({ ...draft, mobileImage: e.target.value })}
              className="px-3 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
            />

            {media.filter((m) => m.kind === 'image').length > 0 && (
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) setDraft({ ...draft, desktopImage: e.target.value });
                }}
                className="mt-1 px-3 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              >
                <option value="">Pick desktop image from Media Library…</option>
                {media
                  .filter((m) => m.kind === 'image')
                  .map((m) => (
                    <option key={m.id} value={m.url}>
                      {m.name}
                    </option>
                  ))}
              </select>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
