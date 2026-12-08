import React, { useEffect, useMemo, useState } from 'react';
import { Download, Eye, Heart, Search, X } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { ThemePreviewGraphic } from '../components/ThemePreviewGraphic';
import { useApp } from '../context/AppContext';
import type { LedTheme, LedThemeCategory } from '../types/cms';

const CATEGORIES: ('All' | LedThemeCategory)[] = [
  'All',
  'Square',
  'Radial',
  '3/4 Arc',
  'Circular',
  'Custom Patterns',
  'Special Designs',
];

export const ThemesPage: React.FC = () => {
  const { themes, favorites, toggleFavorite, siteSettings } = useApp();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | LedThemeCategory>('All');
  const [dimensionFilter, setDimensionFilter] = useState<'All' | '31x12' | '19x6' | 'Favorites'>('All');
  const [onlyPopular, setOnlyPopular] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const [previewTheme, setPreviewTheme] = useState<LedTheme | null>(null);

  useEffect(() => {
    document.title = `LED Themes — ${siteSettings.companyName}`;
  }, [siteSettings.companyName]);

  const publishedThemes = useMemo(() => themes.filter((t) => t.published), [themes]);

  const filteredThemes = useMemo(() => {
    return publishedThemes.filter((t) => {
      if (category !== 'All' && t.category !== category) return false;
      if (dimensionFilter === '31x12' && !t.dimensions.includes('31x12')) return false;
      if (dimensionFilter === '19x6' && !t.dimensions.includes('19x6')) return false;
      if (dimensionFilter === 'Favorites' && !favorites.includes(`theme:${t.id}`)) return false;
      if (onlyPopular && !t.isPopular) return false;
      if (onlyNew && !t.isNew) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          t.title.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q) ||
          t.dimensions.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [publishedThemes, category, dimensionFilter, onlyPopular, onlyNew, search, favorites]);

  const handleDownloadTheme = (theme: LedTheme) => {
    const payload = [
      `# CYBER TRONIC LED THEME EXPORT`,
      `# Powered by ${siteSettings.brandingLine1} / ${siteSettings.brandingLine2}`,
      `TITLE=${theme.title}`,
      `CATEGORY=${theme.category}`,
      `DIMENSIONS=${theme.dimensions}`,
      `PIXELS=${theme.pixelCount}`,
      `FORMAT=${theme.fileFormat}`,
      `DESCRIPTION=${theme.description}`,
      `CHIPSET=WS2812B/WS2811`,
      `FRAME_001=B7F000,111111,F7F7F3`,
    ].join('\n');
    const blob = new Blob([payload], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${theme.title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.led`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <PublicLayout>
      {/* Header + Search */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-3xl lg:text-4xl font-bold tracking-tight">
            LED Themes &amp; Pattern Layouts
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 max-w-prose">
            Calibrated Square, Radial, 3/4 Arc, Circular, Custom Patterns, and Special Designs for 31x12 (2ft) and 19x6 (1ft) installations.
          </p>
        </div>

        <label className="relative flex items-center w-full lg:w-80">
          <Search className="w-4 h-4 text-muted absolute left-3.5 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search patterns, 31x12, radial..."
            className="w-full pl-10 pr-4 py-2 min-h-[40px] rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-sm placeholder:text-muted focus:outline-none focus:border-light-primary dark:focus:border-accent"
          />
        </label>
      </section>

      {/* Filter Controls */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div role="tablist" aria-label="Theme categories" className="flex flex-wrap items-center gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
                category === cat
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low hover:border-light-primary dark:hover:border-accent'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['All', '31x12', '19x6', 'Favorites'] as const).map((dim) => (
            <button
              key={dim}
              type="button"
              onClick={() => setDimensionFilter(dim)}
              className={`px-3 py-1.5 rounded-full font-mono text-xs transition-colors whitespace-nowrap ${
                dimensionFilter === dim
                  ? 'bg-accent text-on-accent font-semibold'
                  : 'border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low'
              }`}
            >
              {dim === '31x12' ? '31x12 · 2ft' : dim === '19x6' ? '19x6 · 1ft' : dim}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setOnlyPopular((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              onlyPopular
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'border border-light-outline dark:border-dark-outline'
            }`}
          >
            Popular
          </button>
          <button
            type="button"
            onClick={() => setOnlyNew((v) => !v)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
              onlyNew
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'border border-light-outline dark:border-dark-outline'
            }`}
          >
            New Designs
          </button>
        </div>
      </section>

      {/* Grid */}
      {filteredThemes.length === 0 ? (
        <div className="p-12 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-center flex flex-col items-center gap-3">
          <p className="font-headline text-lg font-semibold">No LED themes match your current filters</p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setDimensionFilter('All');
              setOnlyPopular(false);
              setOnlyNew(false);
              setSearch('');
            }}
            className="px-4 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredThemes.map((t) => {
            const isFav = favorites.includes(`theme:${t.id}`);
            return (
              <article
                key={t.id}
                className="flex flex-col justify-between gap-4 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <span>{t.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{t.dimensions}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorite('theme', t.id)}
                    aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                    className={`p-1.5 rounded-full transition-colors ${
                      isFav
                        ? 'text-error'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    <Heart className="w-4 h-4" fill={isFav ? 'currentColor' : 'none'} />
                  </button>
                </div>

                <ThemePreviewGraphic theme={t} />

                <div>
                  <h2 className="font-headline text-lg font-semibold">{t.title}</h2>
                  <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    {t.description}
                  </p>
                  <div className="mt-2 font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {t.pixelCount} pixels · {t.fileFormat}
                  </div>
                </div>

                <footer className="flex items-center justify-between gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <button
                    type="button"
                    onClick={() => setPreviewTheme(t)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold hover:border-light-primary dark:hover:border-accent"
                  >
                    <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadTheme(t)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-xs font-semibold transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download</span>
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      {previewTheme && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={previewTheme.title}
        >
          <div className="max-w-xl w-full rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low p-6 flex flex-col gap-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-headline text-xl font-bold">{previewTheme.title}</h3>
                <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                  {previewTheme.category} · {previewTheme.dimensions} · {previewTheme.pixelCount} pixels
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewTheme(null)}
                aria-label="Close preview"
                className="p-2 rounded-full border border-light-outline dark:border-dark-outline"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ThemePreviewGraphic theme={previewTheme} className="aspect-[16/9]" />

            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {previewTheme.description}
            </p>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => toggleFavorite('theme', previewTheme.id)}
                className="px-4 py-2 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold"
              >
                {favorites.includes(`theme:${previewTheme.id}`) ? 'Favorited' : 'Add to Favorites'}
              </button>
              <button
                type="button"
                onClick={() => handleDownloadTheme(previewTheme)}
                className="px-5 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold"
              >
                Download Pattern File
              </button>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
};
