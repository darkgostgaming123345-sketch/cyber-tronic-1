import React, { useEffect, useMemo, useState } from 'react';
import { Download, Heart, Pause, Play, Search, Sliders } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { EffectCanvas } from '../components/EffectCanvas';
import { useApp } from '../context/AppContext';
import type { LedEffect } from '../types/cms';

export const EffectsPage: React.FC = () => {
  const { effects, favorites, toggleFavorite, siteSettings } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedEffect, setSelectedEffect] = useState<LedEffect | null>(null);
  const [speedOverride, setSpeedOverride] = useState<number>(5);
  const [primaryOverride, setPrimaryOverride] = useState<string>('#B7F000');
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    document.title = `Effects Library — ${siteSettings.companyName}`;
  }, [siteSettings.companyName]);

  const published = useMemo(() => effects.filter((e) => e.published), [effects]);

  useEffect(() => {
    if (!selectedEffect && published.length > 0) {
      setSelectedEffect(published[0]);
      setSpeedOverride(published[0].speedDefault);
      setPrimaryOverride(published[0].primaryColor);
    }
  }, [published, selectedEffect]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(published.map((e) => e.category)))],
    [published]
  );

  const filtered = useMemo(() => {
    return published.filter((e) => {
      if (category === 'Favorites' && !favorites.includes(`effect:${e.id}`)) return false;
      if (category !== 'All' && category !== 'Favorites' && e.category !== category) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          e.title.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.compatibility.toLowerCase().includes(q) ||
          e.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [published, category, search, favorites]);

  const handleSelectEffect = (fx: LedEffect) => {
    setSelectedEffect(fx);
    setSpeedOverride(fx.speedDefault);
    setPrimaryOverride(fx.primaryColor);
    setPaused(false);
  };

  const handleDownloadEffect = (fx: LedEffect) => {
    const content = JSON.stringify(
      {
        generator: 'CYBER TRONIC Effects Engine',
        credits: [siteSettings.brandingLine1, siteSettings.brandingLine2],
        id: fx.id,
        title: fx.title,
        category: fx.category,
        animationType: fx.animationType,
        primaryColor: fx.id === selectedEffect?.id ? primaryOverride : fx.primaryColor,
        secondaryColor: fx.secondaryColor,
        speed: fx.id === selectedEffect?.id ? speedOverride : fx.speedDefault,
        compatibility: fx.compatibility,
      },
      null,
      2
    );
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${fx.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_effect.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PublicLayout>
      {/* Header */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-3xl lg:text-4xl font-bold tracking-tight">
            Effects Library
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 max-w-prose">
            Real-time animated LED effects with hardware compatibility specs, interactive preview window, and downloadable effect profiles.
          </p>
        </div>

        <label className="relative flex items-center w-full lg:w-80">
          <Search className="w-4 h-4 text-muted absolute left-3.5 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search effects, WS2812B, wave..."
            className="w-full pl-10 pr-4 py-2 min-h-[40px] rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-sm placeholder:text-muted focus:outline-none focus:border-light-primary dark:focus:border-accent"
          />
        </label>
      </section>

      {/* Interactive Live Preview Window */}
      {selectedEffect && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <div className="lg:col-span-7">
            <EffectCanvas
              animationType={selectedEffect.animationType}
              primaryColor={primaryOverride}
              secondaryColor={selectedEffect.secondaryColor}
              speed={speedOverride}
              paused={paused}
              className="w-full aspect-[16/9] rounded-md bg-[#111111]"
            />
          </div>
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Preview Window · {selectedEffect.category}
              </span>
              <h2 className="font-headline text-2xl font-bold">{selectedEffect.title}</h2>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {selectedEffect.description}
              </p>
              <p className="font-mono text-xs text-light-on-surface dark:text-dark-on-surface pt-1">
                Compatibility: {selectedEffect.compatibility}
              </p>
            </div>

            <div className="flex flex-col gap-3 p-4 rounded bg-light-surface-container dark:bg-dark-surface-container">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" /> Speed
                </span>
                <span className="font-mono tabular-nums">{speedOverride}x</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={speedOverride}
                onChange={(e) => setSpeedOverride(Number(e.target.value))}
                className="w-full accent-[#111111] dark:accent-[#B7F000]"
              />
              <div className="flex items-center justify-between text-xs font-semibold pt-1">
                <span>Primary Pixel Color</span>
                <input
                  type="color"
                  value={primaryOverride}
                  onChange={(e) => setPrimaryOverride(e.target.value)}
                  className="w-8 h-6 rounded border-0 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPaused((p) => !p)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold"
              >
                {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                <span>{paused ? 'Resume' : 'Pause'}</span>
              </button>
              <button
                type="button"
                onClick={() => toggleFavorite('effect', selectedEffect.id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold"
              >
                <Heart
                  className="w-3.5 h-3.5 text-error"
                  fill={favorites.includes(`effect:${selectedEffect.id}`) ? 'currentColor' : 'none'}
                />
                <span>{favorites.includes(`effect:${selectedEffect.id}`) ? 'Saved' : 'Favorite'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadEffect(selectedEffect)}
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Effect</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Category Filter */}
      <section className="flex flex-wrap items-center gap-2">
        {[...categories, 'Favorites'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              category === cat
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low'
            }`}
          >
            {cat}
          </button>
        ))}
      </section>

      {/* Effects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((fx) => {
          const isFav = favorites.includes(`effect:${fx.id}`);
          const isSelected = selectedEffect?.id === fx.id;
          return (
            <article
              key={fx.id}
              className={`flex flex-col justify-between gap-4 p-5 rounded-md border transition-colors bg-light-surface-container-low dark:bg-dark-surface-container-low ${
                isSelected
                  ? 'border-light-primary dark:border-accent'
                  : 'border-light-outline dark:border-dark-outline'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {fx.category}
                </span>
                <button
                  type="button"
                  onClick={() => toggleFavorite('effect', fx.id)}
                  aria-label={isFav ? 'Remove from favorites' : 'Favorite effect'}
                  className={isFav ? 'text-error' : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'}
                >
                  <Heart className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleSelectEffect(fx)}
                className="text-left focus:outline-none"
              >
                <EffectCanvas
                  animationType={fx.animationType}
                  primaryColor={fx.primaryColor}
                  secondaryColor={fx.secondaryColor}
                  speed={fx.speedDefault}
                />
              </button>

              <div>
                <h3 className="font-headline text-lg font-semibold">{fx.title}</h3>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  {fx.description}
                </p>
                <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
                  {fx.compatibility}
                </p>
              </div>

              <footer className="flex items-center justify-between gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                <button
                  type="button"
                  onClick={() => handleSelectEffect(fx)}
                  className="px-3.5 py-1.5 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold hover:border-light-primary dark:hover:border-accent"
                >
                  Load in Preview
                </button>
                <button
                  type="button"
                  onClick={() => handleDownloadEffect(fx)}
                  className="px-4 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-xs font-semibold transition-colors"
                >
                  Download
                </button>
              </footer>
            </article>
          );
        })}
      </div>
    </PublicLayout>
  );
};
