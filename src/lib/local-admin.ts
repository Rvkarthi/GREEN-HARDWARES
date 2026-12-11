import fs from "node:fs/promises";
import path from "node:path";
import initialCategories from "@/data/categories.json";
import initialProducts from "@/data/products.json";
import { titleFromImagePath } from "@/lib/utils";
import { Product, ProductCategory } from "@/types";

const HOSTED_ENV_VARS = [
  "VERCEL",
  "VERCEL_ENV",
  "VERCEL_URL",
  "NETLIFY",
  "RENDER",
  "RAILWAY_ENVIRONMENT",
  "FLY_APP_NAME",
  "AWS_LAMBDA_FUNCTION_NAME",
  "HEROKU_APP_NAME",
];

export const PRODUCTS_JSON_PATH = path.join(
  process.cwd(),
  "src",
  "data",
  "products.json"
);
export const CATEGORIES_JSON_PATH = path.join(
  process.cwd(),
  "src",
  "data",
  "categories.json"
);
export const PRODUCT_IMAGES_DIR = path.join(
  process.cwd(),
  "public",
  "images",
  "products"
);
export const CATEGORY_IMAGES_DIR = path.join(
  process.cwd(),
  "public",
  "images",
  "categories"
);
export const DEFAULT_CATEGORY_IMAGE = "/images/category-default.svg";

export const CATEGORY_ICON_NAMES = [
  "DoorClosed",
  "Pipette",
  "Zap",
  "PaintBucket",
  "Layers",
  "Wrench",
  "Cpu",
  "Cog",
  "Droplet",
  "Building2",
  "ShieldCheck",
  "Hammer",
  "HardHat",
  "Sprout",
  "Sparkles",
] as const;

function isPrivateOrLocalHostname(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (h === "localhost" || h === "127.0.0.1" || h === "::1" || h === "[::1]") {
    return true;
  }
  if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(h)) return true;
  return false;
}

export function isLocalAdminAllowed(request: Request): boolean {
  if (HOSTED_ENV_VARS.some((key) => Boolean(process.env[key]))) {
    return false;
  }
  if (process.env.NODE_ENV !== "development") {
    return false;
  }

  const hostHeader =
    request.headers.get("x-forwarded-host") ||
    request.headers.get("host") ||
    "";
  const hostname = hostHeader.startsWith("[")
    ? hostHeader.slice(0, hostHeader.indexOf("]") + 1)
    : hostHeader.split(":")[0];

  return isPrivateOrLocalHostname(hostname);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export async function readCategoriesFromDiskOrBundle(): Promise<ProductCategory[]> {
  try {
    const raw = await fs.readFile(CATEGORIES_JSON_PATH, "utf8");
    return JSON.parse(raw) as ProductCategory[];
  } catch {
    return initialCategories as unknown as ProductCategory[];
  }
}

export async function readProductsFromDiskOrBundle(): Promise<Product[]> {
  try {
    const raw = await fs.readFile(PRODUCTS_JSON_PATH, "utf8");
    return JSON.parse(raw) as Product[];
  } catch {
    return initialProducts as unknown as Product[];
  }
}

export async function writeCategoriesToDisk(
  categories: ProductCategory[]
): Promise<void> {
  await fs.writeFile(
    CATEGORIES_JSON_PATH,
    `${JSON.stringify(categories, null, 2)}\n`,
    "utf8"
  );
}

export async function writeProductsToDisk(products: Product[]): Promise<void> {
  await fs.writeFile(
    PRODUCTS_JSON_PATH,
    `${JSON.stringify(products, null, 2)}\n`,
    "utf8"
  );
}

async function listImagesInDir(
  dirPath: string,
  urlPrefix: string
): Promise<string[]> {
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile())
      .map((entry) => `${urlPrefix}/${entry.name}`)
      .sort((a, b) => a.localeCompare(b));
  } catch {
    return [];
  }
}

export async function listLocalProductImages(): Promise<string[]> {
  return listImagesInDir(PRODUCT_IMAGES_DIR, "/images/products");
}

export async function listLocalCategoryImages(): Promise<string[]> {
  return listImagesInDir(CATEGORY_IMAGES_DIR, "/images/categories");
}

const VALID_ICON_SET = new Set<string>(CATEGORY_ICON_NAMES);

export function sanitizeCategoryPayload(
  body: Record<string, unknown>
): {
  error?: string;
  data?: Omit<ProductCategory, "id" | "slug"> & { id?: string; slug?: string };
} {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) return { error: "Category name is required." };

  const shortDescriptionRaw =
    typeof body.shortDescription === "string"
      ? body.shortDescription.trim()
      : "";
  const shortDescription =
    shortDescriptionRaw || `${name} supplies and hardware materials.`;

  const detailedDescriptionRaw =
    typeof body.detailedDescription === "string"
      ? body.detailedDescription.trim()
      : "";
  const detailedDescription = detailedDescriptionRaw || shortDescription;

  const iconNameRaw =
    typeof body.iconName === "string" ? body.iconName.trim() : "";
  const iconName = VALID_ICON_SET.has(iconNameRaw) ? iconNameRaw : "Wrench";

  const imageRaw = typeof body.image === "string" ? body.image.trim() : "";
  const image = imageRaw || DEFAULT_CATEGORY_IMAGE;

  let popularBrands: string[] = [];
  if (Array.isArray(body.popularBrands)) {
    popularBrands = body.popularBrands
      .map((b) => (typeof b === "string" ? b.trim() : ""))
      .filter(Boolean);
  } else if (typeof body.popularBrands === "string") {
    popularBrands = body.popularBrands
      .split(",")
      .map((b) => b.trim())
      .filter(Boolean);
  }

  let featuredOrder: number | undefined;
  if (
    typeof body.featuredOrder === "number" &&
    Number.isFinite(body.featuredOrder) &&
    body.featuredOrder >= 1
  ) {
    featuredOrder = Math.round(body.featuredOrder);
  } else if (
    typeof body.featuredOrder === "string" &&
    body.featuredOrder.trim()
  ) {
    const parsed = Number(body.featuredOrder.trim());
    if (Number.isFinite(parsed) && parsed >= 1) {
      featuredOrder = Math.round(parsed);
    }
  }

  return {
    data: {
      id: typeof body.id === "string" ? body.id.trim() : undefined,
      slug: typeof body.slug === "string" ? body.slug.trim() : undefined,
      name,
      shortDescription,
      detailedDescription,
      iconName,
      image,
      popularBrands,
      ...(featuredOrder !== undefined ? { featuredOrder } : {}),
    },
  };
}

export function sanitizeProductPayload(
  body: Record<string, unknown>,
  validCategoryIds: Set<string>
): { error?: string; data?: Omit<Product, "id" | "slug"> & { id?: string; slug?: string } } {
  const image = typeof body.image === "string" ? body.image.trim() : "";
  const rawName = typeof body.name === "string" ? body.name.trim() : "";
  const name = rawName || (image ? titleFromImagePath(image) : "");
  const categoryId =
    typeof body.categoryId === "string" ? body.categoryId.trim() : "";
  const brandRaw = typeof body.brand === "string" ? body.brand.trim() : "";
  const descriptionRaw =
    typeof body.description === "string" ? body.description.trim() : "";
  const unitRaw = typeof body.unit === "string" ? body.unit.trim() : "";
  const availability =
    typeof body.availability === "string" && body.availability.trim()
      ? body.availability.trim()
      : "in_stock";
  const featured = Boolean(body.featured);

  if (!image) return { error: "Product image is required." };
  if (!name) return { error: "Product name is required." };
  if (!categoryId || !validCategoryIds.has(categoryId)) {
    return { error: "Please select a valid category." };
  }

  const brand = brandRaw || "Standard";
  const unit = unitRaw || "1 Piece";
  const description =
    descriptionRaw || `${name} — genuine hardware supply available at Green Hardwares.`;

  const features = Array.isArray(body.features)
    ? body.features
        .map((f) => (typeof f === "string" ? f.trim() : ""))
        .filter(Boolean)
    : [];

  const specifications: Record<string, string> = {};
  if (
    body.specifications &&
    typeof body.specifications === "object" &&
    !Array.isArray(body.specifications)
  ) {
    for (const [k, v] of Object.entries(
      body.specifications as Record<string, unknown>
    )) {
      const key = k.trim();
      const val = typeof v === "string" ? v.trim() : "";
      if (key && val) {
        specifications[key] = val;
      }
    }
  }

  return {
    data: {
      id: typeof body.id === "string" ? body.id.trim() : undefined,
      slug: typeof body.slug === "string" ? body.slug.trim() : undefined,
      name,
      categoryId,
      brand,
      description,
      features,
      image,
      unit,
      availability,
      featured,
      ...(Object.keys(specifications).length > 0 ? { specifications } : {}),
    },
  };
}
