import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../components/PublicLayout';
import { PageSectionRenderer } from '../components/PageSectionRenderer';
import { SmartImage } from '../components/SmartImage';
import { useApp } from '../context/AppContext';
import { IMAGES } from '../data/defaults';

export const AboutPage: React.FC = () => {
  const { pages, siteSettings } = useApp();
  const aboutPage = pages.find((p) => p.slug === 'about');

  useEffect(() => {
    document.title = aboutPage?.seoTitle || `About Us — ${siteSettings.companyName}`;
  }, [aboutPage, siteSettings.companyName]);

  return (
    <PublicLayout>
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pb-6 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="lg:col-span-6 flex flex-col gap-4">
          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Colombo, Sri Lanka · Established Studio
          </span>
          <h1 className="font-headline text-3xl lg:text-5xl font-bold tracking-tight text-balance">
            About {siteSettings.companyName}
          </h1>
          <p className="text-base text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
            {siteSettings.companyDescription}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link to="/shop" className="px-5 py-2.5 rounded-full bg-accent text-on-accent text-sm font-semibold">
              Explore Hardware Store
            </Link>
            <Link
              to="/contact"
              className="px-5 py-2.5 rounded-full border border-light-outline dark:border-dark-outline text-sm font-semibold"
            >
              Contact Colombo Studio
            </Link>
          </div>
        </div>
        <div className="lg:col-span-6">
          <SmartImage
            src={IMAGES.heroStudio}
            alt="CYBER TRONIC Colombo Studio"
            className="w-full aspect-[16/10] object-cover rounded-lg border border-light-outline dark:border-dark-outline"
          />
        </div>
      </section>

      {aboutPage && <PageSectionRenderer sections={aboutPage.sections} />}

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <h2 className="font-headline text-lg font-bold">Bench-Tested Hardware</h2>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
            Every WS2812B matrix, WS2811 pixel string, and 5V SMP unit is burn-in tested before courier dispatch from Colombo.
          </p>
        </div>
        <div className="p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <h2 className="font-headline text-lg font-bold">Browser Engineering Tools</h2>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
            Our Circle Divider, Themes Library, and Effects Studio run directly in the browser with vector SVG, PNG, PDF, and `.led` exports.
          </p>
        </div>
        <div className="p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low">
          <h2 className="font-headline text-lg font-bold">Ecosystem Partners</h2>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2">
            {siteSettings.brandingLine1} · {siteSettings.brandingLine2}. Built for zero-friction deployment and Sri Lankan creators.
          </p>
        </div>
      </section>
    </PublicLayout>
  );
};
