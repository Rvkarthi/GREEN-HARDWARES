/**
 * home.js — Green Hardwares Home Page Orchestrator
 *
 * Renders all sections of the home page dynamically from data.
 * Handles product detail modal, WhatsApp integrations, and
 * live re-renders on the gh-data-updated custom event.
 */

import { loadData, getCompanyConfig, getCategories, getProducts } from './data.js';
import { initCart, addToCart, openCart } from './cart.js';
import { initNavbar } from './navbar.js';
import { initHero } from './hero.js';
import {
  formatINR,
  cleanPhoneForWhatsApp,
  escapeHtml,
  icon,
  LOGO_SVG,
} from './utils.js';

// ─── Category icon mapping ────────────────────────────────────────────────────

const ICON_MAP = {
  DoorClosed:  'DoorClosed',
  Pipette:     'Pipette',
  Zap:         'Zap',
  PaintBucket: 'PaintBucket',
  Layers:      'Layers',
  Wrench:      'Wrench',
  Cpu:         'Cpu',
  Droplet:     'Droplet',
  Building2:   'Building2',
  Cog:         'Cog',
  ShieldCheck: 'ShieldCheck',
  Sparkles:    'Sparkles',
  Hammer:      'Hammer',
  HardHat:     'HardHat',
  Sprout:      'Sprout',
};

// ─── Brands catalogue ─────────────────────────────────────────────────────────

const BRANDS = [
  { name: 'Asian Paints',  sub: 'Paints & Emulsions',       search: 'Asian Paints' },
  { name: 'Vectus',        sub: 'Overhead Water Tanks',      search: 'Vectus' },
  { name: 'Finolex',       sub: 'CPVC & PVC Pipes',          search: 'Finolex' },
  { name: 'Ashirvad',      sub: 'Plumbing & SWR',            search: 'Ashirvad' },
  { name: 'Havells',       sub: 'Modular Switches',          search: 'Havells' },
  { name: 'Crompton',      sub: 'Motors & Pumps',            search: 'Crompton' },
  { name: 'Jaquar',        sub: 'Chrome Bath Fittings',      search: 'Jaquar' },
  { name: 'Godrej',        sub: 'Locks & Hardware',          search: 'Godrej' },
  { name: 'Dr. Fixit',     sub: 'Waterproofing',             search: 'Dr. Fixit' },
  { name: 'Pidilite',      sub: 'Fevicol & M-Seal',          search: 'Pidilite' },
  { name: 'Bosch',         sub: 'Power Tools',               search: 'Bosch' },
  { name: 'Sintex',        sub: 'PVC Doors',                 search: 'Sintex' },
];

// ─── Modal state ──────────────────────────────────────────────────────────────

let _modalQty = 1;

// ─── Availability helper ──────────────────────────────────────────────────────

function _availBadge(avail) {
  if (avail === 'in_stock') {
    return `<span class="avail-badge avail-badge--green">${icon('CheckCircle2', 14)} In Stock</span>`;
  }
  if (avail === 'enquire_only') {
    return `<span class="avail-badge avail-badge--amber">${icon('Info', 14)} Enquire Only</span>`;
  }
  return `<span class="avail-badge avail-badge--amber">${icon('Clock', 14)} Available on Order</span>`;
}

// ─── Placeholder image fallback ───────────────────────────────────────────────

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=600&q=70';

function _safeImg(src) {
  return src || FALLBACK_IMG;
}

// ─────────────────────────────────────────────────────────────────────────────
// SECTION RENDERERS
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Trust indicators strip just below the hero.
 */
function renderTrustIndicators() {
  const el = document.getElementById('trust-section');
  if (!el) return;

  const items = [
    { icon: 'ShieldCheck', title: '100% Genuine Materials',  desc: 'Verified authentic products from authorised distributors' },
    { icon: 'Truck',       title: 'Site Delivery',           desc: 'Bulk orders delivered directly to your construction site' },
    { icon: 'Headphones',  title: 'Expert Assistance',       desc: 'Our staff guides you to the right product for every need' },
    { icon: 'CheckCircle2',title: 'Wholesale & Retail',      desc: 'Best prices for contractors, builders, and home-owners alike' },
  ];

  el.innerHTML = `
    <div class="container">
      <div class="trust-grid">
        ${items.map(({ icon: ic, title, desc }) => `
          <div class="trust-card">
            <div class="trust-card-icon">${icon(ic, 24)}</div>
            <div>
              <h3 class="trust-card-title">${escapeHtml(title)}</h3>
              <p class="trust-card-desc">${escapeHtml(desc)}</p>
            </div>
          </div>`).join('')}
      </div>
    </div>`;
}

/**
 * Category grid — top 8 by featuredOrder, links to products.html.
 * @param {Array} categories
 */
function renderCategories(categories) {
  const el = document.getElementById('categories') || document.getElementById('categories-section');
  if (!el) return;

  const sorted = [...categories]
    .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99))
    .slice(0, 8);

  const total = categories.length;

  el.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-eyebrow">Shop by Category</span>
        <h2 class="section-title">Everything for Your Build</h2>
        <p class="section-sub">From foundation to finish — all major hardware categories under one roof.</p>
      </div>
      <div class="category-grid">
        ${sorted.map(cat => _categoryCard(cat)).join('')}
      </div>
      <div class="section-footer-cta">
        <a href="products.html" class="btn-outline">
          Browse All ${total} Categories ${icon('ArrowRight', 16)}
        </a>
      </div>
    </div>`;
}

function _categoryCard(cat) {
  const iconName = ICON_MAP[cat.icon] || 'Layers';
  const brands   = Array.isArray(cat.popularBrands) ? cat.popularBrands.slice(0, 3) : (Array.isArray(cat.brands) ? cat.brands.slice(0, 3) : []);
  const imgSrc   = _safeImg(cat.image);
  const href     = `products.html?category=${encodeURIComponent(cat.id)}`;

  return `
    <a href="${escapeHtml(href)}" class="cat-card" aria-label="${escapeHtml(cat.name)} category">
      <div class="cat-card-img-wrap">
        <img src="${escapeHtml(imgSrc)}"
             alt="${escapeHtml(cat.name)}"
             class="cat-card-img"
             loading="lazy"
             onerror="this.src='${FALLBACK_IMG}'; this.onerror=null;">
        <div class="cat-card-overlay"></div>
      </div>
      <div class="cat-card-content">
        <div class="cat-card-icon">${icon(iconName, 20)}</div>
        <h3 class="cat-card-title">${escapeHtml(cat.name)}</h3>
        ${cat.shortDescription ? `<p class="cat-card-desc">${escapeHtml(cat.shortDescription)}</p>` : ''}
        ${brands.length ? `
          <div class="cat-card-brands">
            ${brands.map(b => `<span class="cat-brand-tag">${escapeHtml(b)}</span>`).join('')}
          </div>` : ''}
      </div>
    </a>`;
}

/**
 * Featured products grid (featured=true, max 8).
 * @param {Array} products
 */
function renderFeaturedProducts(products) {
  const el = document.getElementById('featured-products') || document.getElementById('featured-products-section');
  if (!el) return;

  const featured = products
    .filter(p => p.featured === true)
    .slice(0, 8);

  if (featured.length === 0) {
    el.innerHTML = '';
    return;
  }

  el.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-eyebrow">Hand-picked for You</span>
        <h2 class="section-title">Featured Products</h2>
        <p class="section-sub">Best-sellers and new arrivals curated by our in-store experts.</p>
      </div>
      <div class="product-grid" id="featured-products-grid">
        ${featured.map(p => _productCard(p)).join('')}
      </div>
      <div class="section-footer-cta">
        <a href="products.html" class="btn-outline">
          View All Products ${icon('ArrowRight', 16)}
        </a>
      </div>
    </div>`;

  // Bind add-to-cart & modal click on newly rendered cards
  _bindProductGridEvents(el);
}

function _productCard(p) {
  const imgSrc    = escapeHtml(_safeImg(p.image));
  const priceText = typeof p.price === 'number'
    ? `<span class="product-card__price">${formatINR(p.price)}</span>`
    : `<span class="product-card__price--enquiry">Enquire for Price</span>`;

  const isStock = p.availability === 'in_stock';
  const badgeStock = isStock
    ? `<span class="badge--green">In Stock</span>`
    : `<span class="badge--amber">Available on Order</span>`;

  return `
    <div class="product-card" data-product-id="${escapeHtml(p.id)}">
      <button class="product-card__img-wrap" data-action="open-modal" data-product-id="${escapeHtml(p.id)}" aria-label="View ${escapeHtml(p.name)} details">
        <img src="${imgSrc}"
             alt="${escapeHtml(p.name)}"
             class="product-card__img"
             loading="lazy"
             onerror="this.src='${FALLBACK_IMG}'; this.onerror=null;">
        <span class="product-card__badge-brand">${escapeHtml(p.brand || '')}</span>
        <span class="product-card__badge-stock">${badgeStock}</span>
        <div class="product-card__hover-view">
          <span>${icon('Eye', 14)} View Details</span>
        </div>
      </button>
      <div class="product-card__content">
        <span class="product-card__unit">${escapeHtml(p.unit || '')}</span>
        <button class="product-card__name-btn" data-action="open-modal" data-product-id="${escapeHtml(p.id)}">
          <h3 class="product-card__name">${escapeHtml(p.name)}</h3>
        </button>
        <p class="product-card__desc">${escapeHtml(p.description || '')}</p>
        <div class="product-card__footer">
          <div class="product-card__price-col">
            <span class="product-card__price-label">Price</span>
            ${priceText}
          </div>
          <button type="button" class="product-card__add-btn" data-action="add-cart" data-product-id="${escapeHtml(p.id)}" title="Add item to inquiry cart">
            ${icon('ShoppingBag', 14)} <span>Add</span>
          </button>
        </div>
      </div>
    </div>`;
}

function _bindProductGridEvents(containerEl) {
  containerEl.addEventListener('click', e => {
    // Open modal
    const modalTrigger = e.target.closest('[data-action="open-modal"]');
    if (modalTrigger) {
      const productId = modalTrigger.dataset.productId;
      const product   = getProducts().find(p => p.id === productId);
      if (product) openProductModal(product);
      return;
    }

    // Add to cart
    const cartTrigger = e.target.closest('[data-action="add-cart"]');
    if (cartTrigger) {
      const productId = cartTrigger.dataset.productId;
      const product   = getProducts().find(p => p.id === productId);
      if (product) {
        addToCart(product, 1);
        cartTrigger.classList.add('product-card__add-btn--added');
        cartTrigger.innerHTML = `${icon('Check', 14)} <span>Added</span>`;
        setTimeout(() => {
          cartTrigger.classList.remove('product-card__add-btn--added');
          cartTrigger.innerHTML = `${icon('ShoppingBag', 14)} <span>Add</span>`;
        }, 1200);
      }
    }
  });
}

/**
 * Brands showcase grid.
 */
function renderBrandsSection() {
  const el = document.getElementById('brands') || document.getElementById('brands-section');
  if (!el) return;

  el.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-eyebrow">Authorised Dealer</span>
        <h2 class="section-title">Top Brands, Genuine Stock</h2>
        <p class="section-sub">We are authorised distributors for India's most trusted hardware, plumbing, and paint brands.</p>
      </div>
      <div class="brands-grid">
        ${BRANDS.map(brand => `
          <a href="products.html?search=${encodeURIComponent(brand.search)}"
             class="brand-pill"
             aria-label="Browse ${escapeHtml(brand.name)} products">
            <span class="brand-pill-name">${escapeHtml(brand.name)}</span>
            <span class="brand-pill-sub">${escapeHtml(brand.sub)}</span>
          </a>`).join('')}
      </div>
    </div>`;
}

/**
 * Why Choose Us — Tamil tagline banner + 4 benefit cards.
 */
function renderWhyChooseUs() {
  const el = document.getElementById('why-choose-us') || document.getElementById('why-choose-us-section');
  if (!el) return;

  const benefits = [
    {
      icon: 'ShieldCheck',
      title: 'Genuine Quality',
      desc:  'Every product is sourced directly from manufacturers or authorised distributors — no grey-market stock.',
    },
    {
      icon: 'HeartHandshake',
      title: 'Personal Service',
      desc:  'Our experienced staff will guide you to the correct grade, brand, and quantity for your specific project.',
    },
    {
      icon: 'Truck',
      title: 'Site Delivery',
      desc:  'We arrange bulk deliveries to construction sites across Dindigul and surrounding towns.',
    },
    {
      icon: 'Layers',
      title: 'One-Stop Shop',
      desc:  'Paints, pipes, switches, pumps, doors, hardware — everything from a single trusted source.',
    },
  ];

  el.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-eyebrow">Our Commitment</span>
        <h2 class="section-title">Why Builders Choose Us</h2>
        <p class="section-sub">
          <span style="font-weight: 700; color: var(--color-forest);">கட்டுமானத்தின் நம்பகமான தேர்வு</span> — The Trusted Choice in Construction
        </p>
      </div>

      <div class="why-grid">
        ${benefits.map(b => `
          <div class="why-card">
            <div class="why-card-icon">${icon(b.icon, 24)}</div>
            <h3 class="why-card-title">${escapeHtml(b.title)}</h3>
            <p class="why-card-desc">${escapeHtml(b.desc)}</p>
          </div>`).join('')}
      </div>
    </div>`;
}

/**
 * Building Materials Banner — contractor-focused WhatsApp CTA.
 * @param {Object} company
 */
function renderBuildingMaterialsBanner(company) {
  const el = document.getElementById('materials-banner') || document.getElementById('building-banner-section');
  if (!el) return;

  const waPhone = cleanPhoneForWhatsApp(company.whatsapp || '');
  const waMsg   = encodeURIComponent('Hello Green Hardwares, I am a contractor and need a bulk quote for building materials. Please share your best rates.');
  const waUrl   = `https://wa.me/${waPhone}?text=${waMsg}`;

  el.innerHTML = `
    <div class="container">
      <div class="materials-banner-card">
        <div class="materials-banner-glow"></div>
        <div class="materials-banner-content">
          <div class="materials-banner-badges">
            <span class="badge--lime">${icon('HardHat', 16)} For Contractors &amp; Builders</span>
          </div>
          <h2 class="materials-banner-title">
            Building a Site? We Supply at Wholesale Rates.
          </h2>
          <p class="materials-banner-desc">
            From foundation cement and CPVC plumbing lines to switches and finishing paints — get bulk materials delivered directly to your site with competitive contractor pricing and priority assistance.
          </p>
          <div style="display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; margin-top: 0.5rem;">
            <a href="${escapeHtml(waUrl)}"
               target="_blank"
               rel="noopener noreferrer"
               class="btn-whatsapp">
              ${icon('MessageSquare', 18)} Get a Bulk Quote on WhatsApp
            </a>
            <a href="products.html" class="btn-secondary">
              Browse All Products ${icon('ArrowRight', 16)}
            </a>
          </div>
        </div>
      </div>
    </div>`;
}

/**
 * Store Introduction — image + milestones + store description.
 * @param {Object} company
 */
function renderStoreIntroduction(company) {
  const el = document.getElementById('about') || document.getElementById('store-intro') || document.getElementById('store-intro-section');
  if (!el) return;

  el.innerHTML = `
    <div class="container" id="about">
      <div class="intro-grid">
        <!-- Text side -->
        <div class="intro-text-col">
          <span class="section-eyebrow">About Green Hardwares</span>
          <h2 class="intro-title">${escapeHtml(company.name || 'Green Hardwares')}</h2>
          <p class="intro-tamil">கட்டுமானத்தின் நம்பகமான தேர்வு — ${escapeHtml(company.tagline || 'The Trusted Choice in Construction')}</p>
          <p class="intro-desc">
            ${escapeHtml(company.description || "Green Hardwares is Tamil Nadu's premier destination for quality building materials, hardware, paints, plumbing, and electrical supplies. We combine expert advice with genuine products at fair prices — making us the first choice for contractors, engineers, and home-owners across the district.")}
          </p>

          <div class="intro-highlights">
            <div class="intro-highlight-item">${icon('CheckCircle2', 18)} Authorized Vectus &amp; Finolex Depot</div>
            <div class="intro-highlight-item">${icon('CheckCircle2', 18)} Asian Paints Colour Tinting</div>
            <div class="intro-highlight-item">${icon('CheckCircle2', 18)} Wholesale &amp; Retail Pricing</div>
            <div class="intro-highlight-item">${icon('CheckCircle2', 18)} Direct Site Delivery Service</div>
          </div>
        </div>

        <!-- Stats side -->
        <div class="intro-stats-col">
          <div class="intro-stat-card">
            <div class="intro-stat-num">15+</div>
            <div class="intro-stat-label">Years of Service</div>
          </div>
          <div class="intro-stat-card">
            <div class="intro-stat-num">2000+</div>
            <div class="intro-stat-label">Products in Stock</div>
          </div>
          <div class="intro-stat-card">
            <div class="intro-stat-num">30+</div>
            <div class="intro-stat-label">Verified Brands</div>
          </div>
          <div class="intro-stat-card">
            <div class="intro-stat-num">100%</div>
            <div class="intro-stat-label">Genuine Materials</div>
          </div>
        </div>
      </div>
    </div>`;
}

/**
 * Contact section — info cards + map placeholder + WhatsApp form.
 * @param {Object} company
 */
function renderContactSection(company) {
  const el = document.getElementById('contact') || document.getElementById('contact-section');
  if (!el) return;

  const waPhone = cleanPhoneForWhatsApp(company.whatsapp || '');

  el.innerHTML = `
    <div class="container">
      <div class="section-header">
        <span class="section-eyebrow">Visit or Get in Touch</span>
        <h2 class="section-title">Store Contact &amp; Location</h2>
        <p class="section-sub">Have a question about pipe sizes, paint shades, water tanks, or electrical fittings? Contact us directly.</p>
      </div>

      <div class="contact-grid">
        <div class="contact-info-col">
          <div class="contact-info-card">
            <div class="contact-card-icon">${icon('MapPin', 20)}</div>
            <h3 class="contact-card-title">Store Address</h3>
            <p class="contact-card-text">
              ${escapeHtml(company.address?.street || 'Main Road')}, ${escapeHtml(company.address?.landmark || 'Near Town Bus Stand')}<br>
              ${escapeHtml(company.address?.city || 'Dindigul')}, ${escapeHtml(company.address?.state || 'Tamil Nadu')} — ${escapeHtml(company.address?.pincode || '624001')}
            </p>
          </div>

          <div class="contact-info-card">
            <div class="contact-card-icon">${icon('Clock', 20)}</div>
            <h3 class="contact-card-title">Store Hours</h3>
            <ul class="contact-hours-list">
              ${(company.businessHours || [
                { days: 'Monday – Saturday', hours: '8:30 AM – 9:00 PM' },
                { days: 'Sunday', hours: '9:00 AM – 2:00 PM' }
              ]).map(h => `
                <li class="contact-hours-row">
                  <strong>${escapeHtml(h.days)}:</strong>
                  <span>${escapeHtml(h.hours)}</span>
                </li>`).join('')}
            </ul>
          </div>

          <div class="contact-info-card">
            <div class="contact-card-icon">${icon('Phone', 20)}</div>
            <h3 class="contact-card-title">Phone &amp; Mobile</h3>
            <p class="contact-card-text">
              Direct Store Counter:<br>
              <a href="tel:${escapeHtml((company.phone || '+91 63816 44177').replace(/\\s+/g, ''))}" style="font-weight: 700; color: var(--color-forest);">
                ${escapeHtml(company.phone || '+91 63816 44177')}
              </a>
            </p>
          </div>

          <div class="contact-info-card">
            <div class="contact-card-icon">${icon('MessageSquare', 20)}</div>
            <h3 class="contact-card-title">Digital Inquiries</h3>
            <p class="contact-card-text">
              Email: <span style="font-weight: 600;">${escapeHtml(company.email || 'info@greenhardwares.in')}</span><br>
              WhatsApp: <a href="https://wa.me/${cleanPhoneForWhatsApp(company.whatsapp)}" target="_blank" rel="noopener noreferrer" style="font-weight: 700; color: var(--color-whatsapp);">+91 ${escapeHtml(company.whatsapp)}</a>
            </p>
          </div>
        </div>

        <div class="contact-quick-cta">
          <h3 class="contact-cta-title">Quick Message Inquiry</h3>
          <p class="contact-cta-desc">Send your material requirements directly to our WhatsApp support staff.</p>
          <form id="home-contact-form" style="display: flex; flex-direction: column; gap: 0.875rem;">
            <div>
              <label style="display: block; font-size: 0.75rem; font-weight: 700; color: var(--color-cream); margin-bottom: 0.25rem;">Your Name / Contractor Name *</label>
              <input type="text" id="contact-name" class="form-input" placeholder="e.g. Ramesh Kumar" required style="background: rgba(245, 241, 231, 0.1); border-color: rgba(245, 241, 231, 0.2); color: #fff;">
            </div>
            <div>
              <label style="display: block; font-size: 0.75rem; font-weight: 700; color: var(--color-cream); margin-bottom: 0.25rem;">Phone Number *</label>
              <input type="tel" id="contact-phone" class="form-input" placeholder="e.g. 9876543210" required style="background: rgba(245, 241, 231, 0.1); border-color: rgba(245, 241, 231, 0.2); color: #fff;">
            </div>
            <div>
              <label style="display: block; font-size: 0.75rem; font-weight: 700; color: var(--color-cream); margin-bottom: 0.25rem;">Required Materials / Questions *</label>
              <textarea id="contact-msg" class="form-input" rows="3" placeholder="e.g. Need 1000L Vectus water tank and 20 lengths of Finolex CPVC." required style="background: rgba(245, 241, 231, 0.1); border-color: rgba(245, 241, 231, 0.2); color: #fff; resize: none;"></textarea>
            </div>
            <button type="submit" class="btn-primary" style="background-color: var(--color-lime); color: var(--color-forest-dark); border-color: var(--color-lime); font-weight: 800;">
              ${icon('Send', 16)} Send Inquiry to Store WhatsApp
            </button>
          </form>
        </div>
      </div>
    </div>`;

  // Bind form submit → WhatsApp
  const form = document.getElementById('home-contact-form');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const name  = document.getElementById('contact-name')?.value.trim() || '';
    const phone = document.getElementById('contact-phone')?.value.trim() || '';
    const msg   = document.getElementById('contact-msg')?.value.trim() || '';

    let text = `*Green Hardwares — Customer Enquiry*\n`;
    if (name)  text += `Name: ${name}\n`;
    if (phone) text += `Phone: ${phone}\n`;
    if (msg)   text += `\nMessage:\n${msg}`;

    const url = `https://wa.me/${waPhone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });
}

/**
 * Full-width dark WhatsApp CTA banner.
 * @param {Object} company
 */
function renderWhatsAppCtaBanner(company) {
  const el = document.getElementById('whatsapp-cta-banner') || document.getElementById('whatsapp-cta-section');
  if (!el) return;

  const waPhone = cleanPhoneForWhatsApp(company.whatsapp || '');
  const waMsg   = encodeURIComponent('Hello Green Hardwares! I would like to enquire about your products and prices.');
  const waUrl   = `https://wa.me/${waPhone}?text=${waMsg}`;

  el.innerHTML = `
    <div class="container">
      <div class="wa-banner-card">
        <div class="wa-banner-content">
          <div style="color: var(--color-lime);">${icon('MessageSquare', 36)}</div>
          <h2 class="wa-banner-title">Have a Question? We Reply on WhatsApp — Fast.</h2>
          <p class="wa-banner-desc">
            Ask about stock availability, request a custom quote, or inquire about contractor rates. Our counter staff responds quickly during store hours.
          </p>
          <a href="${escapeHtml(waUrl)}"
             target="_blank"
             rel="noopener noreferrer"
             class="btn-whatsapp"
             style="margin-top: 0.5rem;">
            ${icon('MessageSquare', 18)} Chat with Us Now
          </a>
        </div>
      </div>
    </div>`;
}

/**
 * 4-column footer.
 * @param {Object} company
 * @param {Array}  categories
 */
export function renderFooter(company, categories) {
  const el = document.getElementById('footer-content');
  if (!el) return;

  const year = new Date().getFullYear();
  const cats = [...categories]
    .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99))
    .slice(0, 8);

  const waPhone = cleanPhoneForWhatsApp(company.whatsapp || '');
  const waUrl   = `https://wa.me/${waPhone}`;

  el.innerHTML = `
    <footer class="site-footer">
      <div class="container footer-grid">

        <!-- Col 1: Brand -->
        <div>
          <a href="index.html" class="brand-link" aria-label="Green Hardwares Home" style="margin-bottom: 1rem; display: inline-flex;">
            <div class="brand-logo-wrap">${LOGO_SVG}</div>
            <div>
              <span class="brand-name">Green <span class="brand-accent">Hardwares</span></span>
              <span class="brand-sub">Building Materials &amp; Tools</span>
            </div>
          </a>
          <p style="font-size: 0.8125rem; color: rgba(245, 241, 231, 0.7); line-height: 1.5; margin-bottom: 1.25rem;">
            <span style="color: var(--color-lime); font-weight: 700;">கட்டுமானத்தின் நம்பகமான தேர்வு</span><br>
            ${escapeHtml(company.tagline || 'The Trusted Choice in Construction')}
          </p>
          <a href="${escapeHtml(waUrl)}"
             target="_blank"
             rel="noopener noreferrer"
             class="btn-whatsapp"
             style="padding: 0.5rem 1rem; font-size: 0.8125rem;">
            ${icon('MessageSquare', 16)} WhatsApp Us
          </a>
        </div>

        <!-- Col 2: Categories -->
        <div>
          <h4 class="footer-col-title">Categories</h4>
          <ul class="footer-nav-list" aria-label="Product categories">
            ${cats.map(c => `
              <li>
                <a href="products.html?category=${encodeURIComponent(c.id)}" class="footer-nav-link">
                  ${escapeHtml(c.name)}
                </a>
              </li>`).join('')}
            <li>
              <a href="products.html" class="footer-nav-link" style="color: var(--color-lime); font-weight: 700;">
                All Categories &rarr;
              </a>
            </li>
          </ul>
        </div>

        <!-- Col 3: Navigation -->
        <div>
          <h4 class="footer-col-title">Quick Links</h4>
          <ul class="footer-nav-list" aria-label="Quick site navigation">
            <li><a href="index.html" class="footer-nav-link">Home</a></li>
            <li><a href="index.html#categories" class="footer-nav-link">Categories</a></li>
            <li><a href="products.html" class="footer-nav-link">Product Catalogue</a></li>
            <li><a href="index.html#brands" class="footer-nav-link">Authorised Brands</a></li>
            <li><a href="index.html#about" class="footer-nav-link">About Us</a></li>
            <li><a href="index.html#contact" class="footer-nav-link">Contact &amp; Location</a></li>
            <li><a href="admin.html" class="footer-admin-link">Store Admin Demo ${icon('ArrowUpRight', 12)}</a></li>
          </ul>
        </div>

        <!-- Col 4: Store Info -->
        <div>
          <h4 class="footer-col-title">Store Counter &amp; Hours</h4>
          <ul class="footer-hours-list" aria-label="Store contact information">
            <li style="display: flex; gap: 0.5rem; align-items: flex-start;">
              <span style="color: var(--color-lime); margin-top: 2px;">${icon('MapPin', 14)}</span>
              <span>${escapeHtml(company.address?.street || 'Main Road')}, ${escapeHtml(company.address?.landmark || '')}<br>${escapeHtml(company.address?.city || 'Dindigul')}, ${escapeHtml(company.address?.state || 'Tamil Nadu')} — ${escapeHtml(company.address?.pincode || '624001')}</span>
            </li>
            <li style="display: flex; gap: 0.5rem; align-items: flex-start;">
              <span style="color: var(--color-lime); margin-top: 2px;">${icon('Clock', 14)}</span>
              <div>
                ${(company.businessHours || [
                  { days: 'Mon – Sat', hours: '8:30 AM – 9:00 PM' },
                  { days: 'Sunday', hours: '9:00 AM – 2:00 PM' }
                ]).map(h => `<div>${escapeHtml(h.days)}: ${escapeHtml(h.hours)}</div>`).join('')}
              </div>
            </li>
            <li style="display: flex; gap: 0.5rem; align-items: center;">
              <span style="color: var(--color-lime);">${icon('Phone', 14)}</span>
              <a href="tel:${escapeHtml((company.phone || '+91 63816 44177').replace(/\\s+/g, ''))}" class="footer-nav-link">${escapeHtml(company.phone || '+91 63816 44177')}</a>
            </li>
            ${company.email ? `
            <li style="display: flex; gap: 0.5rem; align-items: center;">
              <span style="color: var(--color-lime);">${icon('Mail', 14)}</span>
              <a href="mailto:${escapeHtml(company.email)}" class="footer-nav-link">${escapeHtml(company.email)}</a>
            </li>` : ''}
          </ul>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="footer-bottom">
        <div class="container footer-bottom-inner">
          <p>&copy; ${year} ${escapeHtml(company.name || 'Green Hardwares')}. All rights reserved.</p>
          <p>Indicative catalogue pricing. Final bill confirmed via store counter or WhatsApp.</p>
        </div>
      </div>
    </footer>`;
}

// ─────────────────────────────────────────────────────────────────────────────
// PRODUCT DETAIL MODAL
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Opens a full-screen product detail modal for the given product.
 * @param {Object} product
 */
export function openProductModal(product) {
  // Reset quantity
  _modalQty = 1;

  // Remove any existing modal
  document.getElementById('product-modal-root')?.remove();

  const company   = getCompanyConfig();
  const waPhone   = cleanPhoneForWhatsApp(company?.whatsapp || '6381644177');
  const waMsg     = encodeURIComponent(
    `Hello Green Hardwares! I am interested in *${product.name}* (Brand: ${product.brand}). Please share the latest price and availability.`
  );
  const waUrl     = `https://wa.me/${waPhone}?text=${waMsg}`;
  const imgSrc    = _safeImg(product.image);

  const priceHTML = typeof product.price === 'number'
    ? `<span class="modal-price">${formatINR(product.price)}</span><span class="modal-unit"> / ${escapeHtml(product.unit)}</span>`
    : `<span class="modal-price modal-price--enquiry">Price on Enquiry</span>`;

  const featuresHTML = Array.isArray(product.features) && product.features.length
    ? `<div class="modal-features">
         <h4 class="modal-section-label">Key Features</h4>
         <ul class="modal-features-list">
           ${product.features.map(f => `
             <li class="modal-feature-item">
               <span class="modal-feature-icon">${icon('Check', 14)}</span>
               <span>${escapeHtml(f)}</span>
             </li>`).join('')}
         </ul>
       </div>`
    : '';

  const specsHTML = product.specifications && Object.keys(product.specifications).length
    ? `<div class="modal-specs">
         <h4 class="modal-section-label">Specifications</h4>
         <dl class="modal-specs-grid">
           ${Object.entries(product.specifications).map(([k, v]) => `
             <div class="modal-spec-row">
               <dt class="modal-spec-key">${escapeHtml(k)}</dt>
               <dd class="modal-spec-val">${escapeHtml(String(v))}</dd>
             </div>`).join('')}
         </dl>
       </div>`
    : '';

  // Build modal DOM
  const root = document.createElement('div');
  root.id    = 'product-modal-root';
  root.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop" role="presentation"></div>
    <div class="modal-panel" role="dialog" aria-modal="true" aria-label="${escapeHtml(product.name)}" id="product-modal-panel">
      <!-- Close button -->
      <button class="modal-close-btn" id="modal-close-btn" aria-label="Close product details">
        ${icon('X', 20)}
      </button>

      <div class="modal-body">
        <!-- Left: Image -->
        <div class="modal-img-col">
          <div class="modal-img-wrap">
            <img src="${escapeHtml(imgSrc)}"
                 alt="${escapeHtml(product.name)}"
                 class="modal-img"
                 id="modal-product-img"
                 onerror="this.src='${FALLBACK_IMG}'">
          </div>
        </div>

        <!-- Right: Details -->
        <div class="modal-detail-col">
          <!-- Brand + availability -->
          <div class="modal-meta-row">
            <span class="modal-brand-badge">${escapeHtml(product.brand || '')}</span>
            ${_availBadge(product.availability)}
          </div>

          <!-- Name -->
          <h2 class="modal-product-name">${escapeHtml(product.name)}</h2>

          <!-- Price -->
          <div class="modal-price-row">${priceHTML}</div>

          <!-- Description -->
          ${product.description ? `<p class="modal-desc">${escapeHtml(product.description)}</p>` : ''}

          <!-- Features -->
          ${featuresHTML}

          <!-- Specifications -->
          ${specsHTML}

          <!-- Quantity + Add to cart -->
          <div class="modal-actions">
            <div class="modal-qty-row">
              <button class="modal-qty-btn" id="modal-qty-dec" aria-label="Decrease quantity">
                ${icon('Minus', 14)}
              </button>
              <span class="modal-qty-num" id="modal-qty-display">1</span>
              <button class="modal-qty-btn" id="modal-qty-inc" aria-label="Increase quantity">
                ${icon('Plus', 14)}
              </button>
            </div>
            <button class="btn-primary modal-add-cart-btn" id="modal-add-cart-btn">
              ${icon('ShoppingBag', 16)} Add to Cart
            </button>
          </div>

          <!-- WhatsApp enquiry -->
          <a href="${escapeHtml(waUrl)}"
             target="_blank"
             rel="noopener noreferrer"
             class="btn-whatsapp modal-wa-btn">
            ${icon('MessageSquare', 16)} Ask Store on WhatsApp
          </a>

          <!-- Demo disclaimer -->
          <p class="modal-disclaimer">
            ${icon('Info', 14)}
            Prices shown are indicative and may vary. Please confirm availability and final pricing with store staff before purchase.
          </p>
        </div>
      </div>
    </div>`;

  document.body.appendChild(root);
  document.body.style.overflow = 'hidden';

  // ── Bind modal events ──

  const closeModal = () => {
    root.remove();
    document.body.style.overflow = '';
  };

  document.getElementById('modal-close-btn')?.addEventListener('click', closeModal);
  document.getElementById('modal-backdrop')?.addEventListener('click', closeModal);

  // Escape key
  const _onKeyDown = e => {
    if (e.key === 'Escape') { closeModal(); document.removeEventListener('keydown', _onKeyDown); }
  };
  document.addEventListener('keydown', _onKeyDown);

  // Qty counter
  document.getElementById('modal-qty-dec')?.addEventListener('click', () => {
    if (_modalQty > 1) {
      _modalQty--;
      document.getElementById('modal-qty-display').textContent = _modalQty;
    }
  });
  document.getElementById('modal-qty-inc')?.addEventListener('click', () => {
    _modalQty++;
    document.getElementById('modal-qty-display').textContent = _modalQty;
  });

  // Add to cart
  document.getElementById('modal-add-cart-btn')?.addEventListener('click', () => {
    addToCart(product, _modalQty);
    closeModal();
  });

  // Focus trap — focus the panel
  requestAnimationFrame(() => {
    document.getElementById('product-modal-panel')?.focus();
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// MAIN ENTRY POINT
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Renders all company-dependent sections.
 * Called on load and again when gh-data-updated fires.
 */
function _renderCompanyDependentSections() {
  const company    = getCompanyConfig();
  const categories = getCategories();

  renderBuildingMaterialsBanner(company);
  renderStoreIntroduction(company);
  renderContactSection(company);
  renderWhatsAppCtaBanner(company);
  renderFooter(company, categories);
}

/**
 * Home page orchestrator.
 * Import and call this from index.html's <script type="module">.
 */
export async function initHomePage() {
  // 1. Load all data from JSON / localStorage
  await loadData();

  const company    = getCompanyConfig();
  const categories = getCategories();
  const products   = getProducts();

  // 2. Initialise shared UI modules
  initNavbar();
  initCart();

  // 3. Hero section
  initHero({
    whatsAppNumber:  company.whatsapp,
    eyebrow:         'YOUR TRUSTED HARDWARE PARTNER',
    headline:        company.heroHeadline || 'Everything You Need to Build Better.',
    description:     company.heroDescription || 'From quality paints and plumbing essentials to electrical supplies, water tanks, and powerful pumps — find the right materials for every project.',
    primaryCtaText:  'Explore Products',
    primaryCtaLink:  '#categories',
    trustIndicators: ['Quality Products', 'Trusted Brands', 'Personal Assistance'],
  });

  // 4. Static / data-independent sections
  renderTrustIndicators();
  renderWhyChooseUs();
  renderBrandsSection();

  // 5. Data-driven sections
  renderCategories(categories);
  renderFeaturedProducts(products);

  // 6. Company-dependent sections
  _renderCompanyDependentSections();

  // 7. Re-render on live data updates (admin panel edits)
  window.addEventListener('gh-data-updated', () => {
    const updatedCompany    = getCompanyConfig();
    const updatedCategories = getCategories();
    const updatedProducts   = getProducts();

    renderCategories(updatedCategories);
    renderFeaturedProducts(updatedProducts);
    _renderCompanyDependentSections();

    // Re-run hero with refreshed company data
    initHero({
      whatsAppNumber:  updatedCompany.whatsapp,
      eyebrow:         'YOUR TRUSTED HARDWARE PARTNER',
      headline:        updatedCompany.heroHeadline || 'Everything You Need to Build Better.',
      description:     updatedCompany.heroDescription || 'From quality paints and plumbing essentials to electrical supplies, water tanks, and powerful pumps — find the right materials for every project.',
      primaryCtaText:  'Explore Products',
      primaryCtaLink:  '#categories',
      trustIndicators: ['Quality Products', 'Trusted Brands', 'Personal Assistance'],
    });
  });
}
