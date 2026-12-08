export type ThemeMode = 'light' | 'dark';

export interface NavItem {
  id: string;
  label: string;
  path: string;
  visible: boolean;
}

export interface FooterLinkGroup {
  id: string;
  title: string;
  links: { label: string; path: string }[];
}

export interface SiteSettings {
  companyName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  accentColor: string;
  defaultThemeMode: ThemeMode;
  displayFont: string;
  bodyFont: string;
  telephone: string;
  whatsapp: string;
  email: string;
  address: string;
  businessHours: string;
  facebookUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  tiktokUrl: string;
  googleMapsUrl: string;
  companyDescription: string;
  footerText: string;
  brandingLine1: string;
  brandingLine2: string;
  seoTitle: string;
  seoDescription: string;
  ogImageUrl: string;
  navigation: NavItem[];
  footerLinks: FooterLinkGroup[];
  updatedAt?: unknown;
}

export type PageSectionType =
  | 'hero'
  | 'services_grid'
  | 'themes_showcase'
  | 'effects_showcase'
  | 'products_grid'
  | 'projects_gallery'
  | 'testimonials'
  | 'contact_cta'
  | 'rich_text'
  | 'media_banner'
  | 'video_embed'
  | 'gallery_grid';

export interface PageSection {
  id: string;
  type: PageSectionType;
  label: string;
  visible: boolean;
  heading: string;
  subheading?: string;
  body?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  secondaryCtaLabel?: string;
  secondaryCtaUrl?: string;
  imageUrl?: string;
  videoUrl?: string;
  backgroundColor?: string;
  textColor?: string;
  fontFamily?: string;
  paddingY?: 'sm' | 'md' | 'lg' | 'xl';
  maxWidth?: 'narrow' | 'standard' | 'wide';
  columns?: 2 | 3 | 4;
  items?: { id: string; title: string; subtitle?: string; meta?: string; url?: string; imageUrl?: string }[];
}

export interface CmsPage {
  id: string;
  slug: string;
  title: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
  status: 'draft' | 'published';
  sections: PageSection[];
  updatedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  kicker: string;
  ctaLabel: string;
  ctaUrl: string;
  secondaryCtaLabel: string;
  secondaryCtaUrl: string;
  desktopImage: string;
  mobileImage: string;
  bgColor: string;
  textColor: string;
  fontFamily: string;
  fontSize: number;
  overlayOpacity: number;
  imagePosition: string;
  slot: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type LedThemeCategory =
  | 'Square'
  | 'Radial'
  | '3/4 Arc'
  | 'Circular'
  | 'Custom Patterns'
  | 'Special Designs';

export interface LedTheme {
  id: string;
  title: string;
  category: LedThemeCategory;
  dimensions: string;
  pixelCount: number;
  description: string;
  fileFormat: string;
  previewMode: 'matrix' | 'radial' | 'arc' | 'circular' | 'image';
  previewImage?: string;
  isPopular?: boolean;
  isNew?: boolean;
  published: boolean;
  downloads: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EffectAnimationType =
  | 'wave'
  | 'radial_pulse'
  | 'meteor'
  | 'matrix_rain'
  | 'fire'
  | 'aurora'
  | 'strobe';

export interface LedEffect {
  id: string;
  title: string;
  category: string;
  description: string;
  compatibility: string;
  animationType: EffectAnimationType;
  primaryColor: string;
  secondaryColor: string;
  speedDefault: number;
  published: boolean;
  downloads: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ProductCategory =
  | 'LED Matrix Panels'
  | 'WS2812B LED Strips'
  | 'LED Pixels'
  | 'Power Supplies'
  | 'LED Controllers'
  | 'Connectors'
  | 'Accessories';

export interface ProductVariation {
  label: string;
  priceLkr: number;
  stock: number;
}

export interface Product {
  id: string;
  title: string;
  category: ProductCategory;
  priceLkr: number;
  discountPriceLkr?: number;
  stock: number;
  sku: string;
  description: string;
  imageUrl?: string;
  badgeText?: string;
  variations?: ProductVariation[];
  featured?: boolean;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CategoryItem {
  id: string;
  name: string;
  scope: 'shop' | 'themes' | 'effects';
  slug: string;
  sortOrder: number;
  createdAt?: unknown;
}

export interface CartItem {
  productId: string;
  title: string;
  variationLabel?: string;
  unitPriceLkr: number;
  quantity: number;
  imageUrl?: string;
}

export type OrderStatus = 'Pending' | 'Processing' | 'Dispatched' | 'Delivered' | 'Cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  phone: string;
  email?: string;
  city?: string;
  address?: string;
  paymentMethod: 'Cash on Delivery' | 'Bank Transfer' | 'WhatsApp Confirmation';
  items: CartItem[];
  subtotalLkr: number;
  deliveryLkr: number;
  totalLkr: number;
  status: OrderStatus;
  notes?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  name: string;
  kind: 'image' | 'video' | 'svg' | 'led';
  category: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  dimensions?: string;
  uploadedBy?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  title: string;
  location: string;
  category: string;
  summary: string;
  specs: string;
  imageUrl?: string;
  featured: boolean;
  published: boolean;
  createdAt?: unknown;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
  sortOrder: number;
  published: boolean;
  createdAt?: unknown;
}

export interface ContactMessage {
  id: string;
  userId: string;
  name: string;
  phone?: string;
  email?: string;
  subject?: string;
  message: string;
  status: 'Unread' | 'Replied' | 'Archived';
  createdAt?: unknown;
}

export interface CircleConfig {
  id: string;
  userId: string;
  name: string;
  parts: number;
  gapAngle: number;
  direction: 'ltr' | 'rtl';
  startAngle: number;
  showNumbers: boolean;
  showAngles: boolean;
  showCenter: boolean;
  showBorder: boolean;
  lineThickness: number;
  lineColor: string;
  circleSize: number;
  transparentBg: boolean;
  disabledSectors: number[];
  customLabels: Record<string, string>;
  isPublicTemplate: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SdCardFile {
  id: string;
  filename: string;
  category: string;
  format: '.led' | '.cfg' | '.bin' | '.json';
  matrixSize: string;
  description: string;
  content: string;
  sizeBytes: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface WifiProfile {
  id: string;
  deviceName: string;
  ssid: string;
  ipAddress: string;
  protocol: 'Art-Net' | 'E1.31 sACN' | 'WLED UDP' | 'HTTP API';
  pixelCount: number;
  brightness: number;
  chipset: string;
  fpsLimit: number;
  updatedAt?: unknown;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  displayName?: string;
  role: 'super_admin' | 'editor';
  permissions: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ActivityLogItem {
  id: string;
  actorUid: string;
  actorEmail?: string;
  action: string;
  module: string;
  targetId?: string;
  summary: string;
  createdAt?: unknown;
}
