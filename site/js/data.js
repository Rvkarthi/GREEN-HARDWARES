/**
 * data.js — Green Hardwares Data Provider
 *
 * Loads product/company/category data from JSON files via fetch().
 * Persists browser-side edits to localStorage.
 *
 * ⚠️  IMPORTANT: Changes made here are stored ONLY in this browser's
 * localStorage. They do NOT modify the source JSON files, and they
 * do NOT synchronize between different browsers or devices.
 * Use the Admin Panel → Backup tab to export/import data manually.
 */

const PRODUCTS_KEY = "green_hardwares_products_v2";
const COMPANY_KEY  = "green_hardwares_company_v1";
const CATS_KEY     = "green_hardwares_categories_v1";

// ─── In-memory defaults (populated after loadData()) ─────────────────────────
let _defaultCompany    = null;
let _defaultCategories = null;
let _defaultProducts   = null;

// ─── Load all JSON once from the server ──────────────────────────────────────
export async function loadData() {
  const companyUrl = new URL("../data/company.json", import.meta.url).href;
  const categoriesUrl = new URL("../data/categories.json", import.meta.url).href;
  const productsUrl = new URL("../data/products.json", import.meta.url).href;

  const [company, categories, products] = await Promise.all([
    fetch(companyUrl).then(r => {
      if (!r.ok) throw new Error(`Failed to load company.json: ${r.status}`);
      return r.json();
    }),
    fetch(categoriesUrl).then(r => {
      if (!r.ok) throw new Error(`Failed to load categories.json: ${r.status}`);
      return r.json();
    }),
    fetch(productsUrl).then(r => {
      if (!r.ok) throw new Error(`Failed to load products.json: ${r.status}`);
      return r.json();
    }),
  ]);
  _defaultCompany    = company;
  _defaultCategories = categories;
  _defaultProducts   = products;
  return { company, categories, products };
}

// ─── Company ─────────────────────────────────────────────────────────────────
export function getCompanyConfig() {
  try {
    const s = localStorage.getItem(COMPANY_KEY);
    if (s) return JSON.parse(s);
  } catch (_) {}
  return _defaultCompany;
}

export function saveCompanyConfig(config) {
  localStorage.setItem(COMPANY_KEY, JSON.stringify(config, null, 2));
  _dispatch();
}

// ─── Categories ──────────────────────────────────────────────────────────────
export function getCategories() {
  try {
    const s = localStorage.getItem(CATS_KEY);
    if (s) return JSON.parse(s);
  } catch (_) {}
  return _defaultCategories;
}

export function saveCategories(cats) {
  localStorage.setItem(CATS_KEY, JSON.stringify(cats, null, 2));
  _dispatch();
}

// ─── Products ─────────────────────────────────────────────────────────────────
export function getProducts() {
  try {
    const s = localStorage.getItem(PRODUCTS_KEY);
    if (s) return JSON.parse(s);
  } catch (_) {}
  return _defaultProducts;
}

export function saveProducts(products) {
  localStorage.setItem(PRODUCTS_KEY, JSON.stringify(products, null, 2));
  _dispatch();
}

// ─── Reset ────────────────────────────────────────────────────────────────────
export function resetAllDataToDefault() {
  localStorage.removeItem(PRODUCTS_KEY);
  localStorage.removeItem(COMPANY_KEY);
  localStorage.removeItem(CATS_KEY);
  _dispatch();
}

// ─── Backup / Import ──────────────────────────────────────────────────────────
export function exportBackupJSON() {
  return JSON.stringify({
    exportDate: new Date().toISOString(),
    company:    getCompanyConfig(),
    categories: getCategories(),
    products:   getProducts(),
  }, null, 2);
}

export function importBackupJSON(jsonStr) {
  try {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== "object")
      return { success: false, message: "Invalid JSON: root must be an object." };
    if (parsed.company && parsed.company.name) saveCompanyConfig(parsed.company);
    if (Array.isArray(parsed.categories))       saveCategories(parsed.categories);
    if (Array.isArray(parsed.products))         saveProducts(parsed.products);
    return { success: true, message: "Data imported successfully!" };
  } catch (err) {
    return { success: false, message: `JSON parse error: ${err.message}` };
  }
}

// ─── Custom event (replaces React state propagation) ──────────────────────────
function _dispatch() {
  window.dispatchEvent(new CustomEvent("gh-data-updated"));
}

// Cross-tab synchronization via localStorage storage event
window.addEventListener("storage", (e) => {
  if (e.key === PRODUCTS_KEY || e.key === COMPANY_KEY || e.key === CATS_KEY) {
    _dispatch();
  }
});
