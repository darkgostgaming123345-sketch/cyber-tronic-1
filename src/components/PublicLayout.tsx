import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Moon, ShoppingBag, Sun, X, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SmartImage } from './SmartImage';

interface PublicLayoutProps {
  children: React.ReactNode;
  onOpenCart?: () => void;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children, onOpenCart }) => {
  const { siteSettings, themeMode, toggleThemeMode, cartCount, isAdmin } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  const visibleNav = (siteSettings.navigation || []).filter((n) => n.visible);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 border-b border-light-outline dark:border-dark-outline bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-sm">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-6">
          {/* Brand Zone (single-line) */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 whitespace-nowrap">
            {siteSettings.logoUrl ? (
              <SmartImage
                src={siteSettings.logoUrl}
                alt={siteSettings.companyName}
                className="w-7 h-7 rounded object-cover"
              />
            ) : (
              <span className="w-7 h-7 rounded bg-light-primary dark:bg-dark-primary flex items-center justify-center shrink-0">
                <span
                  className="w-2.5 h-2.5 rounded-sm"
                  style={{ backgroundColor: siteSettings.accentColor || '#B7F000' }}
                />
              </span>
            )}
            <span className="font-headline text-lg font-bold tracking-tight text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
              {siteSettings.companyName}
            </span>
          </Link>

          {/* Navigation Links (single-line) */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-5 overflow-x-auto">
            {visibleNav.slice(0, 8).map((item) => {
              const isActive =
                item.path === '/'
                  ? location.pathname === '/'
                  : location.pathname.startsWith(item.path);
              return (
                <NavLink
                  key={item.id}
                  to={item.path}
                  className={`font-label text-sm font-semibold whitespace-nowrap shrink-0 py-1 transition-colors ${
                    isActive
                      ? 'text-light-on-surface dark:text-dark-on-surface border-b-2 border-accent'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                  }`}
                >
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Action Zone */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleThemeMode}
              aria-label={themeMode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              {themeMode === 'dark' ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            {onOpenCart ? (
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent transition-colors whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span className="text-sm font-semibold">Cart</span>
                <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full bg-accent text-on-accent font-mono text-xs tabular-nums">
                  {cartCount}
                </span>
              </button>
            ) : (
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent transition-colors whitespace-nowrap shrink-0"
              >
                <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                <span className="text-sm font-semibold">Cart</span>
                <span className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1 rounded-full bg-accent text-on-accent font-mono text-xs tabular-nums">
                  {cartCount}
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low px-4 py-4 flex flex-col gap-2">
            {visibleNav.map((item) => (
              <Link
                key={item.id}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2.5 rounded text-sm font-semibold hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                {item.label}
              </Link>
            ))}
            <div className="border-t border-light-outline-variant dark:border-dark-outline-variant pt-2 mt-1 grid grid-cols-2 gap-2">
              <Link
                to="/sd-controller"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                SD Card Controller
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                About Us
              </Link>
              <Link
                to="/faq"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                FAQ
              </Link>
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="px-3 py-2 rounded text-sm font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
              >
                Admin CMS
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 lg:px-8 py-8 flex flex-col gap-12">
        {children}
      </main>

      {/* Shared Public Footer with Mandatory Lakbima Credits */}
      <footer className="border-t border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low mt-12">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-8 py-10 flex flex-col gap-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="flex flex-col gap-3">
              <span className="font-headline text-lg font-bold">{siteSettings.companyName}</span>
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-relaxed">
                {siteSettings.companyDescription}
              </p>
              <div className="text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant flex flex-col gap-1 pt-1">
                <span>{siteSettings.telephone}</span>
                <span>{siteSettings.email}</span>
                <span>{siteSettings.address}</span>
              </div>
            </div>

            {(siteSettings.footerLinks || []).map((group) => (
              <div key={group.id} className="flex flex-col gap-2">
                <span className="text-sm font-semibold mb-1">{group.title}</span>
                {group.links.map((lnk) => (
                  <Link
                    key={lnk.path + lnk.label}
                    to={lnk.path}
                    className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors"
                  >
                    {lnk.label}
                  </Link>
                ))}
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {siteSettings.footerText}
              </p>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface underline underline-offset-4"
              >
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isAdmin ? 'Open Admin CMS' : 'Admin Login'}</span>
              </Link>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-4 font-mono text-xs text-light-on-surface dark:text-dark-on-surface">
              <span>{siteSettings.brandingLine1}</span>
              <span aria-hidden="true" className="hidden sm:inline text-muted">
                ·
              </span>
              <span>{siteSettings.brandingLine2}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
