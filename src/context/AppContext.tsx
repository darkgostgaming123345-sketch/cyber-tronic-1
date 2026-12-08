import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAPPED_SUPER_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  logoutUser,
  OperationType,
  signInWithGoogle,
  testFirestoreConnection,
} from '../lib/firebase';
import {
  DEFAULT_BANNERS,
  DEFAULT_CATEGORIES,
  DEFAULT_CIRCLE_TEMPLATES,
  DEFAULT_EFFECTS,
  DEFAULT_FAQS,
  DEFAULT_MEDIA,
  DEFAULT_PAGES,
  DEFAULT_PRODUCTS,
  DEFAULT_PROJECTS,
  DEFAULT_SD_FILES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_THEMES,
  DEFAULT_WIFI_PROFILES,
} from '../data/defaults';
import type {
  ActivityLogItem,
  AdminUserRecord,
  Banner,
  CartItem,
  CategoryItem,
  CircleConfig,
  CmsPage,
  ContactMessage,
  FaqItem,
  LedEffect,
  LedTheme,
  MediaAsset,
  Order,
  OrderStatus,
  Product,
  ProjectItem,
  SdCardFile,
  SiteSettings,
  ThemeMode,
  WifiProfile,
} from '../types/cms';

interface AppContextValue {
  themeMode: ThemeMode;
  toggleThemeMode: () => void;
  setThemeModeDirect: (mode: ThemeMode) => void;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  isSuperAdmin: boolean;
  adminRecord: AdminUserRecord | null;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  loadingData: boolean;
  firestoreConnected: boolean;

  siteSettings: SiteSettings;
  pages: CmsPage[];
  banners: Banner[];
  themes: LedTheme[];
  effects: LedEffect[];
  products: Product[];
  categories: CategoryItem[];
  projects: ProjectItem[];
  faqs: FaqItem[];
  media: MediaAsset[];
  sdFiles: SdCardFile[];
  wifiProfiles: WifiProfile[];
  circleConfigs: CircleConfig[];
  orders: Order[];
  messages: ContactMessage[];
  admins: AdminUserRecord[];
  activityLogs: ActivityLogItem[];

  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  addToCart: (item: CartItem) => void;
  updateCartQty: (productId: string, variationLabel: string | undefined, qty: number) => void;
  removeFromCart: (productId: string, variationLabel?: string) => void;
  clearCart: () => void;

  favorites: string[];
  toggleFavorite: (itemType: 'theme' | 'effect', itemId: string) => Promise<void>;

  refreshPublicData: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  seedStarterCatalogToFirestore: () => Promise<void>;

  saveSiteSettings: (next: SiteSettings) => Promise<void>;
  savePage: (page: CmsPage) => Promise<void>;
  deletePage: (id: string) => Promise<void>;
  saveBanner: (banner: Banner) => Promise<void>;
  deleteBanner: (id: string) => Promise<void>;
  saveTheme: (theme: LedTheme) => Promise<void>;
  deleteTheme: (id: string) => Promise<void>;
  saveEffect: (effect: LedEffect) => Promise<void>;
  deleteEffect: (id: string) => Promise<void>;
  saveProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;
  saveCategory: (cat: CategoryItem) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  saveProject: (proj: ProjectItem) => Promise<void>;
  deleteProject: (id: string) => Promise<void>;
  saveFaq: (faq: FaqItem) => Promise<void>;
  deleteFaq: (id: string) => Promise<void>;
  saveMedia: (asset: MediaAsset) => Promise<void>;
  deleteMedia: (id: string) => Promise<void>;
  saveSdFile: (file: SdCardFile) => Promise<void>;
  deleteSdFile: (id: string) => Promise<void>;
  saveWifiProfile: (profile: WifiProfile) => Promise<void>;
  saveCircleConfig: (cfg: CircleConfig) => Promise<void>;
  deleteCircleConfig: (id: string) => Promise<void>;
  submitOrder: (payload: Omit<Order, 'id' | 'orderNumber' | 'userId' | 'status' | 'createdAt' | 'updatedAt'>) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  submitMessage: (payload: Omit<ContactMessage, 'id' | 'userId' | 'status' | 'createdAt'>) => Promise<void>;
  updateMessageStatus: (messageId: string, status: ContactMessage['status']) => Promise<void>;
  saveAdminUser: (adminUser: AdminUserRecord) => Promise<void>;
  deleteAdminUser: (uid: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const CART_STORAGE_KEY = 'cybertronic_cart_v1';
const FAV_STORAGE_KEY = 'cybertronic_favs_v1';
const THEME_STORAGE_KEY = 'cybertronic_theme_v1';

function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 100);
  return cleaned || `item-${Date.now()}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeMode, setThemeMode] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [adminRecord, setAdminRecord] = useState<AdminUserRecord | null>(null);
  const [loadingData, setLoadingData] = useState(true);
  const [firestoreConnected, setFirestoreConnected] = useState(true);

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [pages, setPages] = useState<CmsPage[]>(DEFAULT_PAGES);
  const [banners, setBanners] = useState<Banner[]>(DEFAULT_BANNERS);
  const [themes, setThemes] = useState<LedTheme[]>(DEFAULT_THEMES);
  const [effects, setEffects] = useState<LedEffect[]>(DEFAULT_EFFECTS);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(DEFAULT_CATEGORIES);
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [media, setMedia] = useState<MediaAsset[]>(DEFAULT_MEDIA);
  const [sdFiles, setSdFiles] = useState<SdCardFile[]>(DEFAULT_SD_FILES);
  const [wifiProfiles, setWifiProfiles] = useState<WifiProfile[]>(DEFAULT_WIFI_PROFILES);
  const [circleConfigs, setCircleConfigs] = useState<CircleConfig[]>(DEFAULT_CIRCLE_TEMPLATES);
  const [orders, setOrders] = useState<Order[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>([]);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(FAV_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const isBootstrappedSuperAdmin = Boolean(
    user?.emailVerified && user.email?.toLowerCase() === BOOTSTRAPPED_SUPER_ADMIN_EMAIL.toLowerCase()
  );

  const isSuperAdmin = Boolean(
    isBootstrappedSuperAdmin || (user?.emailVerified && adminRecord?.role === 'super_admin')
  );

  const isAdmin = Boolean(
    isSuperAdmin || (user?.emailVerified && adminRecord?.role === 'editor')
  );

  // Sync Tailwind .dark class
  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem(THEME_STORAGE_KEY, themeMode);
  }, [themeMode]);

  // Sync dynamic appearance CSS vars from siteSettings
  useEffect(() => {
    const root = document.documentElement;
    if (siteSettings.accentColor) {
      root.style.setProperty('--ct-accent', siteSettings.accentColor);
    }
    if (siteSettings.displayFont) {
      root.style.setProperty('--ct-display-font', `"${siteSettings.displayFont}", sans-serif`);
    }
    if (siteSettings.bodyFont) {
      root.style.setProperty('--ct-body-font', `"${siteSettings.bodyFont}", sans-serif`);
    }
  }, [siteSettings.accentColor, siteSettings.displayFont, siteSettings.bodyFont]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(FAV_STORAGE_KEY, JSON.stringify(favorites));
    } catch {
      // ignore quota
    }
  }, [favorites]);

  const toggleThemeMode = useCallback(() => {
    setThemeMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const setThemeModeDirect = useCallback((mode: ThemeMode) => {
    setThemeMode(mode);
  }, []);

  const logAdminActivity = useCallback(
    async (action: string, module: string, summary: string, targetId?: string) => {
      if (!auth.currentUser) return;
      const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const entry: ActivityLogItem = {
        id: logId,
        actorUid: auth.currentUser.uid,
        actorEmail: auth.currentUser.email || '',
        action,
        module,
        targetId: targetId || '',
        summary: summary.slice(0, 380),
        createdAt: new Date().toISOString(),
      };
      setActivityLogs((prev) => [entry, ...prev].slice(0, 100));
      try {
        await setDoc(doc(db, 'activityLogs', logId), {
          actorUid: auth.currentUser.uid,
          actorEmail: auth.currentUser.email || '',
          action,
          module,
          targetId: targetId || '',
          summary: summary.slice(0, 380),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        console.warn('Activity log write skipped:', err);
      }
    },
    []
  );

  const refreshPublicData = useCallback(async () => {
    setLoadingData(true);
    try {
      const settingsSnap = await getDoc(doc(db, 'siteSettings', 'main'));
      if (settingsSnap.exists()) {
        setSiteSettings({ ...DEFAULT_SITE_SETTINGS, ...(settingsSnap.data() as SiteSettings) });
      }

      const [
        pagesSnap,
        bannersSnap,
        themesSnap,
        effectsSnap,
        productsSnap,
        catsSnap,
        projectsSnap,
        faqsSnap,
        sdSnap,
        wifiSnap,
        circleSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'pages'), where('status', '==', 'published'), limit(30))),
        getDocs(query(collection(db, 'banners'), where('published', '==', true), limit(20))),
        getDocs(query(collection(db, 'themes'), where('published', '==', true), limit(50))),
        getDocs(query(collection(db, 'effects'), where('published', '==', true), limit(50))),
        getDocs(query(collection(db, 'products'), where('published', '==', true), limit(60))),
        getDocs(query(collection(db, 'categories'), limit(50))),
        getDocs(query(collection(db, 'projects'), where('published', '==', true), limit(30))),
        getDocs(query(collection(db, 'faqs'), where('published', '==', true), limit(40))),
        getDocs(query(collection(db, 'sdFiles'), limit(50))),
        getDocs(query(collection(db, 'wifiProfiles'), limit(20))),
        getDocs(query(collection(db, 'circleConfigs'), where('isPublicTemplate', '==', true), limit(20))),
      ]);

      if (!pagesSnap.empty) {
        setPages(pagesSnap.docs.map((d) => ({ ...(d.data() as CmsPage), id: d.id })));
      }
      if (!bannersSnap.empty) {
        setBanners(bannersSnap.docs.map((d) => ({ ...(d.data() as Banner), id: d.id })));
      }
      if (!themesSnap.empty) {
        setThemes(themesSnap.docs.map((d) => ({ ...(d.data() as LedTheme), id: d.id })));
      }
      if (!effectsSnap.empty) {
        setEffects(effectsSnap.docs.map((d) => ({ ...(d.data() as LedEffect), id: d.id })));
      }
      if (!productsSnap.empty) {
        setProducts(productsSnap.docs.map((d) => ({ ...(d.data() as Product), id: d.id })));
      }
      if (!catsSnap.empty) {
        setCategories(catsSnap.docs.map((d) => ({ ...(d.data() as CategoryItem), id: d.id })));
      }
      if (!projectsSnap.empty) {
        setProjects(projectsSnap.docs.map((d) => ({ ...(d.data() as ProjectItem), id: d.id })));
      }
      if (!faqsSnap.empty) {
        setFaqs(faqsSnap.docs.map((d) => ({ ...(d.data() as FaqItem), id: d.id })));
      }
      if (!sdSnap.empty) {
        setSdFiles(sdSnap.docs.map((d) => ({ ...(d.data() as SdCardFile), id: d.id })));
      }
      if (!wifiSnap.empty) {
        setWifiProfiles(wifiSnap.docs.map((d) => ({ ...(d.data() as WifiProfile), id: d.id })));
      }
      if (!circleSnap.empty) {
        setCircleConfigs(circleSnap.docs.map((d) => ({ ...(d.data() as CircleConfig), id: d.id })));
      }
    } catch (error) {
      console.warn('Public data read fallback to defaults:', error);
    } finally {
      setLoadingData(false);
    }
  }, []);

  const refreshAdminData = useCallback(async () => {
    if (!auth.currentUser) return;
    try {
      const [
        pagesSnap,
        bannersSnap,
        themesSnap,
        effectsSnap,
        productsSnap,
        projectsSnap,
        faqsSnap,
        mediaSnap,
        ordersSnap,
        messagesSnap,
        logsSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'pages'), limit(50))),
        getDocs(query(collection(db, 'banners'), limit(30))),
        getDocs(query(collection(db, 'themes'), limit(100))),
        getDocs(query(collection(db, 'effects'), limit(100))),
        getDocs(query(collection(db, 'products'), limit(100))),
        getDocs(query(collection(db, 'projects'), limit(50))),
        getDocs(query(collection(db, 'faqs'), limit(50))),
        getDocs(query(collection(db, 'media'), limit(100))),
        getDocs(query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(100))),
      ]);

      if (!pagesSnap.empty) setPages(pagesSnap.docs.map((d) => ({ ...(d.data() as CmsPage), id: d.id })));
      if (!bannersSnap.empty) setBanners(bannersSnap.docs.map((d) => ({ ...(d.data() as Banner), id: d.id })));
      if (!themesSnap.empty) setThemes(themesSnap.docs.map((d) => ({ ...(d.data() as LedTheme), id: d.id })));
      if (!effectsSnap.empty) setEffects(effectsSnap.docs.map((d) => ({ ...(d.data() as LedEffect), id: d.id })));
      if (!productsSnap.empty) setProducts(productsSnap.docs.map((d) => ({ ...(d.data() as Product), id: d.id })));
      if (!projectsSnap.empty) setProjects(projectsSnap.docs.map((d) => ({ ...(d.data() as ProjectItem), id: d.id })));
      if (!faqsSnap.empty) setFaqs(faqsSnap.docs.map((d) => ({ ...(d.data() as FaqItem), id: d.id })));
      if (!mediaSnap.empty) setMedia(mediaSnap.docs.map((d) => ({ ...(d.data() as MediaAsset), id: d.id })));
      setOrders(ordersSnap.docs.map((d) => ({ ...(d.data() as Order), id: d.id })));
      setMessages(messagesSnap.docs.map((d) => ({ ...(d.data() as ContactMessage), id: d.id })));
      setActivityLogs(logsSnap.docs.map((d) => ({ ...(d.data() as ActivityLogItem), id: d.id })));

      if (isSuperAdmin) {
        const adminsSnap = await getDocs(query(collection(db, 'admins'), limit(50)));
        setAdmins(adminsSnap.docs.map((d) => d.data() as AdminUserRecord));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admin-collections');
    }
  }, [isSuperAdmin]);

  // Boot connection test + auth state listener
  useEffect(() => {
    testFirestoreConnection().then(setFirestoreConnected);
    refreshPublicData();

    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser?.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          if (adminSnap.exists()) {
            setAdminRecord(adminSnap.data() as AdminUserRecord);
          } else {
            setAdminRecord(null);
          }
          // Load user's saved circle configs & favorites
          const [favSnap, userCircleSnap] = await Promise.all([
            getDocs(query(collection(db, 'users', nextUser.uid, 'favorites'), limit(100))),
            getDocs(query(collection(db, 'circleConfigs'), where('userId', '==', nextUser.uid), limit(30))),
          ]);
          if (!favSnap.empty) {
            setFavorites(favSnap.docs.map((d) => `${d.data().itemType}:${d.data().itemId}`));
          }
          if (!userCircleSnap.empty) {
            const userCfgs = userCircleSnap.docs.map((d) => ({ ...(d.data() as CircleConfig), id: d.id }));
            setCircleConfigs((prev) => {
              const map = new Map<string, CircleConfig>();
              [...prev, ...userCfgs].forEach((c) => map.set(c.id, c));
              return Array.from(map.values());
            });
          }
        } catch (err) {
          console.warn('User profile sync error:', err);
        }
      } else {
        setAdminRecord(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [refreshPublicData]);

  const signIn = useCallback(async () => {
    await signInWithGoogle();
  }, []);

  const signOut = useCallback(async () => {
    await logoutUser();
    setAdminRecord(null);
  }, []);

  // Cart Operations
  const addToCart = useCallback((item: CartItem) => {
    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.productId === item.productId && c.variationLabel === item.variationLabel
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
        return next;
      }
      return [...prev, item];
    });
  }, []);

  const updateCartQty = useCallback(
    (productId: string, variationLabel: string | undefined, qty: number) => {
      if (qty <= 0) {
        setCart((prev) =>
          prev.filter((c) => !(c.productId === productId && c.variationLabel === variationLabel))
        );
        return;
      }
      setCart((prev) =>
        prev.map((c) =>
          c.productId === productId && c.variationLabel === variationLabel
            ? { ...c, quantity: qty }
            : c
        )
      );
    },
    []
  );

  const removeFromCart = useCallback((productId: string, variationLabel?: string) => {
    setCart((prev) =>
      prev.filter((c) => !(c.productId === productId && c.variationLabel === variationLabel))
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.unitPriceLkr * item.quantity, 0),
    [cart]
  );

  // Favorites
  const toggleFavorite = useCallback(
    async (itemType: 'theme' | 'effect', itemId: string) => {
      const key = `${itemType}:${itemId}`;
      const exists = favorites.includes(key);
      setFavorites((prev) => (exists ? prev.filter((k) => k !== key) : [...prev, key]));

      if (user?.emailVerified) {
        const favDocId = sanitizeId(`${itemType}-${itemId}`);
        const path = `users/${user.uid}/favorites/${favDocId}`;
        try {
          if (exists) {
            await deleteDoc(doc(db, 'users', user.uid, 'favorites', favDocId));
          } else {
            await setDoc(doc(db, 'users', user.uid, 'favorites', favDocId), {
              userId: user.uid,
              itemType,
              itemId: sanitizeId(itemId),
              createdAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
    },
    [favorites, user]
  );

  // Explicit Admin Seed Action
  const seedStarterCatalogToFirestore = useCallback(async () => {
    if (!isAdmin) throw new Error('Admin access required to seed catalog.');
    try {
      await setDoc(doc(db, 'siteSettings', 'main'), {
        ...siteSettings,
        updatedAt: serverTimestamp(),
      });
      for (const page of DEFAULT_PAGES) {
        await setDoc(doc(db, 'pages', page.id), {
          ...page,
          updatedBy: auth.currentUser?.uid || 'admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const banner of DEFAULT_BANNERS) {
        await setDoc(doc(db, 'banners', banner.id), {
          ...banner,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const t of DEFAULT_THEMES) {
        await setDoc(doc(db, 'themes', t.id), {
          ...t,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const fx of DEFAULT_EFFECTS) {
        await setDoc(doc(db, 'effects', fx.id), {
          ...fx,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const prod of DEFAULT_PRODUCTS) {
        await setDoc(doc(db, 'products', prod.id), {
          ...prod,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const cat of DEFAULT_CATEGORIES) {
        await setDoc(doc(db, 'categories', cat.id), {
          ...cat,
          createdAt: serverTimestamp(),
        });
      }
      for (const proj of DEFAULT_PROJECTS) {
        await setDoc(doc(db, 'projects', proj.id), {
          ...proj,
          createdAt: serverTimestamp(),
        });
      }
      for (const faq of DEFAULT_FAQS) {
        await setDoc(doc(db, 'faqs', faq.id), {
          ...faq,
          createdAt: serverTimestamp(),
        });
      }
      for (const m of DEFAULT_MEDIA) {
        await setDoc(doc(db, 'media', m.id), {
          ...m,
          uploadedBy: auth.currentUser?.uid || 'admin',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const sd of DEFAULT_SD_FILES) {
        await setDoc(doc(db, 'sdFiles', sd.id), {
          ...sd,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const wp of DEFAULT_WIFI_PROFILES) {
        await setDoc(doc(db, 'wifiProfiles', wp.id), {
          ...wp,
          updatedAt: serverTimestamp(),
        });
      }
      await logAdminActivity('SEED_CATALOG', 'System', 'Synchronized CYBER TRONIC starter catalog to Firestore');
      await refreshAdminData();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seed-catalog');
    }
  }, [isAdmin, siteSettings, logAdminActivity, refreshAdminData]);

  // CRUD Operations
  const saveSiteSettings = useCallback(
    async (next: SiteSettings) => {
      const clean: SiteSettings = { ...next };
      setSiteSettings(clean);
      try {
        await setDoc(doc(db, 'siteSettings', 'main'), {
          companyName: clean.companyName.slice(0, 120),
          tagline: (clean.tagline || '').slice(0, 240),
          logoUrl: (clean.logoUrl || '').slice(0, 1000),
          faviconUrl: (clean.faviconUrl || '').slice(0, 1000),
          accentColor: /^#[0-9A-Fa-f]{6}$/.test(clean.accentColor) ? clean.accentColor : '#B7F000',
          defaultThemeMode: clean.defaultThemeMode === 'dark' ? 'dark' : 'light',
          displayFont: (clean.displayFont || 'Red Hat Text').slice(0, 80),
          bodyFont: (clean.bodyFont || 'Instrument Sans').slice(0, 80),
          telephone: (clean.telephone || '').slice(0, 40),
          whatsapp: (clean.whatsapp || '').slice(0, 40),
          email: (clean.email || '').slice(0, 120),
          address: (clean.address || '').slice(0, 300),
          businessHours: (clean.businessHours || '').slice(0, 200),
          facebookUrl: (clean.facebookUrl || '').slice(0, 300),
          instagramUrl: (clean.instagramUrl || '').slice(0, 300),
          youtubeUrl: (clean.youtubeUrl || '').slice(0, 300),
          tiktokUrl: (clean.tiktokUrl || '').slice(0, 300),
          googleMapsUrl: (clean.googleMapsUrl || '').slice(0, 500),
          companyDescription: (clean.companyDescription || '').slice(0, 1000),
          footerText: (clean.footerText || '').slice(0, 300),
          brandingLine1: (clean.brandingLine1 || 'Powered by Lakbima DigitalOcean').slice(0, 120),
          brandingLine2: (clean.brandingLine2 || 'Lakbima Pixel Studio').slice(0, 120),
          seoTitle: (clean.seoTitle || '').slice(0, 160),
          seoDescription: (clean.seoDescription || '').slice(0, 320),
          ogImageUrl: (clean.ogImageUrl || '').slice(0, 1000),
          navigation: (clean.navigation || []).slice(0, 20),
          footerLinks: (clean.footerLinks || []).slice(0, 30),
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('UPDATE_SETTINGS', 'Settings', 'Updated site branding, contact, or appearance settings', 'main');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteSettings/main');
      }
    },
    [logAdminActivity]
  );

  const savePage = useCallback(
    async (page: CmsPage) => {
      const id = sanitizeId(page.id || page.slug);
      const isExisting = pages.some((p) => p.id === id);
      const nextPage: CmsPage = { ...page, id };
      setPages((prev) => {
        const idx = prev.findIndex((p) => p.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = nextPage;
          return copy;
        }
        return [...prev, nextPage];
      });
      try {
        const existingSnap = isExisting ? await getDoc(doc(db, 'pages', id)) : null;
        await setDoc(doc(db, 'pages', id), {
          slug: page.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 80),
          title: page.title.slice(0, 160),
          description: (page.description || '').slice(0, 400),
          seoTitle: (page.seoTitle || page.title).slice(0, 160),
          seoDescription: (page.seoDescription || page.description || '').slice(0, 320),
          status: page.status,
          sections: page.sections.slice(0, 30),
          updatedBy: auth.currentUser?.uid || 'admin',
          createdAt: existingSnap?.exists() ? existingSnap.data().createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('SAVE_PAGE', 'PageBuilder', `Saved page "${page.title}" (${page.status})`, id);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `pages/${id}`);
      }
    },
    [pages, logAdminActivity]
  );

  const deletePage = useCallback(
    async (id: string) => {
      const cleanId = sanitizeId(id);
      setPages((prev) => prev.filter((p) => p.id !== cleanId));
      try {
        await deleteDoc(doc(db, 'pages', cleanId));
        await logAdminActivity('DELETE_PAGE', 'Pages', `Deleted page ${cleanId}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `pages/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const saveBanner = useCallback(
    async (banner: Banner) => {
      const id = sanitizeId(banner.id);
      const next: Banner = { ...banner, id };
      setBanners((prev) => {
        const idx = prev.findIndex((b) => b.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = next;
          return copy;
        }
        return [next, ...prev];
      });
      try {
        const snap = await getDoc(doc(db, 'banners', id));
        await setDoc(doc(db, 'banners', id), {
          title: banner.title.slice(0, 180),
          subtitle: (banner.subtitle || '').slice(0, 400),
          kicker: (banner.kicker || '').slice(0, 120),
          ctaLabel: (banner.ctaLabel || '').slice(0, 60),
          ctaUrl: (banner.ctaUrl || '').slice(0, 300),
          secondaryCtaLabel: (banner.secondaryCtaLabel || '').slice(0, 60),
          secondaryCtaUrl: (banner.secondaryCtaUrl || '').slice(0, 300),
          desktopImage: (banner.desktopImage || '').slice(0, 350000),
          mobileImage: (banner.mobileImage || '').slice(0, 350000),
          bgColor: (banner.bgColor || '#111111').slice(0, 20),
          textColor: (banner.textColor || '#F7F7F3').slice(0, 20),
          fontFamily: (banner.fontFamily || 'Red Hat Text').slice(0, 80),
          fontSize: Math.min(96, Math.max(12, Number(banner.fontSize || 48))),
          overlayOpacity: Math.min(1, Math.max(0, Number(banner.overlayOpacity ?? 0.2))),
          imagePosition: (banner.imagePosition || 'center center').slice(0, 40),
          slot: (banner.slot || 'home-hero').slice(0, 40),
          published: Boolean(banner.published),
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('SAVE_BANNER', 'BannerCreator', `Saved banner "${banner.title}"`, id);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `banners/${id}`);
      }
    },
    [logAdminActivity]
  );

  const deleteBanner = useCallback(
    async (id: string) => {
      const cleanId = sanitizeId(id);
      setBanners((prev) => prev.filter((b) => b.id !== cleanId));
      try {
        await deleteDoc(doc(db, 'banners', cleanId));
        await logAdminActivity('DELETE_BANNER', 'BannerCreator', `Deleted banner ${cleanId}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `banners/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const saveTheme = useCallback(
    async (theme: LedTheme) => {
      const id = sanitizeId(theme.id);
      const next: LedTheme = { ...theme, id };
      setThemes((prev) => {
        const idx = prev.findIndex((t) => t.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = next;
          return copy;
        }
        return [next, ...prev];
      });
      try {
        const snap = await getDoc(doc(db, 'themes', id));
        await setDoc(doc(db, 'themes', id), {
          title: theme.title.slice(0, 140),
          category: theme.category,
          dimensions: theme.dimensions.slice(0, 40),
          pixelCount: Math.max(1, Number(theme.pixelCount || 372)),
          description: (theme.description || '').slice(0, 600),
          fileFormat: (theme.fileFormat || '.LED / .BIN').slice(0, 40),
          previewMode: theme.previewMode || 'matrix',
          previewImage: (theme.previewImage || '').slice(0, 350000),
          isPopular: Boolean(theme.isPopular),
          isNew: Boolean(theme.isNew),
          published: Boolean(theme.published),
          downloads: Math.max(0, Number(theme.downloads || 0)),
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('SAVE_THEME', 'Themes', `Saved LED theme "${theme.title}"`, id);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `themes/${id}`);
      }
    },
    [logAdminActivity]
  );

  const deleteTheme = useCallback(
    async (id: string) => {
      const cleanId = sanitizeId(id);
      setThemes((prev) => prev.filter((t) => t.id !== cleanId));
      try {
        await deleteDoc(doc(db, 'themes', cleanId));
        await logAdminActivity('DELETE_THEME', 'Themes', `Deleted theme ${cleanId}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `themes/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const saveEffect = useCallback(
    async (effect: LedEffect) => {
      const id = sanitizeId(effect.id);
      const next: LedEffect = { ...effect, id };
      setEffects((prev) => {
        const idx = prev.findIndex((e) => e.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = next;
          return copy;
        }
        return [next, ...prev];
      });
      try {
        const snap = await getDoc(doc(db, 'effects', id));
        await setDoc(doc(db, 'effects', id), {
          title: effect.title.slice(0, 140),
          category: effect.category.slice(0, 60),
          description: (effect.description || '').slice(0, 600),
          compatibility: (effect.compatibility || '').slice(0, 200),
          animationType: effect.animationType,
          primaryColor: (effect.primaryColor || '#B7F000').slice(0, 20),
          secondaryColor: (effect.secondaryColor || '#FFFFFF').slice(0, 20),
          speedDefault: Math.min(10, Math.max(1, Number(effect.speedDefault || 5))),
          published: Boolean(effect.published),
          downloads: Math.max(0, Number(effect.downloads || 0)),
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('SAVE_EFFECT', 'Effects', `Saved LED effect "${effect.title}"`, id);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `effects/${id}`);
      }
    },
    [logAdminActivity]
  );

  const deleteEffect = useCallback(
    async (id: string) => {
      const cleanId = sanitizeId(id);
      setEffects((prev) => prev.filter((e) => e.id !== cleanId));
      try {
        await deleteDoc(doc(db, 'effects', cleanId));
        await logAdminActivity('DELETE_EFFECT', 'Effects', `Deleted effect ${cleanId}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `effects/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const saveProduct = useCallback(
    async (product: Product) => {
      const id = sanitizeId(product.id);
      const next: Product = { ...product, id };
      setProducts((prev) => {
        const idx = prev.findIndex((p) => p.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = next;
          return copy;
        }
        return [next, ...prev];
      });
      try {
        const snap = await getDoc(doc(db, 'products', id));
        const payload: Record<string, unknown> = {
          title: product.title.slice(0, 180),
          category: product.category,
          priceLkr: Math.max(0, Number(product.priceLkr)),
          stock: Math.max(0, Number(product.stock)),
          sku: (product.sku || '').slice(0, 60),
          description: (product.description || '').slice(0, 1200),
          imageUrl: (product.imageUrl || '').slice(0, 350000),
          badgeText: (product.badgeText || '').slice(0, 40),
          variations: (product.variations || []).slice(0, 15),
          featured: Boolean(product.featured),
          published: Boolean(product.published),
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (typeof product.discountPriceLkr === 'number' && product.discountPriceLkr > 0) {
          payload.discountPriceLkr = product.discountPriceLkr;
        }
        await setDoc(doc(db, 'products', id), payload);
        await logAdminActivity('SAVE_PRODUCT', 'Shop', `Saved product "${product.title}" (LKR ${product.priceLkr})`, id);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `products/${id}`);
      }
    },
    [logAdminActivity]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      const cleanId = sanitizeId(id);
      setProducts((prev) => prev.filter((p) => p.id !== cleanId));
      try {
        await deleteDoc(doc(db, 'products', cleanId));
        await logAdminActivity('DELETE_PRODUCT', 'Shop', `Deleted product ${cleanId}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `products/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const saveCategory = useCallback(
    async (cat: CategoryItem) => {
      const id = sanitizeId(cat.id);
      setCategories((prev) => {
        const idx = prev.findIndex((c) => c.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...cat, id };
          return copy;
        }
        return [...prev, { ...cat, id }];
      });
      try {
        const snap = await getDoc(doc(db, 'categories', id));
        await setDoc(doc(db, 'categories', id), {
          name: cat.name.slice(0, 80),
          scope: cat.scope,
          slug: cat.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-').slice(0, 80),
          sortOrder: Number(cat.sortOrder || 0),
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
        });
        await logAdminActivity('SAVE_CATEGORY', 'Categories', `Saved category "${cat.name}"`, id);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `categories/${id}`);
      }
    },
    [logAdminActivity]
  );

  const deleteCategory = useCallback(
    async (id: string) => {
      const cleanId = sanitizeId(id);
      setCategories((prev) => prev.filter((c) => c.id !== cleanId));
      try {
        await deleteDoc(doc(db, 'categories', cleanId));
        await logAdminActivity('DELETE_CATEGORY', 'Categories', `Deleted category ${cleanId}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `categories/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const saveProject = useCallback(
    async (proj: ProjectItem) => {
      const id = sanitizeId(proj.id);
      setProjects((prev) => {
        const idx = prev.findIndex((p) => p.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...proj, id };
          return copy;
        }
        return [proj, ...prev];
      });
      try {
        const snap = await getDoc(doc(db, 'projects', id));
        await setDoc(doc(db, 'projects', id), {
          title: proj.title.slice(0, 160),
          location: proj.location.slice(0, 120),
          category: (proj.category || '').slice(0, 80),
          summary: (proj.summary || '').slice(0, 800),
          specs: (proj.specs || '').slice(0, 300),
          imageUrl: (proj.imageUrl || '').slice(0, 350000),
          featured: Boolean(proj.featured),
          published: Boolean(proj.published),
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
        });
        await logAdminActivity('SAVE_PROJECT', 'Projects', `Saved project "${proj.title}"`, id);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `projects/${id}`);
      }
    },
    [logAdminActivity]
  );

  const deleteProject = useCallback(
    async (id: string) => {
      const cleanId = sanitizeId(id);
      setProjects((prev) => prev.filter((p) => p.id !== cleanId));
      try {
        await deleteDoc(doc(db, 'projects', cleanId));
        await logAdminActivity('DELETE_PROJECT', 'Projects', `Deleted project ${cleanId}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `projects/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const saveFaq = useCallback(
    async (faq: FaqItem) => {
      const id = sanitizeId(faq.id);
      setFaqs((prev) => {
        const idx = prev.findIndex((f) => f.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...faq, id };
          return copy;
        }
        return [...prev, { ...faq, id }];
      });
      try {
        const snap = await getDoc(doc(db, 'faqs', id));
        await setDoc(doc(db, 'faqs', id), {
          question: faq.question.slice(0, 300),
          answer: faq.answer.slice(0, 2000),
          category: (faq.category || 'General').slice(0, 60),
          sortOrder: Number(faq.sortOrder || 0),
          published: Boolean(faq.published),
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
        });
        await logAdminActivity('SAVE_FAQ', 'FAQ', `Saved FAQ "${faq.question.slice(0, 48)}"`, id);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `faqs/${id}`);
      }
    },
    [logAdminActivity]
  );

  const deleteFaq = useCallback(
    async (id: string) => {
      const cleanId = sanitizeId(id);
      setFaqs((prev) => prev.filter((f) => f.id !== cleanId));
      try {
        await deleteDoc(doc(db, 'faqs', cleanId));
        await logAdminActivity('DELETE_FAQ', 'FAQ', `Deleted FAQ ${cleanId}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `faqs/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const saveMedia = useCallback(
    async (asset: MediaAsset) => {
      const id = sanitizeId(asset.id);
      setMedia((prev) => {
        const idx = prev.findIndex((m) => m.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...asset, id };
          return copy;
        }
        return [{ ...asset, id }, ...prev];
      });
      try {
        const snap = await getDoc(doc(db, 'media', id));
        await setDoc(doc(db, 'media', id), {
          name: asset.name.slice(0, 160),
          kind: asset.kind,
          category: (asset.category || 'Uploads').slice(0, 60),
          url: asset.url.slice(0, 350000),
          mimeType: (asset.mimeType || 'application/octet-stream').slice(0, 80),
          sizeBytes: Math.max(0, Number(asset.sizeBytes || 0)),
          dimensions: (asset.dimensions || '').slice(0, 60),
          uploadedBy: auth.currentUser?.uid || 'admin',
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('SAVE_MEDIA', 'MediaLibrary', `Saved media asset "${asset.name}"`, id);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `media/${id}`);
      }
    },
    [logAdminActivity]
  );

  const deleteMedia = useCallback(
    async (id: string) => {
      const cleanId = sanitizeId(id);
      setMedia((prev) => prev.filter((m) => m.id !== cleanId));
      try {
        await deleteDoc(doc(db, 'media', cleanId));
        await logAdminActivity('DELETE_MEDIA', 'MediaLibrary', `Deleted media ${cleanId}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `media/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const saveSdFile = useCallback(
    async (file: SdCardFile) => {
      const id = sanitizeId(file.id);
      setSdFiles((prev) => {
        const idx = prev.findIndex((f) => f.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...file, id };
          return copy;
        }
        return [{ ...file, id }, ...prev];
      });
      try {
        const snap = await getDoc(doc(db, 'sdFiles', id));
        await setDoc(doc(db, 'sdFiles', id), {
          filename: file.filename.slice(0, 120),
          category: (file.category || 'Custom').slice(0, 60),
          format: file.format,
          matrixSize: (file.matrixSize || '31x12').slice(0, 40),
          description: (file.description || '').slice(0, 400),
          content: file.content.slice(0, 120000),
          sizeBytes: file.content.length,
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('SAVE_SD_FILE', 'SdCardController', `Saved SD config file "${file.filename}"`, id);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `sdFiles/${id}`);
      }
    },
    [logAdminActivity]
  );

  const deleteSdFile = useCallback(
    async (id: string) => {
      const cleanId = sanitizeId(id);
      setSdFiles((prev) => prev.filter((f) => f.id !== cleanId));
      try {
        await deleteDoc(doc(db, 'sdFiles', cleanId));
        await logAdminActivity('DELETE_SD_FILE', 'SdCardController', `Deleted SD config file ${cleanId}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `sdFiles/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const saveWifiProfile = useCallback(
    async (profile: WifiProfile) => {
      const id = sanitizeId(profile.id);
      setWifiProfiles((prev) => {
        const idx = prev.findIndex((w) => w.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...profile, id };
          return copy;
        }
        return [...prev, { ...profile, id }];
      });
      try {
        await setDoc(doc(db, 'wifiProfiles', id), {
          deviceName: profile.deviceName.slice(0, 80),
          ssid: (profile.ssid || '').slice(0, 64),
          ipAddress: (profile.ipAddress || '').slice(0, 45),
          protocol: profile.protocol,
          pixelCount: Math.max(1, Number(profile.pixelCount)),
          brightness: Math.min(255, Math.max(0, Number(profile.brightness))),
          chipset: (profile.chipset || 'WS2812B').slice(0, 40),
          fpsLimit: Math.min(240, Math.max(1, Number(profile.fpsLimit))),
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('SAVE_WIFI_PROFILE', 'WifiController', `Saved WiFi preset "${profile.deviceName}"`, id);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `wifiProfiles/${id}`);
      }
    },
    [logAdminActivity]
  );

  const saveCircleConfig = useCallback(
    async (cfg: CircleConfig) => {
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Please sign in with Google to save Circle Divider configurations to the cloud.');
      const id = sanitizeId(cfg.id);
      const next: CircleConfig = { ...cfg, id, userId: uid };
      setCircleConfigs((prev) => {
        const idx = prev.findIndex((c) => c.id === id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = next;
          return copy;
        }
        return [next, ...prev];
      });
      try {
        const snap = await getDoc(doc(db, 'circleConfigs', id));
        await setDoc(doc(db, 'circleConfigs', id), {
          userId: uid,
          name: cfg.name.slice(0, 120),
          parts: Math.min(120, Math.max(2, Number(cfg.parts))),
          gapAngle: Math.min(350, Math.max(0, Number(cfg.gapAngle))),
          direction: cfg.direction,
          startAngle: Math.min(360, Math.max(0, Number(cfg.startAngle))),
          showNumbers: Boolean(cfg.showNumbers),
          showAngles: Boolean(cfg.showAngles),
          showCenter: Boolean(cfg.showCenter),
          showBorder: Boolean(cfg.showBorder),
          lineThickness: Number(cfg.lineThickness || 1.5),
          lineColor: (cfg.lineColor || '#111111').slice(0, 20),
          circleSize: Number(cfg.circleSize || 400),
          transparentBg: Boolean(cfg.transparentBg),
          disabledSectors: (cfg.disabledSectors || []).slice(0, 120),
          customLabels: cfg.customLabels || {},
          isPublicTemplate: Boolean(cfg.isPublicTemplate && isAdmin),
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `circleConfigs/${id}`);
      }
    },
    [isAdmin]
  );

  const deleteCircleConfig = useCallback(async (id: string) => {
    const cleanId = sanitizeId(id);
    setCircleConfigs((prev) => prev.filter((c) => c.id !== cleanId));
    try {
      await deleteDoc(doc(db, 'circleConfigs', cleanId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `circleConfigs/${cleanId}`);
    }
  }, []);

  const submitOrder = useCallback(
    async (
      payload: Omit<Order, 'id' | 'orderNumber' | 'userId' | 'status' | 'createdAt' | 'updatedAt'>
    ): Promise<Order> => {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        throw new Error('Please sign in with Google to submit a tracked order, or use WhatsApp Order below.');
      }
      const id = sanitizeId(`ord-${Date.now()}`);
      const orderNumber = `CT-${Math.floor(1000 + Math.random() * 9000)}`;
      const orderObj: Order = {
        ...payload,
        id,
        orderNumber,
        userId: uid,
        status: 'Pending',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      try {
        await setDoc(doc(db, 'orders', id), {
          orderNumber,
          userId: uid,
          customerName: payload.customerName.slice(0, 120),
          phone: payload.phone.slice(0, 40),
          email: (payload.email || '').slice(0, 120),
          city: (payload.city || '').slice(0, 100),
          address: (payload.address || '').slice(0, 400),
          paymentMethod: payload.paymentMethod,
          items: payload.items.slice(0, 30),
          subtotalLkr: Number(payload.subtotalLkr || 0),
          deliveryLkr: Number(payload.deliveryLkr || 0),
          totalLkr: Number(payload.totalLkr || 0),
          status: 'Pending',
          notes: (payload.notes || '').slice(0, 500),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setOrders((prev) => [orderObj, ...prev]);
        return orderObj;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `orders/${id}`);
      }
    },
    []
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      const cleanId = sanitizeId(orderId);
      setOrders((prev) => prev.map((o) => (o.id === cleanId ? { ...o, status } : o)));
      try {
        const snap = await getDoc(doc(db, 'orders', cleanId));
        if (!snap.exists()) return;
        const data = snap.data();
        await setDoc(doc(db, 'orders', cleanId), {
          ...data,
          status,
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('UPDATE_ORDER', 'Orders', `Updated order ${data.orderNumber} to ${status}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `orders/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const submitMessage = useCallback(
    async (payload: Omit<ContactMessage, 'id' | 'userId' | 'status' | 'createdAt'>) => {
      const uid = auth.currentUser?.uid;
      if (!uid) {
        throw new Error('Please sign in with Google to submit a message to Firestore, or use WhatsApp / Email directly.');
      }
      const id = sanitizeId(`msg-${Date.now()}`);
      try {
        await setDoc(doc(db, 'messages', id), {
          userId: uid,
          name: payload.name.slice(0, 120),
          phone: (payload.phone || '').slice(0, 40),
          email: (payload.email || '').slice(0, 120),
          subject: (payload.subject || 'Project Inquiry').slice(0, 160),
          message: payload.message.slice(0, 2000),
          status: 'Unread',
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `messages/${id}`);
      }
    },
    []
  );

  const updateMessageStatus = useCallback(
    async (messageId: string, status: ContactMessage['status']) => {
      const cleanId = sanitizeId(messageId);
      setMessages((prev) => prev.map((m) => (m.id === cleanId ? { ...m, status } : m)));
      try {
        const snap = await getDoc(doc(db, 'messages', cleanId));
        if (!snap.exists()) return;
        const data = snap.data();
        await setDoc(doc(db, 'messages', cleanId), {
          ...data,
          status,
        });
        await logAdminActivity('UPDATE_MESSAGE', 'Messages', `Marked message ${cleanId} as ${status}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `messages/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const saveAdminUser = useCallback(
    async (adminUser: AdminUserRecord) => {
      const uid = sanitizeId(adminUser.uid);
      setAdmins((prev) => {
        const idx = prev.findIndex((a) => a.uid === uid);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...adminUser, uid };
          return copy;
        }
        return [...prev, { ...adminUser, uid }];
      });
      try {
        const snap = await getDoc(doc(db, 'admins', uid));
        await setDoc(doc(db, 'admins', uid), {
          uid,
          email: adminUser.email.slice(0, 160),
          displayName: (adminUser.displayName || '').slice(0, 120),
          role: adminUser.role,
          permissions: (adminUser.permissions || []).slice(0, 30),
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('SAVE_ADMIN', 'Users', `Updated role ${adminUser.role} for ${adminUser.email}`, uid);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `admins/${uid}`);
      }
    },
    [logAdminActivity]
  );

  const deleteAdminUser = useCallback(
    async (uid: string) => {
      const cleanId = sanitizeId(uid);
      setAdmins((prev) => prev.filter((a) => a.uid !== cleanId));
      try {
        await deleteDoc(doc(db, 'admins', cleanId));
        await logAdminActivity('DELETE_ADMIN', 'Users', `Removed admin ${cleanId}`, cleanId);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `admins/${cleanId}`);
      }
    },
    [logAdminActivity]
  );

  const value: AppContextValue = {
    themeMode,
    toggleThemeMode,
    setThemeModeDirect,
    authReady,
    user,
    isAdmin,
    isSuperAdmin,
    adminRecord,
    signIn,
    signOut,
    loadingData,
    firestoreConnected,

    siteSettings,
    pages,
    banners,
    themes,
    effects,
    products,
    categories,
    projects,
    faqs,
    media,
    sdFiles,
    wifiProfiles,
    circleConfigs,
    orders,
    messages,
    admins,
    activityLogs,

    cart,
    cartCount,
    cartSubtotal,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,

    favorites,
    toggleFavorite,

    refreshPublicData,
    refreshAdminData,
    seedStarterCatalogToFirestore,

    saveSiteSettings,
    savePage,
    deletePage,
    saveBanner,
    deleteBanner,
    saveTheme,
    deleteTheme,
    saveEffect,
    deleteEffect,
    saveProduct,
    deleteProduct,
    saveCategory,
    deleteCategory,
    saveProject,
    deleteProject,
    saveFaq,
    deleteFaq,
    saveMedia,
    deleteMedia,
    saveSdFile,
    deleteSdFile,
    saveWifiProfile,
    saveCircleConfig,
    deleteCircleConfig,
    submitOrder,
    updateOrderStatus,
    submitMessage,
    updateMessageStatus,
    saveAdminUser,
    deleteAdminUser,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
