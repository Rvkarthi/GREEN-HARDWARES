# Green Hardwares — Premium, SEO-Optimized Hardware Store Website

A modern, responsive, and SEO-optimized web application built for **Green Hardwares**, a retail and wholesale hardware, plumbing, electrical, and building-materials store in Tamil Nadu, India.

---

## 1. Project Overview & Brand Identity

* **Brand Name:** Green Hardwares
* **Tamil Tagline:** *&ldquo;வீடு, கடை, அலுவலகம் உள்ளிட்ட அனைத்து தேவைகளுக்கும் தரமான பொருட்கள்.&rdquo;*
* **Brand Palette:**
  * **Forest Green:** `#123D2A` (Primary identity, buttons, badges)
  * **Deep Green:** `#0B2419` (Hero canvas, navigation bar, footer)
  * **Warm Cream:** `#F5F1E7` (Background canvas, tactile warmth)
  * **Lime Accent:** `#D5F36A` (High-visibility action points, highlights, badges)
  * **White:** `#FFFFFF` (Card surfaces, clean contrast)
  * **Muted Text:** `#66736A` (Readable secondary typographic body)

---

## 2. Technology Stack

* **Framework:** [Next.js](https://nextjs.org/) (App Router, Turbopack, React 19)
* **Language:** [TypeScript](https://www.typescriptlang.org/) (Strict typing across data, cart, and UI models)
* **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
* **Animations:** [Framer Motion](https://www.framer.com/motion/) (Scroll-driven transforms, modal transitions, and interactive micro-animations)
* **Iconography:** [Lucide React](https://lucide.dev/)
* **Data Layer:** Typed JSON configuration (`company.json`, `categories.json`, `products.json`) with unified browser `localStorage` synchronization for admin modifications.

---

## 3. Getting Started & Running Locally

### Prerequisites
* Node.js v18.18+ or v20+ / v22+
* npm, pnpm, or yarn

### Installation & Development Server
```bash
# Clone or navigate to the workspace
cd Green_hardwares

# Install dependencies (if not already installed)
npm install

# Start the development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build & Test
```bash
# Build the optimized production bundle
npm run build

# Start the production server
npm start
```

---

## 4. Key Features & Architecture

### A. Scroll-Expansion Hero (`components/ui/scroll-expansion-hero.tsx`)
* **Safe Scroll Mechanics:** Unlike standard demo scripts that capture and lock global window wheel events, this component uses scoped `useScroll` with `useTransform`.
* **Zero Document Scroll Trapping:** Native scrollbars, mouse wheels, touch gestures, trackpads, and keyboard arrows navigate the entire page seamlessly.
* **Responsive Scaling:** Transitions from a contained cinematic media card to an edge-to-edge view with deep forest overlay and text reveals.
* **Accessibility:** Automatically checks `prefers-reduced-motion` and provides a clean, immediate static hero layout for users who prefer minimal motion.

### B. Product Categories (12 Core Sectors)
1. PVC Doors & Door Fittings
2. Plumbing Pipes & Water Line Materials
3. Electrical Switches & Accessories
4. Paints & Painting Materials
5. Vectus Water Tanks and Products
6. Hardware Fittings
7. Motors & Pumps
8. Taps & Sanitary Items
9. Construction & Maintenance Materials
10. Engines & Machinery
11. Tarpaulins, Ropes & Safety Materials
12. Adhesives, Sealants & Household Utility Products

### C. Live Search & Catalogue (`/products`)
* Global keyboard shortcut or search trigger opens a live, real-time modal across products, brands, and categories.
* Category filter tabs, price sorting (Low to High, High to Low), name sorting (A-Z), and search query synchronization.
* Detailed product slide-over/modal with specifications, stock indicators, and direct WhatsApp inquiry buttons.

### D. Shopping Cart & Structured WhatsApp Ordering
* Client-side cart persisted in `localStorage`.
* Adds products, adjusts quantities, and computes subtotals for priced items while marking enquiry-only items.
* **WhatsApp Order Generator:** Formats an itemized message with product names, brands, units, quantities, prices, customer name, and optional delivery notes.
* Opens `https://wa.me/{phone}?text={encoded}` with country code validation (configured to `916381644177` by default).

### E. Store Administration Portal (`/admin`)
* Access the demo dashboard via `/admin`.
* **Demo Sign In:** Username `admin` | Password `admin` (clearly disclosed as client-side demo authentication).
* **Product Management:** Add new materials, edit descriptions, adjust prices, set units, toggle homepage featured status, or delete items.
* **Store Contact Form:** Update WhatsApp phone numbers, store address, and opening hours.
* **Backup & JSON Import/Export:** Download complete store configurations as JSON or import JSON files with immediate validation.
* **Factory Reset:** Revert all browser changes back to the default JSON dataset in one click.

---

## 5. Editing Site Data & Configuration

All public site content is driven by JSON files in `src/data/`:

| File | Purpose | Key Attributes |
| :--- | :--- | :--- |
| `src/data/company.json` | Store details, contact, SEO | `name`, `whatsapp`, `phone`, `address`, `businessHours`, `tamilTagline`, `seo` |
| `src/data/categories.json` | Hardware category taxonomy | `id`, `name`, `shortDescription`, `popularBrands`, `image`, `iconName` |
| `src/data/products.json` | Hardware inventory items | `id`, `name`, `categoryId`, `brand`, `price`, `unit`, `availability`, `features`, `specifications` |

### How to update store WhatsApp number:
1. Open `src/data/company.json`.
2. Update the `"whatsapp"` field (e.g. `"6381644177"`).
3. The cart builder, floating buttons, and contact sections will automatically route messages to the new number.

---

## 6. Technical SEO & Google Search Console Verification

### Built-in SEO Implementations:
* **Dynamic Sitemap:** `src/app/sitemap.ts` generates `/sitemap.xml` linking the homepage, catalogue, and category URLs with update frequencies.
* **Robots Configuration:** `src/app/robots.ts` produces `/robots.txt` allowing search crawlers while blocking `/admin`.
* **JSON-LD Structured Data:** Embedded `HardwareStore` schema in `src/components/seo/json-ld.tsx` with business hours, GPS coordinates, telephone, and product catalog offers.
* **OpenGraph & Twitter Cards:** Configured in `src/app/layout.tsx`.

### Google Search Console Deployment Checklist:
1. **Set Production Domain:** Update `productionDomain` in `src/data/company.json` (e.g., `https://greenhardwares.com`).
2. **Deploy to Vercel:** Push the repository to GitHub and import it on [Vercel](https://vercel.com).
3. **Verify Domain in Google Search Console:**
   * Open [Google Search Console](https://search.google.com/search-console).
   * Add your custom domain property via DNS TXT record or HTML tag.
4. **Submit Sitemap:**
   * In the Search Console sidebar, navigate to **Sitemaps**.
   * Enter `sitemap.xml` and submit.
5. **Request Indexing:**
   * Use the URL Inspection tool to test your live homepage URL.
   * Click **Request Indexing**.
   * *Note: Search indexing and ranking are determined by Google algorithms and typically take several days to weeks to index fully.*

---

## 7. Frontend Demo Scope vs Future Backend Roadmap

| Feature | Current Demo Implementation | Future Backend Implementation |
| :--- | :--- | :--- |
| **Product Storage** | Seeded from `src/data/products.json`, overrides stored in browser `localStorage`. | PostgreSQL / Supabase / MongoDB database with Prisma ORM. |
| **Admin Authentication** | Client-side demo gate (`admin` / `admin`). | NextAuth.js / Clerk / Supabase Auth with JWT and bcrypt session cookies. |
| **Ordering** | Formats structured itemized message and opens WhatsApp for counter staff confirmation. | Relational orders database, payment gateway (Razorpay / UPI), and automated WhatsApp Business Cloud API webhooks. |
| **Image Uploads** | Hosted CDN URLs (Unsplash / custom public URLs). | Cloudinary, AWS S3, or Supabase Storage with signed upload URLs. |

---

## 8. License

Designed and developed for **Green Hardwares**, Tamil Nadu, India.
