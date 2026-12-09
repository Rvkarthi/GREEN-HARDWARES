/**
 * navbar.js — Green Hardwares Navbar
 * Injects the site header into #navbar-root, handles scroll, mobile menu,
 * tubelight glow indicator, and search modal.
 */

import { icon, LOGO_SVG, escapeHtml, cleanPhoneForWhatsApp, debounce } from "./utils.js";
import { getCompanyConfig, getProducts, getCategories } from "./data.js";
import { openCart, totalItemCount } from "./cart.js";
import { formatINR } from "./utils.js";

const NAV_LINKS = [
  { name: "Home",       href: "index.html",    hash: "" },
  { name: "Categories", href: "index.html#categories", hash: "#categories" },
  { name: "Products",   href: "products.html", hash: "" },
  { name: "Brands",     href: "index.html#brands", hash: "#brands" },
  { name: "About Us",   href: "index.html#about",  hash: "#about" },
  { name: "Contact",    href: "index.html#contact", hash: "#contact" },
];

let _activeItem = "Home";
let _isMobileOpen = false;
let _searchOpen = false;
const _prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initNavbar() {
  _detectActive();
  _injectHTML();
  _bindEvents();
  _updateCartBadge();
  _animateTubelight();

  // Re-render on data change
  window.addEventListener("gh-data-updated", () => {
    const company = getCompanyConfig();
    _updateWhatsAppLinks(company);
  });
}

function _detectActive() {
  const path = window.location.pathname;
  const hash = window.location.hash;

  if (path.includes("products.html")) {
    _activeItem = "Products";
  } else if (hash === "#categories") {
    _activeItem = "Categories";
  } else if (hash === "#brands") {
    _activeItem = "Brands";
  } else if (hash === "#about") {
    _activeItem = "About Us";
  } else if (hash === "#contact") {
    _activeItem = "Contact";
  } else {
    _activeItem = "Home";
  }
}

function _waUrl(company, msg) {
  const phone = cleanPhoneForWhatsApp(company.whatsapp);
  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

function _injectHTML() {
  const root = document.getElementById("navbar-root");
  if (!root) return;

  const company = getCompanyConfig();
  const waUrl   = _waUrl(company, "Hello Green Hardwares, I would like to inquire about building materials and products.");

  root.innerHTML = `
<header id="site-header" class="site-header">
  <div class="container header-inner">
    <!-- Logo -->
    <a href="index.html" class="brand-link" aria-label="Green Hardwares Home">
      <div class="brand-logo-wrap">
        ${LOGO_SVG}
      </div>
      <div>
        <span class="brand-name">Green <span class="brand-accent">Hardwares</span></span>
        <span class="brand-sub">Building Materials &amp; Tools</span>
      </div>
    </a>

    <!-- Desktop Nav -->
    <nav class="desktop-nav" aria-label="Main navigation" id="desktop-nav">
      ${NAV_LINKS.map(l => `
        <a href="${l.href}"
           class="nav-link${_activeItem === l.name ? " nav-link--active" : ""}"
           data-nav="${l.name}"
           ${_activeItem === l.name ? 'aria-current="page"' : ""}>
          ${escapeHtml(l.name)}
        </a>`).join("")}
      <!-- Tubelight indicator -->
      <div class="tubelight-indicator" id="tubelight-indicator" aria-hidden="true">
        <div class="tubelight-line"></div>
        <div class="tubelight-glow tubelight-glow--inner"></div>
        <div class="tubelight-glow tubelight-glow--outer"></div>
      </div>
    </nav>

    <!-- Action Buttons -->
    <div class="header-actions">
      <button class="icon-btn" id="search-open-btn" aria-label="Open search">${icon("Search", 18)}</button>
      <button class="icon-btn cart-btn" id="cart-open-btn" aria-label="Open cart">
        ${icon("ShoppingBag", 18)}
        <span class="cart-badge" id="header-cart-badge" style="display:none">0</span>
      </button>
      <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn-wa-header" id="header-wa-link">
        ${icon("MessageSquare", 16)} WhatsApp
      </a>
      <button class="icon-btn mobile-menu-btn" id="mobile-menu-btn" aria-label="Toggle mobile menu" aria-expanded="false">
        <span id="hamburger-icon">${icon("Menu", 20)}</span>
      </button>
    </div>
  </div>

  <!-- Mobile Menu -->
  <div class="mobile-menu" id="mobile-menu" hidden>
    <nav class="mobile-nav" aria-label="Mobile navigation">
      ${NAV_LINKS.map(l => `
        <a href="${l.href}" class="mobile-nav-link${_activeItem === l.name ? " mobile-nav-link--active" : ""}" data-nav="${l.name}">
          ${escapeHtml(l.name)}
        </a>`).join("")}
      <button class="mobile-nav-link" id="mobile-cart-btn" style="text-align:left;background:none;border:none;cursor:pointer;width:100%">
        Cart
        <span class="cart-badge cart-badge--mobile" style="display:none;margin-left:4px">0</span>
      </button>
    </nav>
    <div class="mobile-menu-footer">
      <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn-wa-mobile" id="mobile-wa-link">
        ${icon("MessageSquare", 16)} WhatsApp (+91 ${company.whatsapp})
      </a>
      <a href="admin.html" class="admin-link">Admin Store Panel Demo ${icon("ArrowUpRight", 12)}</a>
    </div>
  </div>
</header>

<!-- Search Modal -->
<div id="search-modal" class="search-modal" hidden role="dialog" aria-label="Search">
  <div class="search-backdrop" id="search-backdrop"></div>
  <div class="search-panel">
    <div class="search-input-row">
      ${icon("Search", 20)}
      <input type="text" id="search-input" class="search-input" placeholder="Search pipes, paints, switches, water tanks, brands..." autocomplete="off">
      <button class="search-clear-btn" id="search-clear-btn" hidden>${icon("X", 16)}</button>
      <button class="search-esc-btn" id="search-close-btn">ESC</button>
    </div>
    <div class="search-results" id="search-results">
      <div class="search-tips">
        <p>Search by product name, brand, or category.</p>
        <div class="search-tags">
          ${["Asian Paints","Finolex","Vectus","Havells","Crompton","PVC Doors"].map(t =>
            `<button class="search-tag" data-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`
          ).join("")}
        </div>
      </div>
    </div>
  </div>
</div>`;
}

function _bindEvents() {
  // Scroll
  window.addEventListener("scroll", () => {
    const header = document.getElementById("site-header");
    if (!header) return;
    header.classList.toggle("site-header--scrolled", window.scrollY > 20);
  });

  // Cart
  document.getElementById("cart-open-btn")?.addEventListener("click", openCart);
  document.addEventListener("click", e => {
    if (e.target.closest("#mobile-cart-btn")) { openCart(); closeMobileMenu(); }
  });

  // Mobile menu
  document.getElementById("mobile-menu-btn")?.addEventListener("click", toggleMobileMenu);

  // Mobile nav links — close menu on click
  document.getElementById("mobile-menu")?.addEventListener("click", e => {
    if (e.target.closest(".mobile-nav-link")) closeMobileMenu();
  });

  // Desktop nav link click — update active state and tubelight
  document.getElementById("desktop-nav")?.addEventListener("click", e => {
    const link = e.target.closest(".nav-link");
    if (!link) return;
    _setActive(link.dataset.nav);
  });

  // hashchange
  window.addEventListener("hashchange", () => {
    _detectActive();
    _updateActiveLinks();
    if (!_prefersReduced) _animateTubelight();
  });

  // Search
  document.getElementById("search-open-btn")?.addEventListener("click", openSearch);
  document.getElementById("search-close-btn")?.addEventListener("click", closeSearch);
  document.getElementById("search-backdrop")?.addEventListener("click", closeSearch);
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && _searchOpen) closeSearch();
  });

  const searchInput = document.getElementById("search-input");
  searchInput?.addEventListener("input", debounce(_runSearch, 150));

  document.getElementById("search-clear-btn")?.addEventListener("click", () => {
    if (searchInput) { searchInput.value = ""; _runSearch(); searchInput.focus(); }
  });

  // Search tag chips
  document.addEventListener("click", e => {
    if (e.target.closest(".search-tag")) {
      const tag = e.target.closest(".search-tag").dataset.tag;
      const inp = document.getElementById("search-input");
      if (inp) { inp.value = tag; _runSearch(); }
    }
  });

  // Cart badge updates
  window.addEventListener("gh-data-updated", _updateCartBadge);
}

function toggleMobileMenu() {
  _isMobileOpen = !_isMobileOpen;
  const menu = document.getElementById("mobile-menu");
  const btn  = document.getElementById("mobile-menu-btn");
  const icon_el = document.getElementById("hamburger-icon");
  if (!menu) return;
  menu.hidden = !_isMobileOpen;
  btn.setAttribute("aria-expanded", String(_isMobileOpen));
  if (icon_el) icon_el.innerHTML = _isMobileOpen ? icon("X", 20) : icon("Menu", 20);
}

function closeMobileMenu() {
  _isMobileOpen = false;
  const menu = document.getElementById("mobile-menu");
  if (menu) menu.hidden = true;
  document.getElementById("mobile-menu-btn")?.setAttribute("aria-expanded", "false");
  const icon_el = document.getElementById("hamburger-icon");
  if (icon_el) icon_el.innerHTML = icon("Menu", 20);
}

function _setActive(name) {
  _activeItem = name;
  _updateActiveLinks();
  if (!_prefersReduced) _animateTubelight();
}

function _updateActiveLinks() {
  document.querySelectorAll(".nav-link").forEach(el => {
    const isActive = el.dataset.nav === _activeItem;
    el.classList.toggle("nav-link--active", isActive);
    if (isActive) el.setAttribute("aria-current", "page");
    else          el.removeAttribute("aria-current");
  });
  document.querySelectorAll(".mobile-nav-link").forEach(el => {
    el.classList.toggle("mobile-nav-link--active", el.dataset.nav === _activeItem);
  });
}

function _animateTubelight() {
  const indicator = document.getElementById("tubelight-indicator");
  const nav       = document.getElementById("desktop-nav");
  if (!indicator || !nav) return;

  const activeEl = nav.querySelector(`.nav-link--active`);
  if (!activeEl) {
    indicator.style.opacity = "0";
    return;
  }
  const navRect = nav.getBoundingClientRect();
  const elRect  = activeEl.getBoundingClientRect();
  indicator.style.opacity  = "1";
  indicator.style.width    = `${elRect.width}px`;
  indicator.style.left     = `${elRect.left - navRect.left}px`;
}

function _updateCartBadge() {
  const count = totalItemCount();
  document.querySelectorAll(".cart-badge").forEach(el => {
    el.textContent = count;
    el.style.display = count > 0 ? "flex" : "none";
  });
}

function _updateWhatsAppLinks(company) {
  const url = _waUrl(company, "Hello Green Hardwares, I would like to inquire about building materials and products.");
  document.querySelectorAll("#header-wa-link, #mobile-wa-link").forEach(el => {
    el.href = url;
  });
}

// ─── Search ───────────────────────────────────────────────────────────────────
export function openSearch() {
  _searchOpen = true;
  const modal = document.getElementById("search-modal");
  if (modal) {
    modal.hidden = false;
    modal.removeAttribute("hidden");
    document.getElementById("search-input")?.focus();
  }
}

export function closeSearch() {
  _searchOpen = false;
  const modal = document.getElementById("search-modal");
  if (modal) {
    modal.hidden = true;
    modal.setAttribute("hidden", "");
  }
}

function _runSearch() {
  const query   = (document.getElementById("search-input")?.value || "").trim().toLowerCase();
  const clearBtn = document.getElementById("search-clear-btn");
  if (clearBtn) clearBtn.hidden = !query;

  const resultsEl = document.getElementById("search-results");
  if (!resultsEl) return;

  if (!query) {
    resultsEl.innerHTML = `
      <div class="search-tips">
        <p>Search by product name, brand, or category.</p>
        <div class="search-tags">
          ${["Asian Paints","Finolex","Vectus","Havells","Crompton","PVC Doors"].map(t =>
            `<button class="search-tag" data-tag="${escapeHtml(t)}">${escapeHtml(t)}</button>`
          ).join("")}
        </div>
      </div>`;
    return;
  }

  const products   = getProducts()   || [];
  const categories = getCategories() || [];

  const matchCats = categories.filter(c =>
    c.name.toLowerCase().includes(query) ||
    c.shortDescription.toLowerCase().includes(query)
  );

  const matchProds = products.filter(p =>
    p.name.toLowerCase().includes(query) ||
    p.brand.toLowerCase().includes(query) ||
    p.description.toLowerCase().includes(query) ||
    p.categoryId.toLowerCase().includes(query)
  );

  if (!matchCats.length && !matchProds.length) {
    resultsEl.innerHTML = `
      <div class="search-empty">
        <p class="search-empty-title">No materials found for "${escapeHtml(query)}"</p>
        <p class="search-empty-hint">Try broader keywords like "pipes" or "switches".</p>
      </div>`;
    return;
  }

  let html = "";
  if (matchCats.length) {
    html += `
      <div class="search-section">
        <div class="search-section-label">${icon("Tag", 14)} Matching Categories (${matchCats.length})</div>
        <div class="search-cat-grid">
          ${matchCats.map(c => `
            <a href="products.html?category=${encodeURIComponent(c.id)}" class="search-cat-item" onclick="document.getElementById('search-modal').hidden=true">
              <div>
                <div class="search-cat-name">${escapeHtml(c.name)}</div>
                <div class="search-cat-brands">${escapeHtml(c.popularBrands.join(", "))}</div>
              </div>
              ${icon("ArrowRight", 16)}
            </a>`).join("")}
        </div>
      </div>`;
  }

  if (matchProds.length) {
    html += `
      <div class="search-section">
        <div class="search-section-label">Products (${matchProds.length})</div>
        <div class="search-prod-list">
          ${matchProds.map(p => `
            <div class="search-prod-item" data-pid="${escapeHtml(p.id)}">
              <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" class="search-prod-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=50&q=60'">
              <div class="search-prod-info">
                <div class="search-prod-name">${escapeHtml(p.name)}</div>
                <div class="search-prod-brand"><strong>${escapeHtml(p.brand)}</strong> · ${escapeHtml(p.unit)}</div>
              </div>
              <div class="search-prod-price">${formatINR(p.price)}</div>
            </div>`).join("")}
        </div>
      </div>`;
  }

  resultsEl.innerHTML = html;

  // Product click in search → navigate to products page
  resultsEl.querySelectorAll(".search-prod-item").forEach(el => {
    el.addEventListener("click", () => {
      const pid = el.dataset.pid;
      closeSearch();
      window.location.href = `products.html?highlight=${pid}`;
    });
  });
}
