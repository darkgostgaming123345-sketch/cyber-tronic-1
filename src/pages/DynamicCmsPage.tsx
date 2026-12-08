import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout';
import { PageSectionRenderer } from '../components/PageSectionRenderer';
import { useApp } from '../context/AppContext';

export const DynamicCmsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { pages, siteSettings } = useApp();

  const page = pages.find((p) => p.slug === slug && p.status === 'published');

  useEffect(() => {
    document.title = page?.seoTitle || `${page?.title || 'Page'} — ${siteSettings.companyName}`;
  }, [page, siteSettings.companyName]);

  if (!page) {
    return (
      <PublicLayout>
        <div className="p-12 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-center flex flex-col items-center gap-4">
          <h1 className="font-headline text-2xl font-bold">Page not found</h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            This CMS page has not been published yet.
          </p>
          <Link to="/" className="px-5 py-2 rounded-full bg-accent text-on-accent text-sm font-semibold">
            Return Home
          </Link>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <PageSectionRenderer sections={page.sections} />
    </PublicLayout>
  );
};
