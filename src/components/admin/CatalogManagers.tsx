import React, { useState } from 'react';
import {
  Check,
  Edit3,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type {
  CategoryItem,
  ContactMessage,
  EffectAnimationType,
  FaqItem,
  LedEffect,
  LedTheme,
  LedThemeCategory,
  OrderStatus,
  Product,
  ProductCategory,
  ProjectItem,
  SdCardFile,
  WifiProfile,
} from '../../types/cms';
import { compressImageToDataUrl } from '../../lib/imageUtils';
import { SmartImage } from '../SmartImage';
import { ThemePreviewGraphic } from '../ThemePreviewGraphic';
import { EffectCanvas } from '../EffectCanvas';

const THEME_CATEGORIES: LedThemeCategory[] = [
  'Square',
  'Radial',
  '3/4 Arc',
  'Circular',
  'Custom Patterns',
  'Special Designs',
];

const PRODUCT_CATEGORIES: ProductCategory[] = [
  'LED Matrix Panels',
  'WS2812B LED Strips',
  'LED Pixels',
  'Power Supplies',
  'LED Controllers',
  'Connectors',
  'Accessories',
];

const EFFECT_TYPES: EffectAnimationType[] = [
  'wave',
  'radial_pulse',
  'meteor',
  'matrix_rain',
  'fire',
  'aurora',
  'strobe',
];

export const ThemesAndEffectsManager: React.FC = () => {
  const { themes, effects, saveTheme, deleteTheme, saveEffect, deleteEffect } = useApp();
  const [subTab, setSubTab] = useState<'themes' | 'effects'>('themes');

  const [editingTheme, setEditingTheme] = useState<LedTheme>({
    id: `theme-${Date.now()}`,
    title: '',
    category: 'Square',
    dimensions: '31x12 · 2ft',
    pixelCount: 372,
    description: '',
    fileFormat: '.LED / .BIN',
    previewMode: 'matrix',
    previewImage: '',
    isPopular: false,
    isNew: true,
    published: true,
    downloads: 0,
  });

  const [editingEffect, setEditingEffect] = useState<LedEffect>({
    id: `fx-${Date.now()}`,
    title: '',
    category: 'Wave & Flow',
    description: '',
    compatibility: 'WS2812B, WS2811, SK6812 · WiFi & SD Controllers',
    animationType: 'wave',
    primaryColor: '#B7F000',
    secondaryColor: '#FFFFFF',
    speedDefault: 5,
    published: true,
    downloads: 0,
  });

  const [notice, setNotice] = useState('');

  const handleThemeImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 960, 220_000);
      setEditingTheme((prev) => ({
        ...prev,
        previewImage: compressed.dataUrl,
        previewMode: 'image',
      }));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveTheme = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTheme.title.trim()) return;
    await saveTheme(editingTheme);
    setNotice(`Saved LED theme "${editingTheme.title}".`);
    setEditingTheme({
      id: `theme-${Date.now()}`,
      title: '',
      category: 'Square',
      dimensions: '31x12 · 2ft',
      pixelCount: 372,
      description: '',
      fileFormat: '.LED / .BIN',
      previewMode: 'matrix',
      previewImage: '',
      isPopular: false,
      isNew: true,
      published: true,
      downloads: 0,
    });
  };

  const handleSaveEffect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEffect.title.trim()) return;
    await saveEffect(editingEffect);
    setNotice(`Saved LED effect "${editingEffect.title}".`);
    setEditingEffect({
      id: `fx-${Date.now()}`,
      title: '',
      category: 'Wave & Flow',
      description: '',
      compatibility: 'WS2812B, WS2811, SK6812 · WiFi & SD Controllers',
      animationType: 'wave',
      primaryColor: '#B7F000',
      secondaryColor: '#FFFFFF',
      speedDefault: 5,
      published: true,
      downloads: 0,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab('themes')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            subTab === 'themes' ? 'bg-accent text-on-accent' : 'border border-light-outline dark:border-dark-outline'
          }`}
        >
          LED Themes ({themes.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('effects')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            subTab === 'effects' ? 'bg-accent text-on-accent' : 'border border-light-outline dark:border-dark-outline'
          }`}
        >
          Effects Library ({effects.length})
        </button>
      </div>

      {notice && (
        <div className="px-4 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-xs">
          {notice}
        </div>
      )}

      {subTab === 'themes' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveTheme}
            className="xl:col-span-5 p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3"
          >
            <h3 className="font-headline text-base font-semibold">Add / Edit LED Theme</h3>
            <input
              type="text"
              required
              value={editingTheme.title}
              onChange={(e) => setEditingTheme({ ...editingTheme, title: e.target.value })}
              placeholder="Theme Title (e.g. Vesak Lotus Radial 31x12)"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={editingTheme.category}
                onChange={(e) =>
                  setEditingTheme({ ...editingTheme, category: e.target.value as LedThemeCategory })
                }
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              >
                {THEME_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="text"
                value={editingTheme.dimensions}
                onChange={(e) => setEditingTheme({ ...editingTheme, dimensions: e.target.value })}
                placeholder="31x12 · 2ft"
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                value={editingTheme.pixelCount}
                onChange={(e) => setEditingTheme({ ...editingTheme, pixelCount: Number(e.target.value) })}
                placeholder="Pixel Count"
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
              <select
                value={editingTheme.previewMode}
                onChange={(e) =>
                  setEditingTheme({
                    ...editingTheme,
                    previewMode: e.target.value as LedTheme['previewMode'],
                  })
                }
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              >
                <option value="matrix">SVG Matrix</option>
                <option value="radial">SVG Radial</option>
                <option value="arc">SVG 3/4 Arc</option>
                <option value="circular">SVG Circular</option>
                <option value="image">Custom Preview Image</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={editingTheme.description}
              onChange={(e) => setEditingTheme({ ...editingTheme, description: e.target.value })}
              placeholder="Theme description and wiring guidelines..."
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-light-outline dark:border-dark-outline text-xs cursor-pointer">
                <Upload className="w-3.5 h-3.5" /> Upload Preview Image
                <input type="file" accept="image/*" onChange={handleThemeImageUpload} className="hidden" />
              </label>
              <label className="flex items-center gap-1.5 text-xs">
                <input
                  type="checkbox"
                  checked={editingTheme.published}
                  onChange={(e) => setEditingTheme({ ...editingTheme, published: e.target.checked })}
                />
                Published
              </label>
            </div>
            <button
              type="submit"
              className="py-2 rounded-full bg-accent text-on-accent text-xs font-semibold"
            >
              Save LED Theme
            </button>
          </form>

          <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
            {themes.map((t) => (
              <div
                key={t.id}
                className="p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3"
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span>{t.dimensions} · {t.category}</span>
                  <span className={t.published ? 'text-success dark:text-accent' : 'text-warning'}>
                    {t.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <ThemePreviewGraphic theme={t} />
                <div>
                  <h4 className="font-semibold text-sm">{t.title}</h4>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                    {t.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <button
                    type="button"
                    onClick={() => setEditingTheme(t)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-light-outline dark:border-dark-outline text-xs"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => saveTheme({ ...t, published: !t.published })}
                    className="px-3 py-1 rounded-full border border-light-outline dark:border-dark-outline text-xs"
                  >
                    {t.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTheme(t.id)}
                    className="p-1.5 rounded-full text-error ml-auto"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveEffect}
            className="xl:col-span-5 p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3"
          >
            <h3 className="font-headline text-base font-semibold">Add / Edit LED Effect</h3>
            <input
              type="text"
              required
              value={editingEffect.title}
              onChange={(e) => setEditingEffect({ ...editingEffect, title: e.target.value })}
              placeholder="Effect Name (e.g. Electric Lime Wave)"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={editingEffect.category}
                onChange={(e) => setEditingEffect({ ...editingEffect, category: e.target.value })}
                placeholder="Category"
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
              <select
                value={editingEffect.animationType}
                onChange={(e) =>
                  setEditingEffect({
                    ...editingEffect,
                    animationType: e.target.value as EffectAnimationType,
                  })
                }
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              >
                {EFFECT_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold">Primary</span>
                <input
                  type="color"
                  value={editingEffect.primaryColor}
                  onChange={(e) => setEditingEffect({ ...editingEffect, primaryColor: e.target.value })}
                  className="w-full h-8 rounded border border-light-outline dark:border-dark-outline"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold">Secondary</span>
                <input
                  type="color"
                  value={editingEffect.secondaryColor}
                  onChange={(e) => setEditingEffect({ ...editingEffect, secondaryColor: e.target.value })}
                  className="w-full h-8 rounded border border-light-outline dark:border-dark-outline"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold">Speed ({editingEffect.speedDefault})</span>
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={editingEffect.speedDefault}
                  onChange={(e) =>
                    setEditingEffect({ ...editingEffect, speedDefault: Number(e.target.value) })
                  }
                />
              </label>
            </div>
            <input
              type="text"
              value={editingEffect.compatibility}
              onChange={(e) => setEditingEffect({ ...editingEffect, compatibility: e.target.value })}
              placeholder="Hardware compatibility"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <textarea
              rows={2}
              value={editingEffect.description}
              onChange={(e) => setEditingEffect({ ...editingEffect, description: e.target.value })}
              placeholder="Effect description"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={editingEffect.published}
                onChange={(e) => setEditingEffect({ ...editingEffect, published: e.target.checked })}
              />
              Publish live to Effects Library
            </label>
            <EffectCanvas
              animationType={editingEffect.animationType}
              primaryColor={editingEffect.primaryColor}
              secondaryColor={editingEffect.secondaryColor}
              speed={editingEffect.speedDefault}
            />
            <button type="submit" className="py-2 rounded-full bg-accent text-on-accent text-xs font-semibold">
              Save LED Effect
            </button>
          </form>

          <div className="xl:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-4">
            {effects.map((fx) => (
              <div
                key={fx.id}
                className="p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3"
              >
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span>{fx.category} · {fx.animationType}</span>
                  <span className={fx.published ? 'text-success dark:text-accent' : 'text-warning'}>
                    {fx.published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <EffectCanvas
                  animationType={fx.animationType}
                  primaryColor={fx.primaryColor}
                  secondaryColor={fx.secondaryColor}
                  speed={fx.speedDefault}
                />
                <h4 className="font-semibold text-sm">{fx.title}</h4>
                <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant">
                  <button
                    type="button"
                    onClick={() => setEditingEffect(fx)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-light-outline dark:border-dark-outline text-xs"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => saveEffect({ ...fx, published: !fx.published })}
                    className="px-3 py-1 rounded-full border border-light-outline dark:border-dark-outline text-xs"
                  >
                    {fx.published ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteEffect(fx.id)}
                    className="p-1.5 rounded-full text-error ml-auto"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const ShopAndCategoriesManager: React.FC = () => {
  const { products, categories, media, saveProduct, deleteProduct, saveCategory, deleteCategory } = useApp();
  const [subTab, setSubTab] = useState<'products' | 'categories'>('products');

  const [prod, setProd] = useState<Product>({
    id: `prod-${Date.now()}`,
    title: '',
    category: 'LED Matrix Panels',
    priceLkr: 2500,
    discountPriceLkr: undefined,
    stock: 15,
    sku: `CT-${Math.floor(100 + Math.random() * 900)}`,
    description: '',
    imageUrl: '/src/assets/images/product_led_matrix_1796721801266.jpg',
    badgeText: '',
    variations: [],
    featured: false,
    published: true,
  });

  const [catName, setCatName] = useState('');
  const [catScope, setCatScope] = useState<CategoryItem['scope']>('shop');
  const [notice, setNotice] = useState('');

  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToDataUrl(file, 960, 240_000);
      setProd((prev) => ({ ...prev, imageUrl: compressed.dataUrl }));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prod.title.trim()) return;
    await saveProduct(prod);
    setNotice(`Saved product "${prod.title}" (LKR ${prod.priceLkr.toLocaleString('en-LK')}).`);
    setProd({
      id: `prod-${Date.now()}`,
      title: '',
      category: 'LED Matrix Panels',
      priceLkr: 2500,
      discountPriceLkr: undefined,
      stock: 15,
      sku: `CT-${Math.floor(100 + Math.random() * 900)}`,
      description: '',
      imageUrl: '/src/assets/images/product_led_matrix_1796721801266.jpg',
      badgeText: '',
      variations: [],
      featured: false,
      published: true,
    });
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    const slug = catName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-');
    await saveCategory({
      id: `cat-${catScope}-${slug}`,
      name: catName.trim(),
      scope: catScope,
      slug,
      sortOrder: categories.length + 1,
    });
    setCatName('');
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setSubTab('products')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            subTab === 'products' ? 'bg-accent text-on-accent' : 'border border-light-outline dark:border-dark-outline'
          }`}
        >
          Products &amp; Stock ({products.length})
        </button>
        <button
          type="button"
          onClick={() => setSubTab('categories')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            subTab === 'categories' ? 'bg-accent text-on-accent' : 'border border-light-outline dark:border-dark-outline'
          }`}
        >
          Categories ({categories.length})
        </button>
      </div>

      {notice && (
        <div className="px-4 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-xs">
          {notice}
        </div>
      )}

      {subTab === 'products' ? (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveProduct}
            className="xl:col-span-5 p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3"
          >
            <h3 className="font-headline text-base font-semibold">Add / Edit Shop Product (LKR)</h3>
            <input
              type="text"
              required
              value={prod.title}
              onChange={(e) => setProd({ ...prod, title: e.target.value })}
              placeholder="Product Name"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={prod.category}
                onChange={(e) => setProd({ ...prod, category: e.target.value as ProductCategory })}
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <input
                type="text"
                value={prod.sku}
                onChange={(e) => setProd({ ...prod, sku: e.target.value })}
                placeholder="SKU"
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold">Price (LKR)</span>
                <input
                  type="number"
                  min={0}
                  value={prod.priceLkr}
                  onChange={(e) => setProd({ ...prod, priceLkr: Number(e.target.value) })}
                  className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold">Discount (Opt)</span>
                <input
                  type="number"
                  min={0}
                  value={prod.discountPriceLkr || ''}
                  onChange={(e) =>
                    setProd({
                      ...prod,
                      discountPriceLkr: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[11px] font-semibold">Stock Qty</span>
                <input
                  type="number"
                  min={0}
                  value={prod.stock}
                  onChange={(e) => setProd({ ...prod, stock: Number(e.target.value) })}
                  className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
                />
              </label>
            </div>

            <textarea
              rows={2}
              value={prod.description}
              onChange={(e) => setProd({ ...prod, description: e.target.value })}
              placeholder="Technical description, voltage, amperage..."
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold">Product Image</span>
                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full border border-light-outline dark:border-dark-outline text-[11px] cursor-pointer">
                  <Upload className="w-3 h-3" /> Upload
                  <input type="file" accept="image/*" onChange={handleProductImageUpload} className="hidden" />
                </label>
              </div>
              <input
                type="text"
                value={prod.imageUrl || ''}
                onChange={(e) => setProd({ ...prod, imageUrl: e.target.value })}
                className="px-3 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
              {media.filter((m) => m.kind === 'image').length > 0 && (
                <select
                  value=""
                  onChange={(e) => {
                    if (e.target.value) setProd({ ...prod, imageUrl: e.target.value });
                  }}
                  className="px-2.5 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                >
                  <option value="">Pick from Media Library…</option>
                  {media
                    .filter((m) => m.kind === 'image')
                    .map((m) => (
                      <option key={m.id} value={m.url}>
                        {m.name}
                      </option>
                    ))}
                </select>
              )}
            </div>

            <div className="flex items-center gap-4 text-xs">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={prod.published}
                  onChange={(e) => setProd({ ...prod, published: e.target.checked })}
                />
                Published
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={Boolean(prod.featured)}
                  onChange={(e) => setProd({ ...prod, featured: e.target.checked })}
                />
                Featured on Home
              </label>
            </div>

            <button type="submit" className="py-2 rounded-full bg-accent text-on-accent text-xs font-semibold">
              Save Product
            </button>
          </form>

          <div className="xl:col-span-7 flex flex-col gap-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="p-3.5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SmartImage src={p.imageUrl} alt={p.title} className="w-14 h-12 rounded object-cover shrink-0" />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{p.title}</div>
                    <div className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {p.category} · LKR {p.priceLkr.toLocaleString('en-LK')} ·{' '}
                      <span className={p.stock <= 0 ? 'text-error font-semibold' : ''}>
                        {p.stock} in stock
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setProd(p)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-light-outline dark:border-dark-outline text-xs"
                  >
                    <Edit3 className="w-3 h-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteProduct(p.id)}
                    className="p-1.5 rounded-full text-error"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveCategory}
            className="md:col-span-4 p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3"
          >
            <h3 className="font-headline text-base font-semibold">Add Category</h3>
            <input
              type="text"
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Category label"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <select
              value={catScope}
              onChange={(e) => setCatScope(e.target.value as CategoryItem['scope'])}
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            >
              <option value="shop">Shop Category</option>
              <option value="themes">LED Theme Category</option>
              <option value="effects">Effects Category</option>
            </select>
            <button type="submit" className="py-2 rounded-full bg-accent text-on-accent text-xs font-semibold">
              <Plus className="w-3.5 h-3.5 inline mr-1" /> Save Category
            </button>
          </form>

          <div className="md:col-span-8 flex flex-col gap-2">
            {categories.map((c) => (
              <div
                key={c.id}
                className="p-3 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex items-center justify-between"
              >
                <div>
                  <span className="text-sm font-semibold">{c.name}</span>
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container font-mono text-[10px] uppercase">
                    {c.scope}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => deleteCategory(c.id)}
                  className="p-1.5 rounded-full text-error"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const OrdersAndMessagesManager: React.FC<{ initialTab?: 'orders' | 'messages' }> = ({
  initialTab = 'orders',
}) => {
  const { orders, messages, updateOrderStatus, updateMessageStatus } = useApp();
  const [tab, setTab] = useState<'orders' | 'messages'>(initialTab);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            tab === 'orders' ? 'bg-accent text-on-accent' : 'border border-light-outline dark:border-dark-outline'
          }`}
        >
          Orders ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('messages')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            tab === 'messages' ? 'bg-accent text-on-accent' : 'border border-light-outline dark:border-dark-outline'
          }`}
        >
          Customer Messages ({messages.length})
        </button>
      </div>

      {tab === 'orders' ? (
        <div className="rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <th className="py-3 px-4">Order #</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4">Total (LKR)</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    No customer orders recorded in Firestore yet. Orders placed via Shop Checkout appear here.
                  </td>
                </tr>
              ) : (
                orders.map((ord) => (
                  <tr key={ord.id}>
                    <td className="py-3 px-4 font-mono font-semibold">{ord.orderNumber}</td>
                    <td className="py-3 px-4">
                      <div className="font-semibold">{ord.customerName}</div>
                      <div className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {ord.phone} · {ord.city}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {ord.items.map((it) => `${it.title} ×${it.quantity}`).join(', ')}
                    </td>
                    <td className="py-3 px-4">{ord.paymentMethod}</td>
                    <td className="py-3 px-4 font-mono tabular-nums font-semibold">
                      LKR {ord.totalLkr.toLocaleString('en-LK')}
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={ord.status}
                        onChange={(e) => updateOrderStatus(ord.id, e.target.value as OrderStatus)}
                        className="px-2.5 py-1 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                      >
                        {(['Pending', 'Processing', 'Dispatched', 'Delivered', 'Cancelled'] as OrderStatus[]).map(
                          (st) => (
                            <option key={st} value={st}>{st}</option>
                          )
                        )}
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {messages.length === 0 ? (
            <div className="p-8 rounded-md border border-dashed border-light-outline dark:border-dark-outline text-center text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No inquiries received in Firestore yet.
            </div>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className="p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-wrap items-start justify-between gap-4"
              >
                <div className="flex flex-col gap-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">{m.subject || 'Project Inquiry'}</span>
                    <span className="px-2 py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container font-mono text-[10px]">
                      {m.status}
                    </span>
                  </div>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    From: {m.name} ({m.phone || m.email || 'No contact'})
                  </p>
                  <p className="text-sm mt-1">{m.message}</p>
                </div>
                <select
                  value={m.status}
                  onChange={(e) => updateMessageStatus(m.id, e.target.value as ContactMessage['status'])}
                  className="px-3 py-1.5 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
                >
                  <option value="Unread">Unread</option>
                  <option value="Replied">Replied</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export const ContentAndHardwareManager: React.FC<{
  initialSection?: 'projects' | 'faqs' | 'controllers';
}> = ({ initialSection = 'projects' }) => {
  const {
    projects,
    faqs,
    sdFiles,
    wifiProfiles,
    saveProject,
    deleteProject,
    saveFaq,
    deleteFaq,
    saveSdFile,
    deleteSdFile,
    saveWifiProfile,
  } = useApp();

  const [tab, setTab] = useState<'projects' | 'faqs' | 'controllers'>(initialSection);
  const [proj, setProj] = useState<ProjectItem>({
    id: `proj-${Date.now()}`,
    title: '',
    location: 'Colombo, Sri Lanka',
    category: 'Architectural LED',
    summary: '',
    specs: '',
    imageUrl: '/src/assets/images/project_architectural_led_1796721802386.jpg',
    featured: false,
    published: true,
  });

  const [faq, setFaq] = useState<FaqItem>({
    id: `faq-${Date.now()}`,
    question: '',
    answer: '',
    category: 'Hardware',
    sortOrder: faqs.length + 1,
    published: true,
  });

  const [sdFile, setSdFile] = useState<SdCardFile>({
    id: `sd-${Date.now()}`,
    filename: 'custom_pattern.led',
    category: '31x12 Stage',
    format: '.led',
    matrixSize: '31x12',
    description: '',
    content: '# CYBER TRONIC .LED\nMATRIX=31x12\nFPS=30\nFRAME0=B7F000',
    sizeBytes: 56,
  });

  const [wifi, setWifi] = useState<WifiProfile>(
    wifiProfiles[0] || {
      id: 'wifi-main',
      deviceName: 'CT-Colombo-Node01',
      ssid: 'CYBERTRONIC-LED',
      ipAddress: '192.168.4.1',
      protocol: 'Art-Net',
      pixelCount: 372,
      brightness: 180,
      chipset: 'WS2812B',
      fpsLimit: 60,
    }
  );
  const [savedNotice, setSavedNotice] = useState('');

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setTab('projects')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            tab === 'projects' ? 'bg-accent text-on-accent' : 'border border-light-outline dark:border-dark-outline'
          }`}
        >
          Projects &amp; Gallery ({projects.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('faqs')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            tab === 'faqs' ? 'bg-accent text-on-accent' : 'border border-light-outline dark:border-dark-outline'
          }`}
        >
          FAQ ({faqs.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('controllers')}
          className={`px-4 py-2 rounded-full text-xs font-semibold ${
            tab === 'controllers' ? 'bg-accent text-on-accent' : 'border border-light-outline dark:border-dark-outline'
          }`}
        >
          WiFi &amp; SD Presets
        </button>
      </div>

      {savedNotice && (
        <div className="px-4 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-xs flex items-center gap-2">
          <Check className="w-4 h-4 text-success" />
          <span>{savedNotice}</span>
        </div>
      )}

      {tab === 'projects' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!proj.title.trim()) return;
              await saveProject(proj);
              setSavedNotice(`Saved project "${proj.title}".`);
              setProj({
                id: `proj-${Date.now()}`,
                title: '',
                location: 'Colombo, Sri Lanka',
                category: 'Architectural LED',
                summary: '',
                specs: '',
                imageUrl: '/src/assets/images/project_architectural_led_1796721802386.jpg',
                featured: false,
                published: true,
              });
            }}
            className="xl:col-span-5 p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3"
          >
            <h3 className="font-headline text-base font-semibold">Add / Edit Project Showcase</h3>
            <input
              type="text"
              required
              value={proj.title}
              onChange={(e) => setProj({ ...proj, title: e.target.value })}
              placeholder="Project Title"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <input
              type="text"
              value={proj.location}
              onChange={(e) => setProj({ ...proj, location: e.target.value })}
              placeholder="Location (e.g. Kandy, Sri Lanka)"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <input
              type="text"
              value={proj.specs}
              onChange={(e) => setProj({ ...proj, specs: e.target.value })}
              placeholder="Specs (e.g. WS2812B 31x12 · 5V 60A)"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
            />
            <textarea
              rows={2}
              value={proj.summary}
              onChange={(e) => setProj({ ...proj, summary: e.target.value })}
              placeholder="Summary"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <input
              type="text"
              value={proj.imageUrl || ''}
              onChange={(e) => setProj({ ...proj, imageUrl: e.target.value })}
              placeholder="Image URL"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
            />
            <button type="submit" className="py-2 rounded-full bg-accent text-on-accent text-xs font-semibold">
              Save Project
            </button>
          </form>

          <div className="xl:col-span-7 flex flex-col gap-3">
            {projects.map((p) => (
              <div
                key={p.id}
                className="p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SmartImage src={p.imageUrl} alt={p.title} className="w-16 h-12 rounded object-cover shrink-0" />
                  <div className="min-w-0">
                    <h4 className="font-semibold text-sm truncate">{p.title}</h4>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {p.location} · {p.specs}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setProj(p)}
                    className="px-3 py-1 rounded-full border border-light-outline dark:border-dark-outline text-xs"
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => deleteProject(p.id)} className="p-1.5 text-error">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'faqs' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!faq.question.trim() || !faq.answer.trim()) return;
              await saveFaq(faq);
              setSavedNotice('FAQ entry saved.');
              setFaq({
                id: `faq-${Date.now()}`,
                question: '',
                answer: '',
                category: 'Hardware',
                sortOrder: faqs.length + 1,
                published: true,
              });
            }}
            className="xl:col-span-5 p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3"
          >
            <h3 className="font-headline text-base font-semibold">Add / Edit FAQ</h3>
            <input
              type="text"
              required
              value={faq.question}
              onChange={(e) => setFaq({ ...faq, question: e.target.value })}
              placeholder="Question"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <input
              type="text"
              value={faq.category}
              onChange={(e) => setFaq({ ...faq, category: e.target.value })}
              placeholder="Category (Hardware / Controllers / Delivery)"
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <textarea
              rows={3}
              required
              value={faq.answer}
              onChange={(e) => setFaq({ ...faq, answer: e.target.value })}
              placeholder="Detailed answer..."
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
            />
            <button type="submit" className="py-2 rounded-full bg-accent text-on-accent text-xs font-semibold">
              Save FAQ
            </button>
          </form>

          <div className="xl:col-span-7 flex flex-col gap-3">
            {faqs.map((f) => (
              <div
                key={f.id}
                className="p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex items-start justify-between gap-3"
              >
                <div>
                  <span className="font-mono text-[10px] uppercase px-2 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container">
                    {f.category}
                  </span>
                  <h4 className="font-semibold text-sm mt-1">{f.question}</h4>
                  <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                    {f.answer}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => setFaq(f)}
                    className="px-2.5 py-1 rounded-full border border-light-outline dark:border-dark-outline text-xs"
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => deleteFaq(f.id)} className="p-1.5 text-error">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'controllers' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await saveWifiProfile(wifi);
              setSavedNotice('Default WiFi controller preset saved.');
            }}
            className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3"
          >
            <h3 className="font-headline text-base font-semibold">WiFi Controller Default Preset</h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={wifi.deviceName}
                onChange={(e) => setWifi({ ...wifi, deviceName: e.target.value })}
                placeholder="Device Name"
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs"
              />
              <input
                type="text"
                value={wifi.ssid}
                onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })}
                placeholder="Default SSID"
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
              <input
                type="text"
                value={wifi.ipAddress}
                onChange={(e) => setWifi({ ...wifi, ipAddress: e.target.value })}
                placeholder="AP IP"
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
              <input
                type="number"
                value={wifi.pixelCount}
                onChange={(e) => setWifi({ ...wifi, pixelCount: Number(e.target.value) })}
                placeholder="Pixel Count"
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
            </div>
            <button type="submit" className="py-2 rounded-full bg-accent text-on-accent text-xs font-semibold">
              Save WiFi Preset
            </button>
          </form>

          <div className="p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low flex flex-col gap-3">
            <h3 className="font-headline text-base font-semibold">Add SD Card Config Template</h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={sdFile.filename}
                onChange={(e) => setSdFile({ ...sdFile, filename: e.target.value })}
                placeholder="Filename.led"
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
              <input
                type="text"
                value={sdFile.matrixSize}
                onChange={(e) => setSdFile({ ...sdFile, matrixSize: e.target.value })}
                placeholder="31x12"
                className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
              />
            </div>
            <textarea
              rows={3}
              value={sdFile.content}
              onChange={(e) => setSdFile({ ...sdFile, content: e.target.value, sizeBytes: e.target.value.length })}
              className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs font-mono"
            />
            <button
              type="button"
              onClick={async () => {
                await saveSdFile(sdFile);
                setSavedNotice(`Saved SD template "${sdFile.filename}".`);
              }}
              className="py-2 rounded-full bg-accent text-on-accent text-xs font-semibold"
            >
              Save SD Config Template
            </button>
            <div className="pt-2 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5">
              {sdFiles.map((f) => (
                <div key={f.id} className="flex items-center justify-between text-xs">
                  <span className="font-mono">{f.filename} ({f.matrixSize})</span>
                  <button type="button" onClick={() => deleteSdFile(f.id)} className="text-error">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
