/**
 * cart.js — Green Hardwares Cart Module
 * Module-level state with DOM-based rendering.
 * Persists cart to localStorage. No React required.
 */

import { formatINR, cleanPhoneForWhatsApp, escapeHtml, icon } from "./utils.js";
import { getCompanyConfig } from "./data.js";

const CART_KEY = "green_hardwares_cart_v1";

// ─── State ───────────────────────────────────────────────────────────────────
let _items  = [];  // [{product, quantity}]
let _isOpen = false;

// ─── Bootstrap ───────────────────────────────────────────────────────────────
export function initCart() {
  _load();
  _injectDrawerHTML();
  _bindDrawerEvents();
  _updateBadge();
}

// ─── Public API ──────────────────────────────────────────────────────────────
export function addToCart(product, qty = 1) {
  const existing = _items.find(i => i.product.id === product.id);
  if (existing) {
    existing.quantity += qty;
  } else {
    _items.push({ product, quantity: qty });
  }
  _save();
  _renderDrawer();
  _updateBadge();
  openCart();
}

export function removeFromCart(productId) {
  _items = _items.filter(i => i.product.id !== productId);
  _save();
  _renderDrawer();
  _updateBadge();
}

export function updateQuantity(productId, qty) {
  if (qty <= 0) { removeFromCart(productId); return; }
  const item = _items.find(i => i.product.id === productId);
  if (item) item.quantity = qty;
  _save();
  _renderDrawer();
  _updateBadge();
}

export function clearCart() {
  _items = [];
  _save();
  _renderDrawer();
  _updateBadge();
}

export function openCart()  { _isOpen = true;  _applyOpenState(); }
export function closeCart() { _isOpen = false; _applyOpenState(); }

export function totalItemCount() { return _items.reduce((s, i) => s + i.quantity, 0); }

export function subtotal() {
  return _items.reduce((s, i) => {
    return typeof i.product.price === "number" ? s + i.product.price * i.quantity : s;
  }, 0);
}

export function hasEnquiryItems() {
  return _items.some(i => i.product.price === undefined || i.product.price === null);
}

export function generateWhatsAppOrderUrl(customerName = "", notes = "") {
  const company = getCompanyConfig();
  const phone   = cleanPhoneForWhatsApp(company.whatsapp);

  let msg = `*Green Hardwares — Order & Price Enquiry*\n`;
  msg += `──────────────────────\n`;
  if (customerName.trim()) msg += `*Customer Name:* ${customerName.trim()}\n`;
  if (notes.trim())        msg += `*Delivery / Notes:* ${notes.trim()}\n`;
  msg += `\n*Selected Items:*\n`;

  _items.forEach((item, idx) => {
    const p = item.product;
    const priceText = typeof p.price === "number"
      ? `${formatINR(p.price)} x ${item.quantity} = ${formatINR(p.price * item.quantity)}`
      : `[Price on Enquiry] x ${item.quantity}`;
    msg += `${idx + 1}. *${p.name}*\n   Brand: ${p.brand} | Unit: ${p.unit}\n   Qty: ${item.quantity} (${priceText})\n\n`;
  });

  msg += `──────────────────────\n`;
  const sub = subtotal();
  if (sub > 0) {
    msg += `*Estimated Subtotal:* ${formatINR(sub)}${hasEnquiryItems() ? " (+ Enquiry Items)" : ""}\n`;
  } else {
    msg += `*Pricing:* To be confirmed by store staff\n`;
  }
  msg += `\n_Please confirm stock availability, delivery options, and final bill amount._`;

  return `https://wa.me/${phone}?text=${encodeURIComponent(msg)}`;
}

// ─── Persistence ─────────────────────────────────────────────────────────────
function _load() {
  try {
    const s = localStorage.getItem(CART_KEY);
    if (s) _items = JSON.parse(s);
  } catch (_) { _items = []; }
}

function _save() {
  try { localStorage.setItem(CART_KEY, JSON.stringify(_items)); } catch (_) {}
}

// ─── Badge ────────────────────────────────────────────────────────────────────
function _updateBadge() {
  const count = totalItemCount();
  document.querySelectorAll(".cart-badge").forEach(el => {
    if (count > 0) {
      el.textContent = count;
      el.style.display = "flex";
    } else {
      el.style.display = "none";
    }
  });
}

// ─── Drawer HTML ─────────────────────────────────────────────────────────────
function _injectDrawerHTML() {
  if (document.getElementById("cart-drawer")) return;
  let root = document.getElementById("cart-drawer-root");
  if (!root) {
    root = document.createElement("div");
    root.id = "cart-drawer-root";
    document.body.appendChild(root);
  }
  root.innerHTML = `
    <div id="cart-backdrop" class="cart-backdrop" role="presentation"></div>
    <div id="cart-drawer" class="cart-drawer" aria-label="Shopping cart" role="dialog">
      <div class="cart-header">
        <div class="cart-header-left">
          <div class="cart-icon-circle">${icon("ShoppingBag", 20)}</div>
          <div>
            <h2 class="cart-title">Your Cart</h2>
            <p class="cart-subtitle" id="cart-item-count">0 items selected</p>
          </div>
        </div>
        <button class="cart-close-btn" id="cart-close-btn" aria-label="Close cart">${icon("X", 20)}</button>
      </div>
      <div class="cart-body" id="cart-body"></div>
      <div class="cart-footer" id="cart-footer" style="display:none"></div>
    </div>`;
}

function _bindDrawerEvents() {
  document.addEventListener("click", e => {
    const target = e.target;
    if (target.closest("#cart-close-btn") || target.id === "cart-backdrop") closeCart();

    if (target.closest(".cart-remove-btn")) {
      const id = target.closest(".cart-remove-btn").dataset.id;
      removeFromCart(id);
    }
    if (target.closest(".cart-qty-dec")) {
      const id = target.closest(".cart-qty-dec").dataset.id;
      const item = _items.find(i => i.product.id === id);
      if (item) updateQuantity(id, item.quantity - 1);
    }
    if (target.closest(".cart-qty-inc")) {
      const id = target.closest(".cart-qty-inc").dataset.id;
      const item = _items.find(i => i.product.id === id);
      if (item) updateQuantity(id, item.quantity + 1);
    }
    if (target.closest("#cart-clear-btn")) clearCart();
    if (target.closest("#cart-whatsapp-btn")) _handleWhatsAppCheckout();
  });
}

function _applyOpenState() {
  const drawer   = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("cart-backdrop");
  if (!drawer) return;
  if (_isOpen) {
    drawer.classList.add("cart-drawer--open");
    backdrop.classList.add("cart-backdrop--visible");
    document.body.style.overflow = "hidden";
    _renderDrawer();
  } else {
    drawer.classList.remove("cart-drawer--open");
    backdrop.classList.remove("cart-backdrop--visible");
    document.body.style.overflow = "";
  }
}

function _renderDrawer() {
  const bodyEl   = document.getElementById("cart-body");
  const footerEl = document.getElementById("cart-footer");
  const countEl  = document.getElementById("cart-item-count");
  if (!bodyEl) return;

  const count = totalItemCount();
  if (countEl) countEl.textContent = `${count} ${count === 1 ? "item" : "items"} selected`;

  if (_items.length === 0) {
    bodyEl.innerHTML = `
      <div class="cart-empty">
        <div class="cart-empty-icon">${icon("ShoppingBag", 32)}</div>
        <h3 class="cart-empty-title">Your cart is empty</h3>
        <p class="cart-empty-desc">Explore our premium hardware, plumbing, paints, and electrical materials to add items.</p>
        <button class="btn-primary" id="cart-close-browse-btn">Start Browsing</button>
      </div>`;
    footerEl.style.display = "none";

    document.getElementById("cart-close-browse-btn")?.addEventListener("click", closeCart);
    return;
  }

  bodyEl.innerHTML = `
    <div class="cart-items" id="cart-items">
      ${_items.map(item => _productItemHTML(item)).join("")}
    </div>
    <div class="cart-clear-row">
      <button class="cart-clear-link" id="cart-clear-btn">${icon("Trash2", 12)} Clear Cart</button>
    </div>
    <div class="cart-order-form">
      <h4 class="cart-form-label">Optional Order Details</h4>
      <label class="form-label-sm">Your Name / Contractor Business</label>
      <input type="text" id="cart-customer-name" class="cart-input" placeholder="e.g. Ramesh Kumar">
      <label class="form-label-sm" style="margin-top:8px">Delivery Location / Specific Inquiries</label>
      <textarea id="cart-notes" class="cart-input" rows="2" placeholder="e.g. Need delivery to site near Palani Road."></textarea>
    </div>`;

  const sub = subtotal();
  footerEl.style.display = "block";
  footerEl.innerHTML = `
    <div class="cart-subtotal-row">
      <span>Estimated Total:</span>
      <span class="cart-subtotal-amt">${sub > 0 ? formatINR(sub) : "Enquiry Pricing"}</span>
    </div>
    ${hasEnquiryItems() ? `<p class="cart-enquiry-note">* Cart contains items priced on enquiry. Total excludes these items.</p>` : ""}
    <button class="btn-whatsapp" id="cart-whatsapp-btn">
      ${icon("MessageSquare", 20)} Order via WhatsApp ${icon("ArrowRight", 16)}
    </button>
    <p class="cart-footer-note">Clicking opens WhatsApp with your itemized bill. Store staff will confirm stock, delivery, and final payment.</p>`;
}

function _productItemHTML({ product: p, quantity }) {
  const imgSrc  = escapeHtml(p.image);
  const priceTxt = typeof p.price === "number"
    ? formatINR(p.price * quantity)
    : `<span class="text-muted" style="font-style:italic">Enquire for Price</span>`;

  return `
    <div class="cart-item" data-id="${escapeHtml(p.id)}">
      <div class="cart-item-img">
        <img src="${imgSrc}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=80&q=60'">
      </div>
      <div class="cart-item-info">
        <div class="cart-item-top">
          <h4 class="cart-item-name">${escapeHtml(p.name)}</h4>
          <button class="cart-remove-btn" data-id="${escapeHtml(p.id)}" title="Remove item">${icon("Trash2", 14)}</button>
        </div>
        <p class="cart-item-meta">Brand: <strong>${escapeHtml(p.brand)}</strong> · ${escapeHtml(p.unit)}</p>
        <div class="cart-item-bottom">
          <div class="cart-price">${priceTxt}</div>
          <div class="cart-qty-ctrl">
            <button class="cart-qty-btn cart-qty-dec" data-id="${escapeHtml(p.id)}" aria-label="Decrease quantity">${icon("Minus", 12)}</button>
            <span class="cart-qty-num">${quantity}</span>
            <button class="cart-qty-btn cart-qty-inc" data-id="${escapeHtml(p.id)}" aria-label="Increase quantity">${icon("Plus", 12)}</button>
          </div>
        </div>
      </div>
    </div>`;
}

function _handleWhatsAppCheckout() {
  const customerName = document.getElementById("cart-customer-name")?.value || "";
  const notes        = document.getElementById("cart-notes")?.value || "";
  const url          = generateWhatsAppOrderUrl(customerName, notes);
  window.open(url, "_blank", "noopener,noreferrer");
}
