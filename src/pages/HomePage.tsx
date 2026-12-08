import React, { useEffect } from 'react';
import { PublicLayout } from '../components/PublicLayout';
import { PageSectionRenderer } from '../components/PageSectionRenderer';
import { useApp } from '../context/AppContext';

export const HomePage: React.FC = () => {
  const { pages, siteSettings } = useApp();
  const homePage = pages.find((p) => p.slug === 'home') || pages[0];

  useEffect(() => {
    document.title = homePage?.seoTitle || siteSettings.seoTitle || 'CYBER TRONIC';
  }, [homePage, siteSettings.seoTitle]);

  return (
    <PublicLayout>
      {homePage ? (
        <PageSectionRenderer sections={homePage.sections} />
      ) : (
        <div className="p-8 rounded-md border border-light-outline dark:border-dark-outline text-center">
          No published homepage sections found.
        </div>
      )}
    </PublicLayout>
  );
};
