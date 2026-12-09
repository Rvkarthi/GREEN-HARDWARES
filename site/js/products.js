/**
 * products.js — Green Hardwares Catalogue Orchestrator
 *
 * Handles category filtering, real-time search, multi-criteria sorting,
 * URL query param synchronization, product detail modals, and cart integration.
 */

import { loadData, getCompanyConfig, getCategories, getProducts } from './data.js';
import { initNavbar } from './navbar.js';
import { initCart, addToCart } from './cart.js';
import { openProductModal, renderFooter } from './home.js';
import { formatINR, escapeHtml, icon, debounce } from './utils.js';

// ─── Module State ─────────────────────────────────────────────────────────────
let _products = [];
let _categories = [];
let _selectedCategory = 'all';
let _searchQuery = '';
let _sortBy = 'featured';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=600&q=70';

function _safeImg(src) {
  if (!src) return FALLBACK_IMG;
  return src;
}

// ─── Main Entry Point ─────────────────────────────────────────────────────────
export async function initProductsPage() {
  await loadData();

  _products = getProducts() || [];
  _categories = getCategories() || [];

  // Parse URL search params
  const params = new URLSearchParams(window.location.search);
  const catParam = params.get('category');
  const searchParam = params.get('search');

  if (catParam) _selectedCategory = catParam;
  if (searchParam) _searchQuery = searchParam;

  const highlightParam = params.get('highlight');
  if (highlightParam) {
    const targetProduct = _products.find(p => p.id === highlightParam || p.slug === highlightParam);
    if (targetProduct) {
      setTimeout(() => openProductModal(targetProduct), 200);
    }
  }

  // Initialise shared UI modules
  initNavbar();
  initCart();

  // Initial Render
  _renderPage();

  // Listen for live data updates (e.g. from admin panel)
  window.addEventListener('gh-data-updated', () => {
    _products = getProducts() || [];
    _categories = getCategories() || [];
    _renderCategoryPills();
    _renderProductGrid();
    _renderCompanyData();
  });
}

// ─── Render Page Layout ───────────────────────────────────────────────────────
function _renderPage() {
  const container = document.getElementById('catalogue-root');
  if (!container) return;

  container.innerHTML = `
    <!-- Catalogue Header Hero -->
    <div class="catalogue-hero">
      <div class="catalogue-hero-glow"></div>
      <div class="catalogue-hero-content">
        <span class="badge--lime" style="align-self: flex-start;">
          PRODUCT CATALOGUE &amp; MATERIALS
        </span>
        <h1 class="catalogue-hero-title">
          Hardware, Plumbing &amp; Building Supplies
        </h1>
        <p class="catalogue-hero-desc">
          Browse our inventory of genuine pipes, fittings, Asian Paints, Vectus water tanks, electrical accessories, and machinery.
        </p>
      </div>
    </div>

    <!-- Catalogue Disclaimer Note -->
    <div class="catalogue-disclaimer">
      ${icon('Info', 20)}
      <div>
        <strong>Catalogue Note:</strong> Product prices, units, and availability listed here represent demo store catalog data. All final orders, bulk discounts, and transport rates are finalized directly via store WhatsApp or at our counter in Tamil Nadu.
      </div>
    </div>

    <!-- Controls: Search, Sort & Category Filter Pills -->
    <div class="catalogue-controls">
      <div class="catalogue-top-controls">
        <!-- Search Input -->
        <div class="catalogue-search-wrap">
          <span class="catalogue-search-icon">${icon('Search', 16)}</span>
          <input
            type="text"
            id="catalogue-search-input"
            class="catalogue-search-input"
            placeholder="Search by product name, brand, or specs..."
            value="${escapeHtml(_searchQuery)}"
            autocomplete="off"
            aria-label="Search catalogue"
          >
          <button
            id="catalogue-search-clear"
            class="catalogue-clear-search"
            style="display: ${_searchQuery ? 'block' : 'none'};"
            aria-label="Clear search"
          >
            ${icon('X', 14)}
          </button>
        </div>

        <!-- Sort Select -->
        <div class="catalogue-sort-wrap">
          <span class="catalogue-sort-label">Sort By:</span>
          <select id="catalogue-sort-select" class="catalogue-sort-select" aria-label="Sort products">
            <option value="featured" ${_sortBy === 'featured' ? 'selected' : ''}>Featured First</option>
            <option value="price-low" ${_sortBy === 'price-low' ? 'selected' : ''}>Price: Low to High</option>
            <option value="price-high" ${_sortBy === 'price-high' ? 'selected' : ''}>Price: High to Low</option>
            <option value="name-asc" ${_sortBy === 'name-asc' ? 'selected' : ''}>Name: A to Z</option>
            <option value="name-desc" ${_sortBy === 'name-desc' ? 'selected' : ''}>Name: Z to A</option>
          </select>
        </div>
      </div>

      <!-- Category Filter Pills -->
      <div class="catalogue-pills-wrap" id="category-pills-container" role="tablist" aria-label="Filter by category">
        <!-- Injected dynamically -->
      </div>
    </div>

    <!-- Results Count Banner & Filter Reset -->
    <div class="catalogue-meta-row" id="catalogue-meta-row">
      <!-- Injected dynamically -->
    </div>

    <!-- Products Grid -->
    <div id="products-grid-container">
      <!-- Injected dynamically -->
    </div>
  `;

  _bindControlsEvents();
  _renderCategoryPills();
  _renderProductGrid();
  _renderCompanyData();
}

// ─── Bind Controls & Events ───────────────────────────────────────────────────
function _bindControlsEvents() {
  const searchInput = document.getElementById('catalogue-search-input');
  const clearBtn = document.getElementById('catalogue-search-clear');
  const sortSelect = document.getElementById('catalogue-sort-select');

  if (searchInput) {
    const onSearchChange = debounce((val) => {
      _searchQuery = val.trim();
      if (clearBtn) clearBtn.style.display = _searchQuery ? 'block' : 'none';
      _updateURL();
      _renderProductGrid();
    }, 200);

    searchInput.addEventListener('input', (e) => onSearchChange(e.target.value));
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      _searchQuery = '';
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      clearBtn.style.display = 'none';
      _updateURL();
      _renderProductGrid();
    });
  }

  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      _sortBy = e.target.value;
      _renderProductGrid();
    });
  }
}

// ─── Render Category Pills ────────────────────────────────────────────────────
function _renderCategoryPills() {
  const container = document.getElementById('category-pills-container');
  if (!container) return;

  const totalCount = _products.length;

  let html = `
    <button
      class="cat-pill ${_selectedCategory === 'all' ? 'cat-pill--active' : ''}"
      data-category="all"
      role="tab"
      aria-selected="${_selectedCategory === 'all'}"
    >
      All Categories (${totalCount})
    </button>
  `;

  _categories.forEach((cat) => {
    const count = _products.filter((p) => p.categoryId === cat.id).length;
    const isActive = _selectedCategory === cat.id;
    html += `
      <button
        class="cat-pill ${isActive ? 'cat-pill--active' : ''}"
        data-category="${escapeHtml(cat.id)}"
        role="tab"
        aria-selected="${isActive}"
      >
        ${escapeHtml(cat.name)} (${count})
      </button>
    `;
  });

  container.innerHTML = html;

  // Bind category button clicks
  container.querySelectorAll('.cat-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      _selectedCategory = btn.dataset.category;
      _updateURL();
      _renderCategoryPills();
      _renderProductGrid();
    });
  });
}

// ─── Filter & Sort Products ───────────────────────────────────────────────────
function _getProcessedProducts() {
  // 1. Filter
  const filtered = _products.filter((p) => {
    const matchesCategory = _selectedCategory === 'all' || p.categoryId === _selectedCategory;
    const q = _searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      p.name.toLowerCase().includes(q) ||
      (p.brand && p.brand.toLowerCase().includes(q)) ||
      (p.description && p.description.toLowerCase().includes(q)) ||
      (p.categoryId && p.categoryId.toLowerCase().includes(q));

    return matchesCategory && matchesSearch;
  });

  // 2. Sort
  const list = [...filtered];
  if (_sortBy === 'price-low') {
    return list.sort((a, b) => (a.price ?? 999999) - (b.price ?? 999999));
  }
  if (_sortBy === 'price-high') {
    return list.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
  }
  if (_sortBy === 'name-asc') {
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }
  if (_sortBy === 'name-desc') {
    return list.sort((a, b) => b.name.localeCompare(a.name));
  }
  // Default: featured first
  return list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
}

// ─── Render Product Grid ──────────────────────────────────────────────────────
function _renderProductGrid() {
  const gridContainer = document.getElementById('products-grid-container');
  const metaContainer = document.getElementById('catalogue-meta-row');
  if (!gridContainer) return;

  const list = _getProcessedProducts();

  // Render Meta Row
  if (metaContainer) {
    const catName = _selectedCategory === 'all'
      ? ''
      : (_categories.find((c) => c.id === _selectedCategory)?.name || _selectedCategory);

    const hasFilters = _selectedCategory !== 'all' || _searchQuery;

    metaContainer.innerHTML = `
      <span class="catalogue-count-text">
        Showing <strong>${list.length}</strong> items
        ${catName ? ` in <em>${escapeHtml(catName)}</em>` : ''}
        ${_searchQuery ? ` matching &ldquo;${escapeHtml(_searchQuery)}&rdquo;` : ''}
      </span>
      ${
        hasFilters
          ? `<button id="clear-all-filters-btn" class="catalogue-clear-filters-btn">Clear all filters</button>`
          : ''
      }
    `;

    document.getElementById('clear-all-filters-btn')?.addEventListener('click', () => {
      _selectedCategory = 'all';
      _searchQuery = '';
      const input = document.getElementById('catalogue-search-input');
      const clear = document.getElementById('catalogue-search-clear');
      if (input) input.value = '';
      if (clear) clear.style.display = 'none';
      _updateURL();
      _renderCategoryPills();
      _renderProductGrid();
    });
  }

  // Empty State
  if (list.length === 0) {
    gridContainer.innerHTML = `
      <div class="catalogue-empty">
        <div class="catalogue-empty-icon">
          ${icon('Search', 32)}
        </div>
        <h3 class="catalogue-empty-title">No materials matched your criteria</h3>
        <p class="catalogue-empty-desc">
          Try selecting a different category or clearing your search term to see other available products.
        </p>
        <button id="reset-empty-btn" class="btn-primary" style="margin-top: 0.5rem;">
          Reset All Filters
        </button>
      </div>
    `;

    document.getElementById('reset-empty-btn')?.addEventListener('click', () => {
      _selectedCategory = 'all';
      _searchQuery = '';
      const input = document.getElementById('catalogue-search-input');
      const clear = document.getElementById('catalogue-search-clear');
      if (input) input.value = '';
      if (clear) clear.style.display = 'none';
      _updateURL();
      _renderCategoryPills();
      _renderProductGrid();
    });
    return;
  }

  // Product Grid
  let gridHTML = `<div class="product-grid">`;
  list.forEach((p) => {
    const priceText = typeof p.price === 'number'
      ? `<span class="product-card__price">${formatINR(p.price)}</span>`
      : `<span class="product-card__price--enquiry">Enquire for Price</span>`;

    const isStock = p.availability === 'in_stock';
    const badgeStock = isStock
      ? `<span class="badge--green">In Stock</span>`
      : `<span class="badge--amber">Available on Order</span>`;

    gridHTML += `
      <div class="product-card" data-product-id="${escapeHtml(p.id)}">
        <button class="product-card__img-wrap" data-action="open-modal" data-product-id="${escapeHtml(p.id)}" aria-label="View ${escapeHtml(p.name)} details">
          <img
            src="${escapeHtml(_safeImg(p.image))}"
            alt="${escapeHtml(p.name)}"
            class="product-card__img"
            loading="lazy"
            onerror="this.src='${FALLBACK_IMG}'; this.onerror=null;"
          >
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
            <button
              type="button"
              class="product-card__add-btn"
              data-action="add-cart"
              data-product-id="${escapeHtml(p.id)}"
              title="Add item to inquiry cart"
            >
              ${icon('ShoppingBag', 14)}
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    `;
  });
  gridHTML += `</div>`;

  gridContainer.innerHTML = gridHTML;

  // Bind Grid Item Click Actions
  gridContainer.querySelectorAll('[data-action="add-cart"]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const pid = btn.dataset.productId;
      const product = _products.find((p) => p.id === pid);
      if (product) {
        addToCart(product, 1);
        btn.classList.add('product-card__add-btn--added');
        btn.innerHTML = `${icon('Check', 14)} <span>Added</span>`;
        setTimeout(() => {
          btn.classList.remove('product-card__add-btn--added');
          btn.innerHTML = `${icon('ShoppingBag', 14)} <span>Add</span>`;
        }, 1200);
      }
    });
  });

  gridContainer.querySelectorAll('[data-action="open-modal"]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const pid = btn.dataset.productId;
      const product = _products.find((p) => p.id === pid);
      if (product) openProductModal(product);
    });
  });
}

// ─── Synchronize URL ──────────────────────────────────────────────────────────
function _updateURL() {
  const params = new URLSearchParams();
  if (_selectedCategory && _selectedCategory !== 'all') {
    params.set('category', _selectedCategory);
  }
  if (_searchQuery) {
    params.set('search', _searchQuery);
  }
  const qs = params.toString();
  const newUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
  window.history.replaceState({}, '', newUrl);
}

// ─── Render Footer & Company Info ─────────────────────────────────────────────
function _renderCompanyData() {
  const company = getCompanyConfig();
  const categories = getCategories();
  renderFooter(company, categories);
}
