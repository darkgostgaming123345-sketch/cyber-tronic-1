import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Cpu,
  Grid3X3,
  PieChart,
  Play,
  Sparkles,
  Store,
  Wifi,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PageSection } from '../types/cms';
import { SmartImage } from './SmartImage';
import { ThemePreviewGraphic } from './ThemePreviewGraphic';
import { EffectCanvas } from './EffectCanvas';

interface PageSectionRendererProps {
  sections: PageSection[];
}

export const PageSectionRenderer: React.FC<PageSectionRendererProps> = ({ sections }) => {
  const {
    banners,
    themes,
    effects,
    products,
    projects,
    siteSettings,
    addToCart,
    submitMessage,
    user,
    signIn,
  } = useApp();

  const [quoteName, setQuoteName] = useState('');
  const [quotePhone, setQuotePhone] = useState('');
  const [quoteNote, setQuoteNote] = useState('');
  const [quoteStatus, setQuoteStatus] = useState<'idle' | 'saving' | 'sent' | 'error'>('idle');
  const [quoteError, setQuoteError] = useState('');
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  const activeHeroBanner = banners.find((b) => b.slot === 'home-hero' && b.published) || banners[0];

  const handleQuickAdd = (p: (typeof products)[number]) => {
    const firstVar = p.variations && p.variations.length > 0 ? p.variations[0] : undefined;
    const price = firstVar
      ? firstVar.priceLkr
      : p.discountPriceLkr && p.discountPriceLkr > 0
      ? p.discountPriceLkr
      : p.priceLkr;

    addToCart({
      productId: p.id,
      title: p.title,
      variationLabel: firstVar?.label,
      unitPriceLkr: price,
      quantity: 1,
      imageUrl: p.imageUrl,
    });
    setAddedProductId(p.id);
    setTimeout(() => setAddedProductId(null), 1500);
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteName.trim() || !quotePhone.trim()) {
      setQuoteError('Please enter your name and WhatsApp / phone number.');
      return;
    }
    setQuoteError('');
    setQuoteStatus('saving');
    try {
      await submitMessage({
        name: quoteName.trim(),
        phone: quotePhone.trim(),
        subject: 'Home Quote Request',
        message: quoteNote.trim() || 'Requested an LED engineering quote from the Home page.',
      });
      setQuoteStatus('sent');
      setQuoteName('');
      setQuotePhone('');
      setQuoteNote('');
    } catch (err) {
      setQuoteStatus('error');
      setQuoteError(err instanceof Error ? err.message : 'Could not send quote.');
    }
  };

  const paddingClass = (py?: PageSection['paddingY']) => {
    switch (py) {
      case 'sm':
        return 'py-2';
      case 'lg':
        return 'py-6';
      case 'xl':
        return 'py-10';
      default:
        return 'py-4';
    }
  };

  const services = [
    {
      title: 'Themes Library',
      desc: 'Square, Radial, and 3/4 Arc layouts in 31x12 (2ft) and 19x6 (1ft).',
      path: '/themes',
      icon: Grid3X3,
    },
    {
      title: 'Effects Library',
      desc: 'Animated pixel effects with dimension presets and instant downloads.',
      path: '/effects',
      icon: Sparkles,
    },
    {
      title: 'Electronics Shop',
      desc: 'WS2812B matrices, strips, pixel strings, and power supplies in LKR.',
      path: '/shop',
      icon: Store,
    },
    {
      title: 'Circle Divider',
      desc: 'Interactive arc and sector geometry tool with PNG, SVG, and PDF export.',
      path: '/circle-divider',
      icon: PieChart,
    },
    {
      title: 'WiFi Controller',
      desc: 'Configure wireless LED nodes, SSID credentials, and pixel universes.',
      path: '/wifi-controller',
      icon: Wifi,
    },
    {
      title: 'SD Card Controller',
      desc: 'Manage offline .led and .cfg playback files with instant preview.',
      path: '/sd-controller',
      icon: Cpu,
    },
  ];

  return (
    <>
      {sections
        .filter((s) => s.visible)
        .map((section) => {
          const customStyle: React.CSSProperties = {};
          if (section.backgroundColor) customStyle.backgroundColor = section.backgroundColor;
          if (section.textColor) customStyle.color = section.textColor;

          if (section.type === 'hero') {
            const heroTitle = activeHeroBanner?.title || section.heading;
            const heroKicker = activeHeroBanner?.kicker || section.subheading || 'Sri Lanka · Architectural & Event LED';
            const heroBody = activeHeroBanner?.subtitle || section.body;
            const heroCta = activeHeroBanner?.ctaLabel || section.ctaLabel || 'Shop LED Hardware';
            const heroCtaUrl = activeHeroBanner?.ctaUrl || section.ctaUrl || '/shop';
            const heroSecCta = activeHeroBanner?.secondaryCtaLabel || section.secondaryCtaLabel || 'Browse Themes';
            const heroSecUrl = activeHeroBanner?.secondaryCtaUrl || section.secondaryCtaUrl || '/themes';
            const heroImg = activeHeroBanner?.desktopImage || section.imageUrl;

            return (
              <section
                key={section.id}
                style={customStyle}
                className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-lg ${paddingClass(section.paddingY)}`}
              >
                <div className="lg:col-span-6 flex flex-col gap-6 min-w-0">
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant tracking-tight">
                    {heroKicker}
                  </span>

                  <h1 className="font-headline text-3xl sm:text-4xl lg:text-[52px] lg:leading-[58px] font-bold tracking-tight text-balance">
                    {heroTitle}
                  </h1>

                  {heroBody && (
                    <p className="text-base leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose">
                      {heroBody}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4">
                    <Link
                      to={heroCtaUrl}
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-full bg-accent text-on-accent font-semibold text-sm hover:opacity-90 transition-opacity whitespace-nowrap"
                    >
                      <span>{heroCta}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={heroSecUrl}
                      className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-sm font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors whitespace-nowrap"
                    >
                      <span>{heroSecCta}</span>
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <div className="rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low p-2">
                    <SmartImage
                      src={heroImg}
                      alt={heroTitle}
                      className="w-full aspect-[16/10] object-cover rounded-md"
                    />
                    <div className="flex items-center justify-between px-2 pt-2.5 pb-1 text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      <span>Colombo LED Studio</span>
                      <span>31x12 · 19x6 · WS2812B</span>
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (section.type === 'services_grid') {
            return (
              <section key={section.id} style={customStyle} className={`flex flex-col gap-6 ${paddingClass(section.paddingY)}`}>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <h2 className="font-headline text-2xl lg:text-4xl font-bold tracking-tight">
                      {section.heading}
                    </h2>
                    {section.subheading && (
                      <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                        {section.subheading}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {services.map((srv) => {
                    const Icon = srv.icon;
                    return (
                      <Link
                        key={srv.path + srv.title}
                        to={srv.path}
                        className="flex flex-col justify-between gap-4 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low hover:border-light-primary dark:hover:border-accent transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <Icon className="w-6 h-6 text-light-on-surface dark:text-dark-on-surface" aria-hidden="true" />
                          <ArrowUpRight className="w-5 h-5 text-light-on-surface-variant dark:text-dark-on-surface-variant" aria-hidden="true" />
                        </div>
                        <div>
                          <h3 className="font-headline text-lg font-semibold">{srv.title}</h3>
                          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                            {srv.desc}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          }

          if (section.type === 'themes_showcase') {
            const featuredThemes = themes.filter((t) => t.published).slice(0, 3);
            return (
              <section key={section.id} style={customStyle} className={`flex flex-col gap-6 ${paddingClass(section.paddingY)}`}>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <h2 className="font-headline text-2xl lg:text-4xl font-bold tracking-tight">
                      {section.heading}
                    </h2>
                    {section.subheading && (
                      <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                        {section.subheading}
                      </p>
                    )}
                  </div>
                  <Link
                    to={section.ctaUrl || '/themes'}
                    className="text-sm font-semibold underline underline-offset-4 hover:text-accent transition-colors whitespace-nowrap"
                  >
                    {section.ctaLabel || 'View all themes'}
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {featuredThemes.map((t) => (
                    <Link
                      key={t.id}
                      to="/themes"
                      className="flex flex-col gap-4 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low hover:border-light-primary dark:hover:border-accent transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <span>{t.dimensions}</span>
                        <span>{t.category}</span>
                      </div>
                      <ThemePreviewGraphic theme={t} />
                      <div>
                        <h3 className="font-headline text-lg font-semibold">{t.title}</h3>
                        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                          {t.description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          }

          if (section.type === 'effects_showcase') {
            const featuredEffects = effects.filter((e) => e.published).slice(0, 3);
            return (
              <section key={section.id} style={customStyle} className={`flex flex-col gap-6 ${paddingClass(section.paddingY)}`}>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <h2 className="font-headline text-2xl lg:text-4xl font-bold tracking-tight">
                      {section.heading}
                    </h2>
                    {section.subheading && (
                      <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                        {section.subheading}
                      </p>
                    )}
                  </div>
                  <Link
                    to={section.ctaUrl || '/effects'}
                    className="text-sm font-semibold underline underline-offset-4 hover:text-accent transition-colors whitespace-nowrap"
                  >
                    {section.ctaLabel || 'Open Effects Library'}
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {featuredEffects.map((fx) => (
                    <Link
                      key={fx.id}
                      to="/effects"
                      className="flex flex-col gap-4 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low hover:border-light-primary dark:hover:border-accent transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <span>{fx.category}</span>
                        <span className="inline-flex items-center gap-1">
                          <Play className="w-3 h-3" aria-hidden="true" /> Live
                        </span>
                      </div>
                      <EffectCanvas
                        animationType={fx.animationType}
                        primaryColor={fx.primaryColor}
                        secondaryColor={fx.secondaryColor}
                        speed={fx.speedDefault}
                      />
                      <div>
                        <h3 className="font-headline text-lg font-semibold">{fx.title}</h3>
                        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                          {fx.description}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            );
          }

          if (section.type === 'products_grid') {
            const featuredProducts = products.filter((p) => p.published && p.featured).slice(0, 4);
            const displayList = featuredProducts.length > 0 ? featuredProducts : products.slice(0, 4);
            return (
              <section key={section.id} style={customStyle} className={`flex flex-col gap-6 ${paddingClass(section.paddingY)}`}>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <h2 className="font-headline text-2xl lg:text-4xl font-bold tracking-tight">
                      {section.heading}
                    </h2>
                    {section.subheading && (
                      <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                        {section.subheading}
                      </p>
                    )}
                  </div>
                  <Link
                    to={section.ctaUrl || '/shop'}
                    className="text-sm font-semibold underline underline-offset-4 hover:text-accent transition-colors whitespace-nowrap"
                  >
                    {section.ctaLabel || 'Open full store'}
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {displayList.map((p) => {
                    const effectivePrice =
                      p.discountPriceLkr && p.discountPriceLkr > 0 ? p.discountPriceLkr : p.priceLkr;
                    return (
                      <article
                        key={p.id}
                        className="flex flex-col justify-between gap-4 p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low"
                      >
                        <SmartImage
                          src={p.imageUrl}
                          alt={p.title}
                          className="w-full aspect-[4/3] object-cover rounded"
                        />
                        <div className="flex flex-col gap-1">
                          <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {p.category}
                          </span>
                          <h3 className="font-headline text-base font-semibold leading-snug line-clamp-2">
                            {p.title}
                          </h3>
                          <div className="flex items-baseline gap-2 mt-1">
                            <span className="font-mono text-sm font-semibold tabular-nums">
                              LKR {effectivePrice.toLocaleString('en-LK')}
                            </span>
                            {p.discountPriceLkr && p.discountPriceLkr > 0 && (
                              <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant line-through tabular-nums">
                                LKR {p.priceLkr.toLocaleString('en-LK')}
                              </span>
                            )}
                          </div>
                        </div>
                        <footer className="flex items-center justify-between pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                          <span
                            className={`font-mono text-xs tabular-nums ${
                              p.stock > 0 ? 'text-success dark:text-accent' : 'text-error'
                            }`}
                          >
                            {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                          </span>
                          {p.stock > 0 ? (
                            <button
                              type="button"
                              onClick={() => handleQuickAdd(p)}
                              className="px-4 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-xs font-semibold transition-colors whitespace-nowrap"
                            >
                              {addedProductId === p.id ? 'Added' : 'Add to Cart'}
                            </button>
                          ) : (
                            <Link
                              to="/shop"
                              className="px-3 py-1.5 rounded-full border border-light-outline dark:border-dark-outline text-xs font-medium"
                            >
                              Details
                            </Link>
                          )}
                        </footer>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          }

          if (section.type === 'projects_gallery') {
            const spotlight = projects.filter((p) => p.published)[0];
            return (
              <section key={section.id} style={customStyle} className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch ${paddingClass(section.paddingY)}`}>
                {spotlight && (
                  <div className="lg:col-span-7 flex flex-col justify-between gap-4 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low">
                    <div className="flex items-center justify-between gap-4">
                      <h2 className="font-headline text-2xl font-bold">{section.heading}</h2>
                      <Link to="/projects" className="text-sm font-semibold underline underline-offset-4 whitespace-nowrap">
                        All projects
                      </Link>
                    </div>
                    <SmartImage
                      src={spotlight.imageUrl}
                      alt={spotlight.title}
                      className="w-full aspect-[16/9] object-cover rounded"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-semibold text-base">{spotlight.title}</p>
                        <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {spotlight.summary}
                        </p>
                      </div>
                      <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {spotlight.location}
                      </span>
                    </div>
                  </div>
                )}

                <div className="lg:col-span-5 flex flex-col justify-between gap-6 p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low">
                  <div>
                    <h2 className="font-headline text-2xl font-bold">Talk to our Colombo engineering desk</h2>
                    <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      Custom LED matrix sizing, power calculation, or bulk hardware orders.
                    </p>
                  </div>

                  <form onSubmit={handleQuoteSubmit} className="flex flex-col gap-4">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Your Name</span>
                      <input
                        type="text"
                        value={quoteName}
                        onChange={(e) => setQuoteName(e.target.value)}
                        placeholder="Dilshan Jayawardena"
                        className="w-full px-3.5 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">WhatsApp / Phone</span>
                      <input
                        type="tel"
                        value={quotePhone}
                        onChange={(e) => setQuotePhone(e.target.value)}
                        placeholder="+94 77 123 4567"
                        className="w-full px-3.5 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs font-semibold">Project Details</span>
                      <input
                        type="text"
                        value={quoteNote}
                        onChange={(e) => setQuoteNote(e.target.value)}
                        placeholder="31x12 stage arch + 5V 30A power budget"
                        className="w-full px-3.5 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                      />
                    </label>

                    {quoteError && <p className="text-xs text-error">{quoteError}</p>}
                    {quoteStatus === 'sent' && (
                      <p className="text-xs text-success dark:text-accent font-medium">
                        Quote inquiry saved. Our Colombo engineering desk will respond shortly.
                      </p>
                    )}

                    <div className="flex flex-col gap-2">
                      {user ? (
                        <button
                          type="submit"
                          disabled={quoteStatus === 'saving'}
                          className="w-full py-2.5 min-h-[42px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-sm font-semibold transition-colors"
                        >
                          {quoteStatus === 'saving' ? 'Sending...' : 'Request Project Quote'}
                        </button>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => signIn()}
                            className="py-2.5 px-3 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-xs font-semibold transition-colors"
                          >
                            Sign in &amp; Save Inquiry
                          </button>
                          <a
                            href={`https://wa.me/${siteSettings.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                              `Hi CYBER TRONIC, my name is ${quoteName || 'a customer'}. ${quoteNote || 'I need a quote for an LED project.'}`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center justify-center py-2.5 px-3 rounded-full bg-accent text-on-accent text-xs font-semibold hover:opacity-90"
                          >
                            Send via WhatsApp
                          </a>
                        </div>
                      )}
                    </div>
                  </form>
                </div>
              </section>
            );
          }

          if (section.type === 'testimonials') {
            return (
              <section key={section.id} style={customStyle} className={`flex flex-col gap-6 ${paddingClass(section.paddingY)}`}>
                <div>
                  <h2 className="font-headline text-2xl lg:text-4xl font-bold tracking-tight">
                    {section.heading}
                  </h2>
                  {section.subheading && (
                    <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      {section.subheading}
                    </p>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {(section.items || []).map((item) => (
                    <blockquote
                      key={item.id}
                      className="p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col justify-between gap-4"
                    >
                      <p className="text-sm leading-relaxed text-light-on-surface dark:text-dark-on-surface">
                        “{item.meta}”
                      </p>
                      <footer>
                        <div className="font-semibold text-sm">{item.title}</div>
                        <div className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {item.subtitle}
                        </div>
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </section>
            );
          }

          if (section.type === 'rich_text') {
            return (
              <section
                key={section.id}
                style={customStyle}
                className={`p-8 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4 ${paddingClass(section.paddingY)}`}
              >
                {section.subheading && (
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {section.subheading}
                  </span>
                )}
                <h2 className="font-headline text-2xl lg:text-3xl font-bold tracking-tight max-w-3xl text-balance">
                  {section.heading}
                </h2>
                {section.body && (
                  <p className="text-base text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose leading-relaxed">
                    {section.body}
                  </p>
                )}
                {section.ctaLabel && section.ctaUrl && (
                  <div className="pt-2">
                    <Link
                      to={section.ctaUrl}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-sm font-semibold transition-colors"
                    >
                      <span>{section.ctaLabel}</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </section>
            );
          }

          if (section.type === 'media_banner') {
            return (
              <section
                key={section.id}
                style={customStyle}
                className="rounded-md overflow-hidden border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low grid grid-cols-1 md:grid-cols-2 items-center"
              >
                <div className="p-8 flex flex-col gap-4">
                  <h2 className="font-headline text-2xl font-bold">{section.heading}</h2>
                  {section.body && (
                    <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {section.body}
                    </p>
                  )}
                  {section.ctaLabel && section.ctaUrl && (
                    <Link
                      to={section.ctaUrl}
                      className="self-start px-5 py-2 rounded-full bg-accent text-on-accent text-sm font-semibold"
                    >
                      {section.ctaLabel}
                    </Link>
                  )}
                </div>
                <SmartImage
                  src={section.imageUrl}
                  alt={section.heading}
                  className="w-full h-full min-h-[240px] object-cover"
                />
              </section>
            );
          }

          if (section.type === 'video_embed') {
            return (
              <section
                key={section.id}
                style={customStyle}
                className="p-6 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4"
              >
                <h2 className="font-headline text-2xl font-bold">{section.heading}</h2>
                {section.body && (
                  <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {section.body}
                  </p>
                )}
                {section.videoUrl ? (
                  <div className="aspect-video rounded overflow-hidden bg-black">
                    <video src={section.videoUrl} controls className="w-full h-full object-contain" />
                  </div>
                ) : (
                  <div className="aspect-video rounded bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Add a video URL in the Visual Page Builder settings to display media here.
                  </div>
                )}
              </section>
            );
          }

          if (section.type === 'gallery_grid') {
            return (
              <section key={section.id} style={customStyle} className="flex flex-col gap-4">
                <h2 className="font-headline text-2xl font-bold">{section.heading}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(section.items || []).map((item) => (
                    <div
                      key={item.id}
                      className="rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden"
                    >
                      <SmartImage
                        src={item.imageUrl}
                        alt={item.title}
                        className="w-full aspect-[4/3] object-cover"
                      />
                      <div className="p-4">
                        <h3 className="font-semibold text-sm">{item.title}</h3>
                        {item.subtitle && (
                          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                            {item.subtitle}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          }

          if (section.type === 'contact_cta') {
            return (
              <section
                key={section.id}
                style={customStyle}
                className="p-8 rounded-md border border-light-outline dark:border-dark-outline bg-light-primary text-light-on-primary dark:bg-dark-surface-container-low dark:text-dark-on-surface flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
              >
                <div className="flex flex-col gap-2">
                  <h2 className="font-headline text-2xl lg:text-3xl font-bold">{section.heading}</h2>
                  {section.subheading && (
                    <p className="text-sm opacity-80 max-w-xl">{section.subheading}</p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    to={section.ctaUrl || '/contact'}
                    className="px-6 py-2.5 rounded-full bg-accent text-on-accent text-sm font-semibold whitespace-nowrap"
                  >
                    {section.ctaLabel || 'Contact Us'}
                  </Link>
                  <a
                    href={`https://wa.me/${siteSettings.whatsapp.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-6 py-2.5 rounded-full border border-current text-sm font-semibold whitespace-nowrap"
                  >
                    WhatsApp Desk
                  </a>
                </div>
              </section>
            );
          }

          return null;
        })}
    </>
  );
};
