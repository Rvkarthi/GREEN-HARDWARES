import initialCompany from "@/data/company.json";
import initialCategories from "@/data/categories.json";
import initialProducts from "@/data/products.json";
import { CompanyConfig, ProductCategory, Product } from "@/types";

export const defaultCompany: CompanyConfig = initialCompany as unknown as CompanyConfig;
export const defaultCategories: ProductCategory[] = initialCategories as unknown as ProductCategory[];
export const defaultProducts: Product[] = initialProducts as unknown as Product[];

const PRODUCTS_STORAGE_KEY = "green_hardwares_products_v2";
const COMPANY_STORAGE_KEY = "green_hardwares_company_v1";
const CATEGORIES_STORAGE_KEY = "green_hardwares_categories_v1";

export function getCompanyConfig(): CompanyConfig {
  if (typeof window === "undefined") {
    return defaultCompany;
  }
  try {
    const stored = localStorage.getItem(COMPANY_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error("Error reading company from localStorage", e);
  }
  return defaultCompany;
}

export function saveCompanyConfig(config: CompanyConfig): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(COMPANY_STORAGE_KEY, JSON.stringify(config, null, 2));
  window.dispatchEvent(new Event("gh-data-updated"));
}

export function getCategories(): ProductCategory[] {
  if (typeof window === "undefined") {
    return defaultCategories;
  }
  try {
    const stored = localStorage.getItem(CATEGORIES_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error("Error reading categories from localStorage", e);
  }
  return defaultCategories;
}

export function saveCategories(categories: ProductCategory[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(CATEGORIES_STORAGE_KEY, JSON.stringify(categories, null, 2));
  window.dispatchEvent(new Event("gh-data-updated"));
}

export function getProducts(): Product[] {
  if (typeof window === "undefined") {
    return defaultProducts;
  }
  try {
    const stored = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error("Error reading products from localStorage", e);
  }
  return defaultProducts;
}

export function saveProducts(products: Product[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products, null, 2));
  window.dispatchEvent(new Event("gh-data-updated"));
}

export function resetAllDataToDefault(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(PRODUCTS_STORAGE_KEY);
  localStorage.removeItem(COMPANY_STORAGE_KEY);
  localStorage.removeItem(CATEGORIES_STORAGE_KEY);
  window.dispatchEvent(new Event("gh-data-updated"));
}

export function exportBackupJSON(): string {
  const data = {
    exportDate: new Date().toISOString(),
    company: getCompanyConfig(),
    categories: getCategories(),
    products: getProducts(),
  };
  return JSON.stringify(data, null, 2);
}

export function importBackupJSON(jsonStr: string): { success: boolean; message: string } {
  try {
    const parsed = JSON.parse(jsonStr);
    if (!parsed || typeof parsed !== "object") {
      return { success: false, message: "Invalid JSON format: Root must be an object." };
    }
    if (parsed.company && parsed.company.name) {
      saveCompanyConfig(parsed.company);
    }
    if (Array.isArray(parsed.categories)) {
      saveCategories(parsed.categories);
    }
    if (Array.isArray(parsed.products)) {
      saveProducts(parsed.products);
    }
    return { success: true, message: "Data imported and applied successfully!" };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    return { success: false, message: `JSON parse error: ${msg}` };
  }
}
