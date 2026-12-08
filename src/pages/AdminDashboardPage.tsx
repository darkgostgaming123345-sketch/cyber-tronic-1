import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Database,
  ExternalLink,
  FileText,
  Grid3X3,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutTemplate,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Package,
  Paintbrush,
  Palette,
  Phone,
  Plus,
  Receipt,
  Settings,
  Shield,
  Sliders,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BOOTSTRAPPED_SUPER_ADMIN_EMAIL } from '../lib/firebase';
import { VisualPageBuilder } from '../components/admin/VisualPageBuilder';
import { BannerCreator } from '../components/admin/BannerCreator';
import { MediaLibraryModule } from '../components/admin/MediaLibraryModule';
import {
  ContentAndHardwareManager,
  OrdersAndMessagesManager,
  ShopAndCategoriesManager,
  ThemesAndEffectsManager,
} from '../components/admin/CatalogManagers';
import { SystemSettingsManager } from '../components/admin/SystemSettingsManager';

type AdminModuleId =
  | 'dashboard'
  | 'pages'
  | 'builder'
  | 'banner'
  | 'media'
  | 'themes_effects'
  | 'shop'
  | 'orders'
  | 'messages'
  | 'content'
  | 'navigation'
  | 'contact'
  | 'appearance'
  | 'users_backup';

export const AdminDashboardPage: React.FC = () => {
  const {
    authReady,
    user,
    isAdmin,
    isSuperAdmin,
    signIn,
    signOut,
    themeMode,
    toggleThemeMode,
    refreshAdminData,
    seedStarterCatalogToFirestore,
    pages,
    themes,
    effects,
    products,
    orders,
    messages,
    savePage,
    deletePage,
    siteSettings,
  } = useApp();

  const [activeModule, setActiveModule] = useState<AdminModuleId>('dashboard');
  const [builderPageId, setBuilderPageId] = useState<string>('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedNotice, setSeedNotice] = useState('');

  useEffect(() => {
    if (isAdmin) {
      refreshAdminData();
    }
  }, [isAdmin, refreshAdminData]);

  const metrics = useMemo(() => {
    const totalOrderLkr = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.totalLkr || 0), 0);
    const pendingOrders = orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length;
    const publishedThemes = themes.filter((t) => t.published).length;
    const lowStockProducts = products.filter((p) => p.stock <= 3);
    const unreadMessages = messages.filter((m) => m.status === 'Unread').length;
    return { totalOrderLkr, pendingOrders, publishedThemes, lowStockProducts, unreadMessages };
  }, [orders, themes, products, messages]);

  const handleSeedCatalog = async () => {
    setSeeding(true);
    setSeedNotice('');
    try {
      await seedStarterCatalogToFirestore();
      setSeedNotice('CYBER TRONIC starter catalog synchronized to Firestore.');
    } catch (err) {
      setSeedNotice(err instanceof Error ? err.message : 'Seed failed.');
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-light-surface dark:bg-dark-surface text-sm font-mono">
        Verifying admin session...
      </div>
    );
  }

  // Auth Gate — Private Admin CMS (No public registration)
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
        <div className="max-w-md w-full p-8 rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded bg-light-primary dark:bg-dark-primary flex items-center justify-center">
                <span className="w-3 h-3 rounded-sm bg-accent" />
              </span>
              <span className="font-headline text-lg font-bold">CYBER TRONIC CMS</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-accent text-on-accent font-mono text-xs">
              Private
            </span>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-headline text-2xl font-bold flex items-center gap-2">
              <Lock className="w-5 h-5" /> Authorized Admin Sign-In
            </h1>
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              This dashboard controls CYBER TRONIC pages, hero banners, LKR shop inventory, and orders. Public admin registration is disabled.
            </p>
          </div>

          <button
            type="button"
            onClick={() => signIn()}
            className="w-full py-3 rounded-full bg-accent text-on-accent font-semibold text-sm hover:opacity-90 transition-opacity"
          >
            Sign in with Google Admin Account
          </button>

          <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <Link to="/" className="underline underline-offset-4">
              Return to Public Storefront
            </Link>
            <span className="font-mono">{siteSettings.brandingLine2}</span>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
        <div className="max-w-lg w-full p-8 rounded-lg border border-error bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-4">
          <h1 className="font-headline text-2xl font-bold text-error">Access Denied</h1>
          <p className="text-sm">
            Signed in as <span className="font-mono font-semibold">{user.email}</span>, which does not have CMS administrator permissions.
          </p>
          <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
            To grant admin access, sign in with the bootstrapped Super Admin account (<span className="font-mono">{BOOTSTRAPPED_SUPER_ADMIN_EMAIL}</span>) or have a Super Admin add your UID (<span className="font-mono">{user.uid}</span>) inside Users &amp; Permissions.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => signOut()}
              className="px-5 py-2 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-xs font-semibold"
            >
              Sign Out
            </button>
            <Link to="/" className="px-5 py-2 rounded-full border border-light-outline dark:border-dark-outline text-xs font-semibold">
              Go to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navGroups: {
    group: string;
    items: { id: AdminModuleId; label: string; icon: React.ComponentType<{ className?: string }> }[];
  }[] = [
    {
      group: 'Overview',
      items: [{ id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard }],
    },
    {
      group: 'Website & Builder',
      items: [
        { id: 'pages', label: 'Page Manager', icon: FileText },
        { id: 'builder', label: 'Visual Page Builder', icon: LayoutTemplate },
        { id: 'banner', label: 'Banner Creator', icon: Paintbrush },
        { id: 'media', label: 'Media Library', icon: ImageIcon },
      ],
    },
    {
      group: 'LED & Store',
      items: [
        { id: 'themes_effects', label: 'Themes & Effects', icon: Grid3X3 },
        { id: 'shop', label: 'Products & Stock', icon: Package },
        { id: 'orders', label: 'Orders (LKR)', icon: Receipt },
        { id: 'messages', label: 'Customer Messages', icon: MessageSquare },
        { id: 'content', label: 'Projects, FAQ & I/O', icon: Sliders },
      ],
    },
    {
      group: 'System',
      items: [
        { id: 'navigation', label: 'Menu & Footer', icon: Settings },
        { id: 'contact', label: 'Contact & Branding', icon: Phone },
        { id: 'appearance', label: 'Theme & SEO', icon: Palette },
        { id: 'users_backup', label: 'Users, Backup & Logs', icon: Shield },
      ],
    },
  ];

  const activeTitle =
    navGroups.flatMap((g) => g.items).find((i) => i.id === activeModule)?.label || 'Dashboard Overview';

  const SidebarContent = (
    <div className="flex flex-col justify-between h-full gap-6">
      <div className="flex flex-col gap-5">
        <div className="flex items-center justify-between px-2 pt-1">
          <Link to="/" className="flex items-center gap-2">
            <span className="w-7 h-7 rounded bg-light-primary dark:bg-dark-primary flex items-center justify-center">
              <span className="w-2.5 h-2.5 rounded-sm bg-accent" />
            </span>
            <span className="font-headline text-sm font-bold tracking-tight">CYBER TRONIC</span>
          </Link>
          <span className="px-2 py-0.5 rounded-full bg-accent text-on-accent font-mono text-[10px] font-semibold">
            CMS
          </span>
        </div>

        <nav aria-label="CMS Navigation" className="flex flex-col gap-4 text-xs">
          {navGroups.map((g) => (
            <div key={g.group} className="flex flex-col gap-1">
              <span className="px-2.5 font-mono text-[10px] uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {g.group}
              </span>
              {g.items.map((item) => {
                const Icon = item.icon;
                const active = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveModule(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded text-left transition-colors ${
                      active
                        ? 'bg-accent text-on-accent font-semibold'
                        : 'hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </div>

      <div className="pt-4 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-2 text-xs">
        <div className="px-2 truncate font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {user.email}
        </div>
        <div className="flex items-center justify-between px-2">
          <span className="font-mono text-[10px] uppercase">
            {isSuperAdmin ? 'Super Admin' : 'Editor'}
          </span>
          <button
            type="button"
            onClick={() => signOut()}
            className="inline-flex items-center gap-1 text-xs text-error hover:underline"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body">
      {/* Desktop Sidebar */}
      <aside className="w-64 shrink-0 border-r border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 hidden md:flex flex-col">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden bg-black/60 flex">
          <aside className="w-72 bg-light-surface-container-low dark:bg-dark-surface-container-low p-4 overflow-y-auto">
            <div className="flex justify-end mb-2">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-full border border-light-outline dark:border-dark-outline"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main CMS Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-light-outline dark:border-dark-outline px-4 sm:px-6 flex items-center justify-between gap-4 bg-light-surface dark:bg-dark-surface">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded border border-light-outline dark:border-dark-outline"
              aria-label="Open CMS Menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="font-headline text-base sm:text-lg font-bold truncate">{activeTitle}</h1>
            <span className="hidden lg:inline-flex px-2.5 py-0.5 rounded-full border border-light-outline dark:border-dark-outline font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Storefront Online
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-light-outline dark:border-dark-outline text-xs font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" /> View Site
            </Link>
            <button
              type="button"
              onClick={toggleThemeMode}
              aria-label="Toggle light/dark mode"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low hover:bg-light-surface-container dark:hover:bg-dark-surface-container"
            >
              {themeMode === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setActiveModule('builder')}
              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-accent text-on-accent text-xs font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Page Builder
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-6 flex flex-col gap-6 max-w-[1360px] w-full">
          {activeModule === 'dashboard' && (
            <>
              {/* Top KPI Metrics (Strictly Derived from Live State) */}
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <article className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Recorded Order Value
                  </span>
                  <span className="font-mono text-2xl font-bold tabular-nums">
                    LKR {metrics.totalOrderLkr.toLocaleString('en-LK')}
                  </span>
                  <span className="font-mono text-xs text-success dark:text-accent">
                    {orders.length} Firestore orders
                  </span>
                </article>

                <article className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Pending Orders &amp; Inbox
                  </span>
                  <span className="font-mono text-2xl font-bold tabular-nums">
                    {metrics.pendingOrders}
                  </span>
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {metrics.unreadMessages} unread messages
                  </span>
                </article>

                <article className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Published Themes &amp; Effects
                  </span>
                  <span className="font-mono text-2xl font-bold tabular-nums">
                    {metrics.publishedThemes} / {effects.filter((e) => e.published).length}
                  </span>
                  <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    31x12 &amp; 19x6 active
                  </span>
                </article>

                <article className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-1">
                  <span className="text-xs font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Low Stock Alerts
                  </span>
                  <span className="font-mono text-2xl font-bold tabular-nums">
                    {metrics.lowStockProducts.length}
                  </span>
                  <span
                    className={`self-start px-2 py-0.5 rounded-full font-mono text-[11px] ${
                      metrics.lowStockProducts.length > 0
                        ? 'bg-error text-on-error'
                        : 'bg-accent text-on-accent'
                    }`}
                  >
                    {metrics.lowStockProducts.length > 0
                      ? `${metrics.lowStockProducts[0].title.slice(0, 20)}: ${metrics.lowStockProducts[0].stock} left`
                      : 'All stock healthy'}
                  </span>
                </article>
              </section>

              {/* Quick Launch Studio Tools */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="font-headline text-base font-bold">Visual Page Builder</h2>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      Drag-and-drop sections, columns, galleries, and buttons with live canvas preview.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModule('builder')}
                    className="self-start px-4 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-xs font-semibold transition-colors"
                  >
                    Open Builder
                  </button>
                </div>

                <div className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="font-headline text-base font-bold">Banner Creator</h2>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      Edit desktop &amp; mobile hero banners, typography, buttons, and image focal points.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModule('banner')}
                    className="self-start px-4 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-xs font-semibold transition-colors"
                  >
                    Edit Hero Banner
                  </button>
                </div>

                <div className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col justify-between gap-4">
                  <div>
                    <h2 className="font-headline text-base font-bold">Firestore Starter Sync</h2>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                      Push the CYBER TRONIC starter pages, themes, effects, and LKR catalog to your live database.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={seeding}
                      onClick={handleSeedCatalog}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-accent text-on-accent text-xs font-semibold"
                    >
                      <Database className="w-3.5 h-3.5" />
                      <span>{seeding ? 'Syncing...' : 'Sync Starter Catalog'}</span>
                    </button>
                  </div>
                </div>
              </section>

              {seedNotice && (
                <div className="px-4 py-2.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-xs font-medium">
                  {seedNotice}
                </div>
              )}

              {/* Recent Orders Preview Table */}
              <section className="rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-hidden">
                <div className="px-5 py-3.5 border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
                  <h2 className="font-headline text-base font-bold">Recent Store Orders</h2>
                  <button
                    type="button"
                    onClick={() => setActiveModule('orders')}
                    className="text-xs font-semibold underline underline-offset-4"
                  >
                    Manage all orders
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        <th className="py-3 px-5">Order ID</th>
                        <th className="py-3 px-5">Customer</th>
                        <th className="py-3 px-5">Items</th>
                        <th className="py-3 px-5">Total (LKR)</th>
                        <th className="py-3 px-5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            No orders placed yet. Test the Shop checkout or WhatsApp order flow to see orders here.
                          </td>
                        </tr>
                      ) : (
                        orders.slice(0, 6).map((ord) => (
                          <tr key={ord.id}>
                            <td className="py-3 px-5 font-mono font-semibold">{ord.orderNumber}</td>
                            <td className="py-3 px-5">{ord.customerName} · {ord.city || 'Sri Lanka'}</td>
                            <td className="py-3 px-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {ord.items.map((i) => `${i.title} × ${i.quantity}`).join(', ')}
                            </td>
                            <td className="py-3 px-5 font-mono tabular-nums">
                              LKR {ord.totalLkr.toLocaleString('en-LK')}
                            </td>
                            <td className="py-3 px-5">
                              <span className="px-2 py-0.5 rounded-full bg-accent text-on-accent font-semibold text-[11px]">
                                {ord.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          )}

          {activeModule === 'pages' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Manage storefront pages and custom CMS landing pages (/p/slug).
                </p>
                <button
                  type="button"
                  onClick={() => setActiveModule('builder')}
                  className="px-4 py-2 rounded-full bg-accent text-on-accent text-xs font-semibold"
                >
                  Open Visual Page Builder
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pages.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="font-headline text-base font-semibold">{p.title}</h3>
                        <span className="px-2 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container font-mono text-[10px] uppercase">
                          {p.status}
                        </span>
                      </div>
                      <p className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
                        Route: {p.slug === 'home' ? '/' : `/p/${p.slug}`} · {p.sections.length} sections
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                      <button
                        type="button"
                        onClick={() => {
                          setBuilderPageId(p.id);
                          setActiveModule('builder');
                        }}
                        className="px-3.5 py-1.5 rounded-full bg-accent text-on-accent text-xs font-semibold"
                      >
                        Edit in Builder
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          savePage({
                            ...p,
                            status: p.status === 'published' ? 'draft' : 'published',
                          })
                        }
                        className="px-3 py-1.5 rounded-full border border-light-outline dark:border-dark-outline text-xs"
                      >
                        {p.status === 'published' ? 'Set Draft' : 'Publish'}
                      </button>
                      {p.id !== 'home' && (
                        <button
                          type="button"
                          onClick={() => deletePage(p.id)}
                          className="p-1.5 text-error ml-auto"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeModule === 'builder' && <VisualPageBuilder initialPageId={builderPageId} />}
          {activeModule === 'banner' && <BannerCreator />}
          {activeModule === 'media' && <MediaLibraryModule />}
          {activeModule === 'themes_effects' && <ThemesAndEffectsManager />}
          {activeModule === 'shop' && <ShopAndCategoriesManager />}
          {activeModule === 'orders' && <OrdersAndMessagesManager initialTab="orders" />}
          {activeModule === 'messages' && <OrdersAndMessagesManager initialTab="messages" />}
          {activeModule === 'content' && <ContentAndHardwareManager />}
          {activeModule === 'navigation' && <SystemSettingsManager mode="navigation" />}
          {activeModule === 'contact' && <SystemSettingsManager mode="contact" />}
          {activeModule === 'appearance' && <SystemSettingsManager mode="appearance" />}
          {activeModule === 'users_backup' && <SystemSettingsManager mode="users_backup" />}
        </main>
      </div>
    </div>
  );
};
