# CYBER TRONIC — LED Engineering Studio, E-Commerce & CMS Platform

**Powered by Lakbima DigitalOcean · Lakbima Pixel Studio**

Complete web application built with React 19, TypeScript, Tailwind CSS v4, SVG/Canvas graphics, Firebase Authentication, and Cloud Firestore.

## Public Storefront & Studio Pages

- **Home (`/`)**: Modular landing experience controlled directly from the Visual Page Builder and Banner Creator.
- **LED Themes (`/themes`)**: Searchable gallery (`Square`, `Radial`, `3/4 Arc`, `Circular`, `Custom Patterns`, `Special Designs`) supporting `31x12 · 2ft` and `19x6 · 1ft` layouts, live SVG previews, `.led` downloads, and user favorites.
- **Effects Library (`/effects`)**: Real-time HTML5 `<canvas>` animated effects with speed, dual-color customization, compatibility specs, and JSON exports.
- **Electronics Shop (`/shop`)**: Hardware catalog priced in Sri Lankan Rupees (`LKR`) across 7 categories with stock levels, product variations, shopping cart, Firestore order checkout (Cash on Delivery / Bank Transfer), and direct WhatsApp ordering.
- **Circle Divider (`/circle-divider`)**: Independent mathematically accurate SVG geometry tool (`2–64` sectors, gap angle, numbering direction, start angle, toggles, draggable arc endpoints, click sectors to disable/restore, custom sector labels, transparent background, PNG/SVG/PDF export, save/load configurations).
- **WiFi Controller (`/wifi-controller`)**: Honest preset & hardware setup interface with explicit simulation notice and JSON config export (never fakes live microcontroller connections).
- **SD Card Controller (`/sd-controller`)**: `.led`, `.cfg`, `.bin`, and `.json` configuration manager with live preview, upload, rename, download, and copy-to-FAT32-SD instructions.
- **Projects & Gallery (`/projects`)**, **About Us (`/about`)**, **Contact Us (`/contact`)**, **FAQ (`/faq`)**, and custom CMS pages (`/p/:slug`).

## Private Admin CMS (`/admin`)

Protected by Firebase Authentication and Firestore Security Rules (`firestore.rules`). Public admin registration is disabled.

- **Super Admin Access**: Sign in via Google Auth with the bootstrapped Super Admin account or a UID provisioned in `/admins/{uid}` via **Users, Backup & Logs**.
- **Modules**: Dashboard KPIs, Page Manager, 3-Panel Drag-and-Drop **Visual Page Builder** (Desktop/Tablet/Mobile preview, Undo/Redo, Draft/Publish), **Banner Creator**, **Media Library**, Themes & Effects CRUD, Products & LKR Inventory, Categories, Orders (LKR status management), Customer Messages, Projects, FAQ, Controllers, Menu & Footer, Contact & Branding, Theme & SEO, User Roles, JSON Backup/Restore, and Activity Logs.
- First-time database setup: Open `/admin` -> Dashboard -> click **Sync Starter Catalog** to populate Firestore collections.

## Free-Tier Architecture & Limitations

Designed to operate within **Firebase Spark** and **Vercel Hobby** free tiers (subject to current provider quotas; neither service is unlimited):

- **Media Storage**: Newer Firebase projects may require the Blaze plan for Cloud Storage buckets. To remain 100% Spark-compatible without a credit card, uploaded images are client-side resized and JPEG-compressed below `280 KB` in the Media Library, and videos/large files can be registered using external HTTPS URLs.
- **Checkout & Payments**: No fake credit card processing is simulated. Orders record cleanly to Firestore as Cash on Delivery / Bank Transfer requests or dispatch directly via WhatsApp (`wa.me`).
- **Firestore Quotas**: Public pages query only `published == true` documents within bounded limits.

## Local Development & Verification

```bash
npm install
npm run dev       # Starts Vite development server
npm run build     # TypeScript + production bundle in dist/
npm run lint      # Type check (tsc --noEmit)

# Firestore security rules lint & policy verification
npx eslint firestore.rules
node --test firestore.rules.test.ts
```

## GitHub & Vercel Deployment

1. Push repository `cyber-tronic-website` to GitHub.
2. Import the repository into Vercel (`Framework Preset: Vite`, `Build Command: npm run build`, `Output Directory: dist`).
3. `vercel.json` automatically configures SPA route rewrites (`/(.*) -> /index.html`).
4. Ensure your Vercel deployment domain is added to **Firebase Console -> Authentication -> Settings -> Authorized domains**.
