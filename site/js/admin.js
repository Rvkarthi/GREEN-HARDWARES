/**
 * admin.js — Green Hardwares Admin Panel (Demo)
 *
 * ⚠️  SECURITY NOTICE: This admin panel uses demo-only authentication
 * (username: admin, password: admin). It is NOT suitable for production use.
 * All credentials are stored in plain text client-side — this is intentional
 * for demonstration purposes ONLY.
 *
 * All data changes are stored ONLY in this browser's localStorage.
 * They do NOT affect the source JSON files or other users' browsers.
 */

import {
  loadData, getCompanyConfig, saveCompanyConfig,
  getProducts, saveProducts,
  getCategories,
  resetAllDataToDefault, exportBackupJSON, importBackupJSON
} from "./data.js";
import { formatINR, escapeHtml, icon, cleanPhoneForWhatsApp, LOGO_SVG } from "./utils.js";

// ─── State ───────────────────────────────────────────────────────────────────
let _authenticated = false;
let _products      = [];
let _categories    = [];
let _company       = null;
let _activeTab     = "products";
let _productSearch = "";
let _editingProduct = null;
let _deleteCandidate = null;
let _toastTimer    = null;

// ─── Init ─────────────────────────────────────────────────────────────────────
export async function initAdminPage() {
  await loadData();
  _products   = getProducts()   || [];
  _categories = getCategories() || [];
  _company    = getCompanyConfig();

  // Check demo session
  if (sessionStorage.getItem("gh_demo_admin_logged_in") === "true") {
    _authenticated = true;
  }

  _renderPage();
  _bindGlobalEvents();

  window.addEventListener("gh-data-updated", () => {
    _products   = getProducts()   || [];
    _categories = getCategories() || [];
    _company    = getCompanyConfig();
    if (_authenticated && !_editingProduct && !_deleteCandidate) {
      _refreshTab();
    }
  });
}

// ─── Page render ──────────────────────────────────────────────────────────────
function _renderPage() {
  document.body.innerHTML = _authenticated ? _dashboardHTML() : _loginHTML();
}

function _loginHTML() {
  return `
<div class="admin-login-bg">
  <div class="admin-login-card">
    <div class="admin-login-header">
      <div class="admin-login-icon">${icon("Lock", 24)}</div>
      <h1 class="admin-login-title">Store Administration</h1>
      <p class="admin-login-sub">Demo Portal for Green Hardwares Store Staff</p>
    </div>
    <div class="admin-demo-notice">
      <span class="admin-demo-notice-title">${icon("ShieldAlert", 16)} Demo Authentication Notice:</span>
      <p>This is a frontend demonstration. Sign in with the demo credentials below.</p>
      <p class="admin-demo-creds">User: <span class="code-chip">admin</span> &nbsp;|&nbsp; Pass: <span class="code-chip">admin</span></p>
    </div>
    <div id="auth-error" class="admin-auth-error" hidden></div>
    <form id="login-form" class="admin-login-form">
      <div class="form-group">
        <label class="form-label" for="auth-username">Username</label>
        <input type="text" id="auth-username" class="form-input" placeholder="admin" autocomplete="username">
      </div>
      <div class="form-group">
        <label class="form-label" for="auth-password">Password</label>
        <input type="password" id="auth-password" class="form-input" placeholder="admin" autocomplete="current-password">
      </div>
      <button type="submit" class="btn-primary w-full">Sign In to Demo Dashboard</button>
    </form>
    <div class="admin-login-back">
      <a href="index.html" class="admin-back-link">${icon("ArrowLeft", 14)} Back to Storefront</a>
    </div>
  </div>
</div>`;
}

function _dashboardHTML() {
  const phone = cleanPhoneForWhatsApp(_company?.whatsapp || "");
  return `
<div class="admin-layout">
  <!-- Header -->
  <header class="admin-header">
    <div class="admin-header-left">
      <a href="index.html" class="admin-back-storefront">${icon("ArrowLeft", 14)} Storefront</a>
      <div class="admin-header-divider"></div>
      <h1 class="admin-header-title">Green Hardwares <span class="admin-header-badge">Admin Dashboard</span></h1>
    </div>
    <div class="admin-header-right">
      <span class="admin-mode-badge">Browser Storage Mode</span>
      <button class="admin-logout-btn" id="admin-logout-btn">${icon("LogOut", 14)} <span>Logout</span></button>
    </div>
  </header>

  <!-- Toast -->
  <div id="admin-toast" class="admin-toast" hidden></div>

  <!-- Main -->
  <div class="admin-main container">
    <!-- Persistence Notice -->
    <div class="admin-persist-notice">
      <div class="admin-persist-text">
        ${icon("ShieldAlert", 16)}
        <p><strong>Local Demo Persistence:</strong> Changes you make here are saved in your browser's <code>localStorage</code> and reflect live on the storefront in this browser. Use the <strong>Backup &amp; Import</strong> tab to download your changes or share them with another device.</p>
      </div>
      <button class="btn-danger-sm" id="admin-reset-btn">${icon("RefreshCw", 14)} Reset All to Default</button>
    </div>

    <!-- Tabs -->
    <div class="admin-tabs" id="admin-tabs">
      <button class="admin-tab admin-tab--active" data-tab="products">${icon("Package", 16)} Products (${_products.length})</button>
      <button class="admin-tab" data-tab="company">${icon("Building", 16)} Store &amp; WhatsApp Config</button>
      <button class="admin-tab" data-tab="categories">${icon("Layers", 16)} Categories (${_categories.length})</button>
      <button class="admin-tab" data-tab="backup">${icon("Settings", 16)} Backup &amp; JSON Import/Export</button>
    </div>

    <!-- Tab Content -->
    <div id="tab-content">${_tabHTML()}</div>
  </div>
</div>

<!-- Edit Modal -->
<div id="edit-modal" class="modal-backdrop" hidden>
  <div class="modal-panel modal-panel--sm">
    <div id="edit-modal-content"></div>
  </div>
</div>

<!-- Delete Confirm Modal -->
<div id="delete-modal" class="modal-backdrop" hidden>
  <div class="modal-panel modal-panel--xs">
    <h3 class="modal-title">Delete Product</h3>
    <p class="modal-body-text" id="delete-modal-text"></p>
    <div class="modal-actions">
      <button class="btn-ghost" id="delete-cancel-btn">Cancel</button>
      <button class="btn-danger" id="delete-confirm-btn">Delete</button>
    </div>
  </div>
</div>`;
}

function _renderDashboard() {
  if (!_authenticated) return;
  document.body.innerHTML = _dashboardHTML();
  _bindDashboardEvents();
}

// ─── Tab HTML ─────────────────────────────────────────────────────────────────
function _tabHTML() {
  if (_activeTab === "products")   return _productsTabHTML();
  if (_activeTab === "company")    return _companyTabHTML();
  if (_activeTab === "categories") return _categoriesTabHTML();
  if (_activeTab === "backup")     return _backupTabHTML();
  return "";
}

function _productsTabHTML() {
  const filtered = _products.filter(p =>
    !_productSearch ||
    p.name.toLowerCase().includes(_productSearch.toLowerCase()) ||
    p.brand.toLowerCase().includes(_productSearch.toLowerCase()) ||
    p.categoryId.toLowerCase().includes(_productSearch.toLowerCase())
  );

  return `
<div class="admin-section">
  <div class="admin-toolbar">
    <div class="search-wrap-sm">
      ${icon("Search", 16)}
      <input type="text" id="product-search" class="form-input" placeholder="Filter products by name or brand..." value="${escapeHtml(_productSearch)}">
    </div>
    <button class="btn-primary" id="add-product-btn">${icon("Plus", 16)} Add New Product</button>
  </div>
  <div class="table-wrap">
    <table class="admin-table">
      <thead>
        <tr>
          <th>Product Name</th><th>Category</th><th>Brand</th><th>Unit</th><th>Price</th><th>Availability</th><th class="text-right">Actions</th>
        </tr>
      </thead>
      <tbody>
        ${filtered.map(p => `
          <tr>
            <td class="font-bold text-dark">
              ${escapeHtml(p.name)}
              ${p.featured ? `<span class="badge-featured">Featured</span>` : ""}
            </td>
            <td class="text-muted">${escapeHtml(p.categoryId.replace(/-/g, " "))}</td>
            <td>${escapeHtml(p.brand)}</td>
            <td class="text-muted">${escapeHtml(p.unit)}</td>
            <td class="font-bold">${typeof p.price === "number" ? formatINR(p.price) : "Enquiry"}</td>
            <td>
              ${p.availability === "in_stock"
                ? `<span class="badge badge--green">In Stock</span>`
                : `<span class="badge badge--amber">On Order</span>`}
            </td>
            <td class="text-right">
              <button class="icon-btn-sm edit-product-btn" data-id="${escapeHtml(p.id)}" title="Edit">${icon("Edit2", 14)}</button>
              <button class="icon-btn-sm icon-btn-sm--danger delete-product-btn" data-id="${escapeHtml(p.id)}" title="Delete">${icon("Trash2", 14)}</button>
            </td>
          </tr>`).join("")}
      </tbody>
    </table>
  </div>
</div>`;
}

function _companyTabHTML() {
  const c = _company;
  if (!c) return "<p>Loading...</p>";
  return `
<div class="admin-section admin-section--form">
  <div>
    <h2 class="section-title">Store Contact &amp; WhatsApp Configuration</h2>
    <p class="section-subtitle">Update store numbers, Tamil Nadu address, and hours. These control customer order routing.</p>
  </div>
  <form id="company-form" class="company-form">
    <div class="form-grid-2">
      <div class="form-group">
        <label class="form-label">Company Name</label>
        <input type="text" name="name" class="form-input" value="${escapeHtml(c.name || "")}">
      </div>
      <div class="form-group">
        <label class="form-label">WhatsApp Order Number (digits only)</label>
        <div class="input-icon-wrap">${icon("MessageSquare", 16)}<input type="text" name="whatsapp" class="form-input form-input--icon" value="${escapeHtml(c.whatsapp || "")}"></div>
      </div>
      <div class="form-group">
        <label class="form-label">Display Phone Number</label>
        <div class="input-icon-wrap">${icon("Phone", 16)}<input type="text" name="phone" class="form-input form-input--icon" value="${escapeHtml(c.phone || "")}"></div>
      </div>
      <div class="form-group">
        <label class="form-label">Store Email</label>
        <input type="email" name="email" class="form-input" value="${escapeHtml(c.email || "")}">
      </div>
    </div>
    <div class="form-group">
      <label class="form-label">Tamil Heritage Tagline</label>
      <input type="text" name="tamilTagline" class="form-input" value="${escapeHtml(c.tamilTagline || "")}">
    </div>
    <div class="form-grid-3">
      <div class="form-group">
        <label class="form-label">Street / Area</label>
        <input type="text" name="address.street" class="form-input" value="${escapeHtml(c.address?.street || "")}">
      </div>
      <div class="form-group">
        <label class="form-label">City / Town</label>
        <input type="text" name="address.city" class="form-input" value="${escapeHtml(c.address?.city || "")}">
      </div>
      <div class="form-group">
        <label class="form-label">Pincode</label>
        <input type="text" name="address.pincode" class="form-input" value="${escapeHtml(c.address?.pincode || "")}">
      </div>
    </div>
    <button type="submit" class="btn-primary">Save Store Details</button>
  </form>
</div>`;
}

function _categoriesTabHTML() {
  return `
<div class="admin-section">
  <div>
    <h2 class="section-title">Material Categories Overview</h2>
    <p class="section-subtitle">The ${_categories.length} primary hardware categories configured for Green Hardwares.</p>
  </div>
  <div class="cats-grid">
    ${_categories.map(c => {
      const count = _products.filter(p => p.categoryId === c.id).length;
      return `
        <div class="cat-card">
          <div class="cat-card-top">
            <span class="cat-name">${escapeHtml(c.name)}</span>
            <span class="badge badge--forest">${count} products</span>
          </div>
          <p class="cat-desc">${escapeHtml(c.shortDescription || "")}</p>
          <div class="cat-brands">Brands: ${escapeHtml((c.popularBrands || []).join(", "))}</div>
        </div>`;
    }).join("")}
  </div>
</div>`;
}

function _backupTabHTML() {
  return `
<div class="admin-section">
  <div class="backup-grid">
    <div class="backup-card">
      <div class="backup-card-header">${icon("Download", 20)} <h3>Export Catalogue Backup</h3></div>
      <p>Download a complete JSON export of all company config, categories, and products currently in your browser storage.</p>
      <button class="btn-primary" id="download-backup-btn">${icon("Download", 16)} Download Backup JSON</button>
    </div>
    <div class="backup-card">
      <div class="backup-card-header">${icon("Upload", 20)} <h3>Import JSON Data</h3></div>
      <p>Paste valid Green Hardwares JSON data below to import and replace current browser storage.</p>
      <textarea id="import-json" class="form-input form-input--mono" rows="5" placeholder='Paste {"company": {...}, "products": [...]} here...'></textarea>
      <button class="btn-wa" id="import-json-btn">${icon("Upload", 16)} Validate &amp; Import JSON</button>
    </div>
  </div>
</div>`;
}

// ─── Product Edit Form ────────────────────────────────────────────────────────
function _productFormHTML(p) {
  const isNew = !p || !p.id;
  return `
<div class="modal-header">
  <h3 class="modal-title">${isNew ? "Add New Product" : "Edit Product"}</h3>
  <button class="icon-btn" id="edit-modal-close">${icon("X", 16)}</button>
</div>
<form id="product-form" class="product-form">
  <div class="form-group">
    <label class="form-label">Product Name *</label>
    <input type="text" name="name" required class="form-input" value="${escapeHtml(p?.name || "")}">
  </div>
  <div class="form-grid-2">
    <div class="form-group">
      <label class="form-label">Category *</label>
      <select name="categoryId" class="form-input">
        ${_categories.map(c => `<option value="${escapeHtml(c.id)}" ${p?.categoryId === c.id ? "selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}
      </select>
    </div>
    <div class="form-group">
      <label class="form-label">Brand</label>
      <input type="text" name="brand" class="form-input" value="${escapeHtml(p?.brand || "")}">
    </div>
  </div>
  <div class="form-grid-3">
    <div class="form-group">
      <label class="form-label">Price (₹, blank = Enquiry)</label>
      <input type="number" name="price" class="form-input" value="${p?.price !== undefined ? p.price : ""}">
    </div>
    <div class="form-group">
      <label class="form-label">Unit</label>
      <input type="text" name="unit" class="form-input" value="${escapeHtml(p?.unit || "Piece")}">
    </div>
    <div class="form-group">
      <label class="form-label">Availability</label>
      <select name="availability" class="form-input">
        <option value="in_stock" ${p?.availability === "in_stock" ? "selected" : ""}>In Stock</option>
        <option value="available_on_order" ${p?.availability === "available_on_order" ? "selected" : ""}>Available on Order</option>
        <option value="enquire_only" ${p?.availability === "enquire_only" ? "selected" : ""}>Enquire Only</option>
      </select>
    </div>
  </div>
  <div class="form-group">
    <label class="form-label">Description</label>
    <textarea name="description" class="form-input" rows="2">${escapeHtml(p?.description || "")}</textarea>
  </div>
  <div class="form-group">
    <label class="form-label">Product Image (File Upload or URL)</label>
    <div class="product-image-upload-wrap" style="display: flex; flex-direction: column; gap: 0.625rem; background: var(--color-cream-light, #FAF8F4); padding: 0.75rem; border-radius: var(--radius-lg, 12px); border: 1px solid var(--color-border, #E3DDD0);">
      <div style="display: flex; gap: 0.5rem; align-items: center; flex-wrap: wrap;">
        <label for="product-file-input" class="btn-secondary" style="cursor: pointer; display: inline-flex; align-items: center; gap: 0.375rem; padding: 0.4rem 0.75rem; font-size: 0.75rem; border-radius: 8px;">
          ${icon("Upload", 14)} Choose Image File
        </label>
        <input type="file" id="product-file-input" accept="image/*" style="display: none;">
        <span id="product-file-name" style="font-size: 0.75rem; color: var(--color-muted, #66736A); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 200px;">
          ${p?.image ? (p.image.startsWith('data:') ? 'Image uploaded (base64)' : 'Image linked') : 'No file chosen'}
        </span>
      </div>
      <div>
        <input type="text" name="image" id="product-image-input" class="form-input" value="${escapeHtml(p?.image || "")}" placeholder="Or paste image URL (https://... or /images/...)">
      </div>
      <div style="display: flex; align-items: center; gap: 0.75rem;">
        <img id="product-image-preview" src="${escapeHtml(p?.image || 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=600&q=70')}" alt="Preview" style="width: 48px; height: 48px; object-fit: cover; border-radius: 6px; border: 1px solid var(--color-border, #E3DDD0); background: #FFFFFF;">
        <button type="button" id="product-image-clear-btn" class="icon-btn-sm icon-btn-sm--danger" style="display: ${p?.image ? 'inline-flex' : 'none'}; padding: 0.25rem 0.5rem; font-size: 0.75rem; gap: 0.25rem;" title="Remove image">
          ${icon("Trash2", 14)} Remove
        </button>
      </div>
    </div>
  </div>
  <div class="form-group">
    <label class="form-label">Key Features (one per line)</label>
    <textarea name="features" class="form-input" rows="3">${escapeHtml((p?.features || []).join("\n"))}</textarea>
  </div>
  <div class="form-group">
    <label class="form-label"><input type="checkbox" name="featured" ${p?.featured ? "checked" : ""}> Featured product</label>
  </div>
  <input type="hidden" name="id" value="${escapeHtml(p?.id || "")}">
  <div class="form-actions">
    <button type="button" class="btn-ghost" id="edit-modal-close-2">Cancel</button>
    <button type="submit" class="btn-primary">${isNew ? "Add Product" : "Save Changes"}</button>
  </div>
</form>`;
}

// ─── Events ───────────────────────────────────────────────────────────────────
function _bindGlobalEvents() {
  document.addEventListener("click", _handleClick);
  document.addEventListener("submit", _handleSubmit);
  document.addEventListener("input", _handleInput);
}

function _bindDashboardEvents() {
  _bindGlobalEvents();
}

function _handleClick(e) {
  // Login page
  if (!_authenticated) return;

  const t = e.target;

  // Tab switch
  if (t.closest(".admin-tab")) {
    _activeTab = t.closest(".admin-tab").dataset.tab;
    document.querySelectorAll(".admin-tab").forEach(el => {
      el.classList.toggle("admin-tab--active", el.dataset.tab === _activeTab);
    });
    const content = document.getElementById("tab-content");
    if (content) content.innerHTML = _tabHTML();
    _bindTabEvents();
    return;
  }

  // Edit product
  if (t.closest(".edit-product-btn")) {
    const id = t.closest(".edit-product-btn").dataset.id;
    const p  = _products.find(x => x.id === id) || {};
    _openEditModal(p);
    return;
  }

  // Delete product
  if (t.closest(".delete-product-btn")) {
    const id = t.closest(".delete-product-btn").dataset.id;
    const p  = _products.find(x => x.id === id);
    _deleteCandidate = p;
    _openDeleteModal(p);
    return;
  }

  // Delete confirm
  if (t.id === "delete-confirm-btn") {
    if (_deleteCandidate) {
      const updated = _products.filter(p => p.id !== _deleteCandidate.id);
      saveProducts(updated);
      _products = updated;
      _deleteCandidate = null;
      _closeDeleteModal();
      _refreshTab();
      _showToast("Product deleted from browser storage.", "success");
    }
    return;
  }

  // Delete cancel
  if (t.id === "delete-cancel-btn") { _deleteCandidate = null; _closeDeleteModal(); return; }

  // Edit modal close
  if (t.id === "edit-modal-close" || t.id === "edit-modal-close-2") { _closeEditModal(); return; }

  // Logout
  if (t.id === "admin-logout-btn") {
    _authenticated = false;
    sessionStorage.removeItem("gh_demo_admin_logged_in");
    _renderPage();
    _bindGlobalEvents();
    return;
  }

  // Add product
  if (t.id === "add-product-btn") { _openEditModal(null); return; }

  // Reset
  if (t.id === "admin-reset-btn") {
    if (confirm("Reset all data to JSON defaults? All browser edits will be cleared.")) {
      resetAllDataToDefault();
      _products   = getProducts()   || [];
      _categories = getCategories() || [];
      _company    = getCompanyConfig();
      _refreshTab();
      _showToast("All data restored to defaults.", "success");
    }
    return;
  }

  // Download backup
  if (t.id === "download-backup-btn") {
    const json = exportBackupJSON();
    const blob = new Blob([json], { type: "application/json" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    a.href = url;
    a.download = `green-hardwares-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    _showToast("Backup downloaded.", "success");
    return;
  }

  // Import JSON
  if (t.id === "import-json-btn") {
    const text = document.getElementById("import-json")?.value || "";
    if (!text.trim()) { _showToast("Paste JSON content first.", "error"); return; }
    const res = importBackupJSON(text);
    if (res.success) {
      _products   = getProducts()   || [];
      _categories = getCategories() || [];
      _company    = getCompanyConfig();
      _refreshTab();
      _showToast(res.message, "success");
    } else {
      _showToast(res.message, "error");
    }
    return;
  }
}

function _handleSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const formId = form.getAttribute("id") || form.id;

  // Login
  if (formId === "login-form") {
    const user = form.querySelector("#auth-username")?.value;
    const pass = form.querySelector("#auth-password")?.value;
    const errEl = document.getElementById("auth-error");
    if (user === "admin" && pass === "admin") {
      _authenticated = true;
      sessionStorage.setItem("gh_demo_admin_logged_in", "true");
      _renderPage();
      _bindDashboardEvents();
    } else {
      if (errEl) {
        errEl.hidden = false;
        errEl.innerHTML = `${icon("AlertCircle", 16)} Invalid credentials. For this demo, use <strong>admin / admin</strong>.`;
      }
    }
    return;
  }

  // Product form
  if (formId === "product-form") {
    const fd   = new FormData(form);
    const id   = form.querySelector("input[name=id]")?.value || "";
    const priceRaw = fd.get("price");
    const featuresRaw = fd.get("features") || "";
    const isNew = !id;
    const existing = !isNew ? _products.find(p => p.id === id) : null;

    const finalProduct = {
      ...(existing || {}),
      id:           id || `prod-custom-${Date.now()}`,
      slug:         (existing && existing.slug) || (fd.get("name") || "").toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name:         fd.get("name") || "",
      categoryId:   fd.get("categoryId") || (_categories[0]?.id || ""),
      brand:        fd.get("brand") || "Green Hardwares",
      description:  fd.get("description") || "",
      features:     featuresRaw.split("\n").map(s => s.trim()).filter(Boolean),
      image:        fd.get("image") || (existing && existing.image) || "https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=800&q=80",
      price:        (priceRaw !== "" && priceRaw !== null) ? Number(priceRaw) : undefined,
      unit:         fd.get("unit") || "Piece",
      availability: fd.get("availability") || "in_stock",
      featured:     form.querySelector("[name=featured]")?.checked || false,
      isDemoNotice: true,
    };

    const updated = [..._products];
    if (isNew) {
      updated.unshift(finalProduct);
    } else {
      const idx = updated.findIndex(p => p.id === id);
      if (idx !== -1) updated[idx] = finalProduct;
    }
    saveProducts(updated);
    _products = updated;
    _closeEditModal();
    _refreshTab();
    _showToast(isNew ? "Product added successfully!" : "Product updated successfully!", "success");
    return;
  }

  // Company form
  if (formId === "company-form") {
    const fd = new FormData(form);
    const updated = { ..._company };
    updated.name        = fd.get("name") || updated.name;
    updated.whatsapp    = fd.get("whatsapp") || updated.whatsapp;
    updated.phone       = fd.get("phone") || updated.phone;
    updated.email       = fd.get("email") || updated.email;
    updated.tamilTagline = fd.get("tamilTagline") || updated.tamilTagline;
    updated.address = {
      ...updated.address,
      street:  fd.get("address.street") || updated.address?.street || "",
      city:    fd.get("address.city")   || updated.address?.city   || "",
      pincode: fd.get("address.pincode")|| updated.address?.pincode|| "",
    };
    saveCompanyConfig(updated);
    _company = updated;
    _showToast("Store details saved to browser storage!", "success");
    return;
  }
}

function _handleInput(e) {
  if (e.target.id === "product-search") {
    _productSearch = e.target.value;
    const content = document.getElementById("tab-content");
    if (content && _activeTab === "products") content.innerHTML = _productsTabHTML();
    _bindTabEvents();
  }
}

function _bindTabEvents() {
  // Tab-specific events (none needed beyond delegation)
}

function _refreshTab() {
  const content = document.getElementById("tab-content");
  if (content) content.innerHTML = _tabHTML();
  // Update product count in tabs
  document.querySelectorAll(".admin-tab[data-tab='products']").forEach(el => {
    el.innerHTML = `${icon("Package", 16)} Products (${_products.length})`;
    if (_activeTab === "products") el.classList.add("admin-tab--active");
  });
}

// ─── Modals ───────────────────────────────────────────────────────────────────
function _openEditModal(product) {
  _editingProduct = product;
  const modal   = document.getElementById("edit-modal");
  const content = document.getElementById("edit-modal-content");
  if (modal && content) {
    content.innerHTML = _productFormHTML(product);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    _bindImageUploadEvents();
  }
}

function _bindImageUploadEvents() {
  const fileInput = document.getElementById("product-file-input");
  const fileName  = document.getElementById("product-file-name");
  const urlInput  = document.getElementById("product-image-input");
  const preview   = document.getElementById("product-image-preview");
  const clearBtn  = document.getElementById("product-image-clear-btn");

  if (!urlInput || !preview) return;

  fileInput?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (fileName) fileName.textContent = file.name;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target.result;
      urlInput.value = dataUrl;
      preview.src = dataUrl;
      if (clearBtn) clearBtn.style.display = "inline-flex";
      if (fileName) fileName.textContent = file.name + " (" + Math.round(file.size / 1024) + " KB)";
    };
    reader.readAsDataURL(file);
  });

  urlInput.addEventListener("input", (e) => {
    const val = e.target.value.trim();
    preview.src = val || 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=600&q=70';
    if (clearBtn) clearBtn.style.display = val ? "inline-flex" : "none";
    if (fileName && val) fileName.textContent = val.startsWith("data:") ? "Image uploaded (base64)" : "Image linked";
  });

  clearBtn?.addEventListener("click", () => {
    urlInput.value = "";
    if (fileInput) fileInput.value = "";
    if (fileName) fileName.textContent = "No file chosen";
    preview.src = 'https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=600&q=70';
    clearBtn.style.display = "none";
  });
}

function _closeEditModal() {
  _editingProduct = null;
  const modal = document.getElementById("edit-modal");
  if (modal) { modal.hidden = true; document.body.style.overflow = ""; }
}

function _openDeleteModal(product) {
  const modal   = document.getElementById("delete-modal");
  const textEl  = document.getElementById("delete-modal-text");
  if (modal && textEl) {
    textEl.textContent = `Are you sure you want to delete "${product?.name}"? This cannot be undone for this demo session.`;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }
}

function _closeDeleteModal() {
  const modal = document.getElementById("delete-modal");
  if (modal) { modal.hidden = true; document.body.style.overflow = ""; }
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function _showToast(text, type = "success") {
  const toast = document.getElementById("admin-toast");
  if (!toast) return;
  if (_toastTimer) clearTimeout(_toastTimer);
  toast.hidden  = false;
  toast.className = `admin-toast admin-toast--${type}`;
  toast.innerHTML = `${type === "success" ? icon("CheckCircle2", 16) : icon("AlertCircle", 16)} ${escapeHtml(text)}`;
  _toastTimer = setTimeout(() => { toast.hidden = true; }, 4000);
}
