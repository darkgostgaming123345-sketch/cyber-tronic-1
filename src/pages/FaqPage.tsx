import React, { useEffect, useMemo, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { useApp } from '../context/AppContext';

export const FaqPage: React.FC = () => {
  const { faqs, siteSettings } = useApp();
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    document.title = `FAQ — ${siteSettings.companyName}`;
  }, [siteSettings.companyName]);

  const published = useMemo(
    () => faqs.filter((f) => f.published).sort((a, b) => a.sortOrder - b.sortOrder),
    [faqs]
  );

  const filtered = useMemo(() => {
    if (!search.trim()) return published;
    const q = search.toLowerCase();
    return published.filter(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        f.answer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
    );
  }, [published, search]);

  return (
    <PublicLayout>
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-3xl lg:text-4xl font-bold tracking-tight">
            Frequently Asked Questions
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Answers on WS2812B power sizing, 31x12 / 19x6 LED themes, delivery in LKR, and hardware controllers.
          </p>
        </div>

        <label className="relative flex items-center w-full md:w-80">
          <Search className="w-4 h-4 text-muted absolute left-3.5 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search questions..."
            className="w-full pl-10 pr-4 py-2 min-h-[40px] rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-sm"
          />
        </label>
      </section>

      <div className="flex flex-col gap-3 max-w-3xl">
        {filtered.map((item) => {
          const isOpen = openId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
              >
                <div>
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.category}
                  </span>
                  <h2 className="font-headline text-base font-semibold mt-0.5">{item.question}</h2>
                </div>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                />
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed border-t border-light-outline-variant dark:border-dark-outline-variant">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </PublicLayout>
  );
};
