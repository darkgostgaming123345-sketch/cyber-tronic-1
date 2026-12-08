import React, { useEffect, useMemo, useState } from 'react';
import { MapPin, X } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { SmartImage } from '../components/SmartImage';
import { useApp } from '../context/AppContext';
import type { ProjectItem } from '../types/cms';

export const ProjectsPage: React.FC = () => {
  const { projects, siteSettings } = useApp();
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  useEffect(() => {
    document.title = `Projects & Gallery — ${siteSettings.companyName}`;
  }, [siteSettings.companyName]);

  const published = useMemo(() => projects.filter((p) => p.published), [projects]);
  const categories = useMemo(
    () => ['All', ...Array.from(new Set(published.map((p) => p.category)))],
    [published]
  );
  const filtered = useMemo(
    () => (category === 'All' ? published : published.filter((p) => p.category === category)),
    [published, category]
  );

  return (
    <PublicLayout>
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-3xl lg:text-4xl font-bold tracking-tight">
            Projects &amp; Gallery
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Architectural facades, hospitality lighting, and cultural festival pixel installations across Sri Lanka.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${
                category === cat
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'border border-light-outline dark:border-dark-outline'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((proj) => (
          <article
            key={proj.id}
            onClick={() => setSelected(proj)}
            className="cursor-pointer rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden flex flex-col justify-between hover:border-light-primary dark:hover:border-accent transition-colors"
          >
            <SmartImage
              src={proj.imageUrl}
              alt={proj.title}
              className="w-full aspect-[16/10] object-cover"
            />
            <div className="p-5 flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span>{proj.category}</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3" /> {proj.location}
                </span>
              </div>
              <h2 className="font-headline text-lg font-bold">{proj.title}</h2>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {proj.summary}
              </p>
              <p className="font-mono text-xs text-light-on-surface dark:text-dark-on-surface pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                {proj.specs}
              </p>
            </div>
          </article>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-w-2xl w-full rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
            <div className="relative">
              <SmartImage src={selected.imageUrl} alt={selected.title} className="w-full aspect-[16/9] object-cover" />
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close"
                className="absolute top-3 right-3 p-2 rounded-full bg-black/70 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-3">
              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {selected.category} · {selected.location}
              </span>
              <h3 className="font-headline text-2xl font-bold">{selected.title}</h3>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {selected.summary}
              </p>
              <p className="font-mono text-xs p-3 rounded bg-light-surface-container dark:bg-dark-surface-container">
                {selected.specs}
              </p>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
};
