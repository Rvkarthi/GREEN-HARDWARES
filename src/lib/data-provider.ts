import initialCompany from "@/data/company.json";
import initialCategories from "@/data/categories.json";
import initialProducts from "@/data/products.json";
import { CompanyConfig, ProductCategory, Product } from "@/types";

// The files in src/data/ (company.json, categories.json, products.json) are the
// single source of truth for store content. Edit those JSON files directly to
// change values — there is no admin panel or localStorage override layer.

export const defaultCompany: CompanyConfig = initialCompany as unknown as CompanyConfig;
export const defaultCategories: ProductCategory[] = initialCategories as unknown as ProductCategory[];
export const defaultProducts: Product[] = initialProducts as unknown as Product[];

export function getCompanyConfig(): CompanyConfig {
  return defaultCompany;
}

export function getCategories(): ProductCategory[] {
  return defaultCategories;
}

export function getProducts(): Product[] {
  return defaultProducts;
}
