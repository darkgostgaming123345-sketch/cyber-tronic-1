import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Cpu, MessageCircle, Minus, Plus, Search, Trash2, X } from 'lucide-react';
import { PublicLayout } from '../components/PublicLayout';
import { SmartImage } from '../components/SmartImage';
import { useApp } from '../context/AppContext';
import type { Order, Product, ProductCategory } from '../types/cms';

const SHOP_CATEGORIES: ('All Products' | ProductCategory)[] = [
  'All Products',
  'LED Matrix Panels',
  'WS2812B LED Strips',
  'LED Pixels',
  'Power Supplies',
  'LED Controllers',
  'Connectors',
  'Accessories',
];

export const ShopPage: React.FC = () => {
  const {
    products,
    cart,
    cartCount,
    cartSubtotal,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    submitOrder,
    siteSettings,
    user,
    signIn,
  } = useApp();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All Products' | ProductCategory>('All Products');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [selectedVariations, setSelectedVariations] = useState<Record<string, number>>({});
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Colombo');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('Cash on Delivery');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  useEffect(() => {
    document.title = `Electronics Shop — ${siteSettings.companyName}`;
    if (user?.displayName && !customerName) setCustomerName(user.displayName);
    if (user?.email && !email) setEmail(user.email);
  }, [siteSettings.companyName, user, customerName, email]);

  const publishedProducts = useMemo(() => products.filter((p) => p.published), [products]);

  const filteredProducts = useMemo(() => {
    return publishedProducts.filter((p) => {
      if (selectedCategory !== 'All Products' && p.category !== selectedCategory) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [publishedProducts, selectedCategory, search]);

  const deliveryFee = cart.length > 0 ? 350 : 0;
  const orderTotal = cartSubtotal + deliveryFee;

  const getQty = (id: string) => quantities[id] ?? 1;
  const setQty = (id: string, val: number) =>
    setQuantities((prev) => ({ ...prev, [id]: Math.max(1, val) }));

  const handleAddProduct = (p: Product) => {
    const varIdx = selectedVariations[p.id] ?? 0;
    const variation = p.variations && p.variations.length > 0 ? p.variations[varIdx] : undefined;
    const unitPrice = variation
      ? variation.priceLkr
      : p.discountPriceLkr && p.discountPriceLkr > 0
      ? p.discountPriceLkr
      : p.priceLkr;

    addToCart({
      productId: p.id,
      title: p.title,
      variationLabel: variation?.label,
      unitPriceLkr: unitPrice,
      quantity: getQty(p.id),
      imageUrl: p.imageUrl,
    });
  };

  const whatsappOrderText = useMemo(() => {
    const lines = cart.map(
      (c) =>
        `• ${c.title}${c.variationLabel ? ` (${c.variationLabel})` : ''} × ${c.quantity} = LKR ${(
          c.unitPriceLkr * c.quantity
        ).toLocaleString('en-LK')}`
    );
    return [
      `Hello CYBER TRONIC, I would like to place an order:`,
      ...lines,
      `Subtotal: LKR ${cartSubtotal.toLocaleString('en-LK')}`,
      `Courier: LKR ${deliveryFee.toLocaleString('en-LK')}`,
      `Total: LKR ${orderTotal.toLocaleString('en-LK')}`,
      customerName ? `Name: ${customerName}` : '',
      phone ? `Phone: ${phone}` : '',
      address ? `Address: ${address}, ${city}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }, [cart, cartSubtotal, deliveryFee, orderTotal, customerName, phone, address, city]);

  const whatsappUrl = `https://wa.me/${siteSettings.whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
    whatsappOrderText
  )}`;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setOrderError('Please complete your name, phone number, and delivery address.');
      return;
    }
    setOrderError('');
    setSubmitting(true);
    try {
      const created = await submitOrder({
        customerName: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        city: city.trim(),
        address: address.trim(),
        paymentMethod,
        items: cart,
        subtotalLkr: cartSubtotal,
        deliveryLkr: deliveryFee,
        totalLkr: orderTotal,
        notes: notes.trim(),
      });
      setConfirmedOrder(created);
      clearCart();
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : 'Unable to submit order.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout onOpenCart={() => setCheckoutOpen(true)}>
      {/* Header + Search */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div>
          <h1 className="font-headline text-3xl lg:text-4xl font-bold tracking-tight">
            Sri Lanka LED &amp; Electronics Store
          </h1>
          <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
            Genuine WS2812B matrices, pixel strings, power supplies, and controllers priced in LKR.
          </p>
        </div>

        <label className="relative flex items-center w-full lg:w-80">
          <Search className="w-4 h-4 text-muted absolute left-3.5 pointer-events-none" aria-hidden="true" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search WS2812B, 5V SMP, Jack..."
            className="w-full pl-10 pr-4 py-2 min-h-[40px] rounded-full border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-sm placeholder:text-muted focus:outline-none focus:border-light-primary dark:focus:border-accent"
          />
        </label>
      </section>

      {/* Category Filter Buttons */}
      <section className="flex flex-wrap items-center gap-2">
        {SHOP_CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                : 'border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low hover:border-light-primary dark:hover:border-accent'
            }`}
          >
            {cat}
          </button>
        ))}
      </section>

      {/* Catalog + Sticky Cart Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full p-10 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low text-center">
              <p className="font-semibold">No products found matching "{search}"</p>
            </div>
          ) : (
            filteredProducts.map((p) => {
              const varIdx = selectedVariations[p.id] ?? 0;
              const activeVar = p.variations && p.variations.length > 0 ? p.variations[varIdx] : undefined;
              const effectivePrice = activeVar
                ? activeVar.priceLkr
                : p.discountPriceLkr && p.discountPriceLkr > 0
                ? p.discountPriceLkr
                : p.priceLkr;
              const effectiveStock = activeVar ? activeVar.stock : p.stock;

              return (
                <article
                  key={p.id}
                  className="flex flex-col justify-between gap-4 p-4 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low"
                >
                  <div className="relative">
                    {p.imageUrl ? (
                      <SmartImage
                        src={p.imageUrl}
                        alt={p.title}
                        className="w-full aspect-[4/3] object-cover rounded"
                      />
                    ) : (
                      <div className="aspect-[4/3] rounded bg-light-surface-container dark:bg-dark-surface-container flex items-center justify-center">
                        <Cpu className="w-10 h-10 text-light-on-surface-variant dark:text-dark-on-surface-variant" />
                      </div>
                    )}
                    {p.badgeText && (
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-accent text-on-accent font-mono text-[11px] font-semibold">
                        {p.badgeText}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {p.category}
                    </span>
                    <h2 className="font-headline text-base font-semibold leading-snug">{p.title}</h2>
                    <p className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                      {p.description}
                    </p>

                    <div className="flex items-baseline gap-2 mt-1">
                      <span className="font-mono text-sm font-semibold tabular-nums">
                        LKR {effectivePrice.toLocaleString('en-LK')}
                      </span>
                      {!activeVar && p.discountPriceLkr && p.discountPriceLkr > 0 && (
                        <span className="font-mono text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant line-through tabular-nums">
                          LKR {p.priceLkr.toLocaleString('en-LK')}
                        </span>
                      )}
                    </div>

                    {p.variations && p.variations.length > 0 && (
                      <select
                        aria-label={`Select variation for ${p.title}`}
                        value={varIdx}
                        onChange={(e) =>
                          setSelectedVariations((prev) => ({ ...prev, [p.id]: Number(e.target.value) }))
                        }
                        className="mt-1 w-full rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-xs py-1.5 px-2"
                      >
                        {p.variations.map((v, i) => (
                          <option key={v.label} value={i}>
                            {v.label} — LKR {v.priceLkr.toLocaleString('en-LK')}
                          </option>
                        ))}
                      </select>
                    )}

                    <span
                      className={`font-mono text-xs tabular-nums ${
                        effectiveStock > 0 ? 'text-success dark:text-accent' : 'text-error'
                      }`}
                    >
                      {effectiveStock > 0 ? `${effectiveStock} in stock` : 'Out of stock'}
                    </span>
                  </div>

                  <footer className="flex items-center justify-between gap-2 pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant">
                    {effectiveStock > 0 ? (
                      <>
                        <div className="inline-flex items-center rounded-full border border-light-outline dark:border-dark-outline px-2 py-1 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setQty(p.id, getQty(p.id) - 1)}
                            aria-label="Decrease quantity"
                            className="p-0.5"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono text-xs tabular-nums">{getQty(p.id)}</span>
                          <button
                            type="button"
                            onClick={() => setQty(p.id, getQty(p.id) + 1)}
                            aria-label="Increase quantity"
                            className="p-0.5"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleAddProduct(p)}
                          className="px-4 py-1.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-accent hover:text-on-accent text-xs font-semibold transition-colors whitespace-nowrap"
                        >
                          Add to Cart
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Restocking in Colombo
                      </span>
                    )}
                  </footer>
                </article>
              );
            })
          )}
        </section>

        {/* Sticky Order Summary */}
        <aside className="lg:col-span-3 flex flex-col gap-4 p-5 rounded-md border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low sticky top-24">
          <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant dark:border-dark-outline-variant">
            <h2 className="font-headline text-lg font-bold">Order Summary</h2>
            <span className="font-mono text-xs tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {cartCount} items
            </span>
          </div>

          {cart.length === 0 ? (
            <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-4">
              Your cart is empty. Add LED strips, matrices, or power supplies to begin.
            </p>
          ) : (
            <>
              <div className="flex flex-col gap-3 max-h-64 overflow-y-auto pr-1">
                {cart.map((c) => (
                  <div
                    key={`${c.productId}-${c.variationLabel || 'std'}`}
                    className="flex items-start justify-between gap-2 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-xs leading-snug truncate">{c.title}</p>
                      {c.variationLabel && (
                        <p className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {c.variationLabel}
                        </p>
                      )}
                      <div className="flex items-center gap-2 mt-1">
                        <button
                          type="button"
                          onClick={() => updateCartQty(c.productId, c.variationLabel, c.quantity - 1)}
                          className="w-5 h-5 rounded border border-light-outline dark:border-dark-outline flex items-center justify-center text-xs"
                        >
                          -
                        </button>
                        <span className="font-mono text-xs tabular-nums">{c.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(c.productId, c.variationLabel, c.quantity + 1)}
                          className="w-5 h-5 rounded border border-light-outline dark:border-dark-outline flex items-center justify-center text-xs"
                        >
                          +
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFromCart(c.productId, c.variationLabel)}
                          aria-label="Remove item"
                          className="text-error ml-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <span className="font-mono text-xs tabular-nums shrink-0">
                      LKR {(c.unitPriceLkr * c.quantity).toLocaleString('en-LK')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-1.5 text-sm">
                <div className="flex justify-between text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <span>Colombo Courier</span>
                  <span className="font-mono tabular-nums">LKR {deliveryFee.toLocaleString('en-LK')}</span>
                </div>
                <div className="flex justify-between font-headline text-base font-bold">
                  <span>Total</span>
                  <span className="font-mono tabular-nums">LKR {orderTotal.toLocaleString('en-LK')}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCheckoutOpen(true)}
                className="w-full py-2.5 min-h-[42px] rounded-full bg-accent text-on-accent text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Proceed to Checkout
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 min-h-[40px] rounded-full border border-light-outline dark:border-dark-outline inline-flex items-center justify-center gap-2 text-xs font-semibold hover:border-light-primary dark:hover:border-accent"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Order via WhatsApp</span>
              </a>
            </>
          )}

          <p className="text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
            Cash on delivery &amp; Bank transfer supported island-wide. No card gateway required.
          </p>
        </aside>
      </div>

      {/* Checkout Modal */}
      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Order Checkout"
        >
          <div className="max-w-lg w-full max-h-[90vh] overflow-y-auto rounded-lg border border-light-outline dark:border-dark-outline bg-light-surface-container-low dark:bg-dark-surface-container-low p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-xl font-bold">
                {confirmedOrder ? 'Order Confirmed' : 'Complete Your Order (LKR)'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setCheckoutOpen(false);
                  setConfirmedOrder(null);
                }}
                className="p-2 rounded-full border border-light-outline dark:border-dark-outline"
                aria-label="Close checkout"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {confirmedOrder ? (
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2 text-success dark:text-accent font-semibold">
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Order {confirmedOrder.orderNumber} recorded</span>
                </div>
                <p className="text-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Total: <strong className="font-mono">LKR {confirmedOrder.totalLkr.toLocaleString('en-LK')}</strong> ({confirmedOrder.paymentMethod}). Our Colombo dispatch team will confirm courier delivery by phone.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCheckoutOpen(false);
                    setConfirmedOrder(null);
                  }}
                  className="px-5 py-2.5 rounded-full bg-accent text-on-accent text-sm font-semibold self-end"
                >
                  Back to Shop
                </button>
              </div>
            ) : (
              <form onSubmit={handleCheckoutSubmit} className="flex flex-col gap-4">
                <div className="p-3 rounded bg-light-surface-container dark:bg-dark-surface-container text-xs flex justify-between font-mono">
                  <span>{cartCount} items + Courier</span>
                  <strong>LKR {orderTotal.toLocaleString('en-LK')}</strong>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold">Full Name *</span>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold">Phone / WhatsApp *</span>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+94 77 123 4567"
                      className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold">Email</span>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="text-xs font-semibold">City</span>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                    />
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Delivery Address *</span>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Payment Method (Free Plan — Offline/WhatsApp)</span>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value as Order['paymentMethod'])}
                    className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                  >
                    <option value="Cash on Delivery">Cash on Delivery (Island-wide)</option>
                    <option value="Bank Transfer">Sri Lanka Bank Transfer</option>
                    <option value="WhatsApp Confirmation">WhatsApp Order Confirmation</option>
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="text-xs font-semibold">Order Notes</span>
                  <input
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Optional wiring or delivery notes"
                    className="px-3 py-2 rounded border border-light-outline dark:border-dark-outline bg-light-surface dark:bg-dark-surface text-sm"
                  />
                </label>

                {orderError && <p className="text-xs text-error">{orderError}</p>}

                <div className="flex flex-col gap-2 pt-2">
                  {user ? (
                    <button
                      type="submit"
                      disabled={submitting || cart.length === 0}
                      className="w-full py-2.5 rounded-full bg-accent text-on-accent text-sm font-semibold"
                    >
                      {submitting ? 'Submitting Order...' : `Submit Order · LKR ${orderTotal.toLocaleString('en-LK')}`}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => signIn()}
                      className="w-full py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary text-sm font-semibold"
                    >
                      Sign in with Google to Submit Order
                    </button>
                  )}
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 rounded-full border border-light-outline dark:border-dark-outline text-center text-xs font-semibold"
                  >
                    Or Send Order Directly via WhatsApp (No Login Needed)
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </PublicLayout>
  );
};
