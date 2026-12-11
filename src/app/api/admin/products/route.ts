import { NextResponse } from "next/server";
import {
  isLocalAdminAllowed,
  listLocalCategoryImages,
  listLocalProductImages,
  readCategoriesFromDiskOrBundle,
  readProductsFromDiskOrBundle,
  sanitizeProductPayload,
  slugify,
  writeProductsToDisk,
} from "@/lib/local-admin";
import { Product } from "@/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const writable = isLocalAdminAllowed(request);
  const [products, categories, localImages, localCategoryImages] = await Promise.all([
    readProductsFromDiskOrBundle(),
    readCategoriesFromDiskOrBundle(),
    listLocalProductImages(),
    listLocalCategoryImages(),
  ]);

  return NextResponse.json({
    writable,
    products,
    categories,
    localImages,
    localCategoryImages,
  });
}

export async function POST(request: Request) {
  if (!isLocalAdminAllowed(request)) {
    return NextResponse.json(
      {
        error:
          "Write operations are disabled when hosted. Run locally in offline development mode to edit src/data/products.json.",
      },
      { status: 403 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const [products, categories] = await Promise.all([
    readProductsFromDiskOrBundle(),
    readCategoriesFromDiskOrBundle(),
  ]);

  const validCategoryIds = new Set(categories.map((c) => c.id));
  const parsed = sanitizeProductPayload(body, validCategoryIds);
  if (parsed.error || !parsed.data) {
    return NextResponse.json(
      { error: parsed.error || "Invalid product data." },
      { status: 400 }
    );
  }

  const baseSlug = slugify(parsed.data.slug || parsed.data.name) || `product-${Date.now()}`;
  const existingIds = new Set(products.map((p) => p.id));
  const existingSlugs = new Set(products.map((p) => p.slug));

  let uniqueSlug = baseSlug;
  let counter = 2;
  while (existingSlugs.has(uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  let uniqueId = parsed.data.id || `prod-${uniqueSlug}`;
  counter = 2;
  while (existingIds.has(uniqueId)) {
    uniqueId = `prod-${uniqueSlug}-${counter++}`;
  }

  const newProduct: Product = {
    id: uniqueId,
    slug: uniqueSlug,
    name: parsed.data.name,
    categoryId: parsed.data.categoryId,
    brand: parsed.data.brand,
    description: parsed.data.description,
    features: parsed.data.features,
    image: parsed.data.image,
    unit: parsed.data.unit,
    availability: parsed.data.availability,
    featured: parsed.data.featured,
    ...(parsed.data.specifications
      ? { specifications: parsed.data.specifications }
      : {}),
  };

  const updatedProducts = [...products, newProduct];
  await writeProductsToDisk(updatedProducts);

  return NextResponse.json(
    { product: newProduct, products: updatedProducts },
    { status: 201 }
  );
}

export async function PUT(request: Request) {
  if (!isLocalAdminAllowed(request)) {
    return NextResponse.json(
      {
        error:
          "Write operations are disabled when hosted. Run locally in offline development mode to edit src/data/products.json.",
      },
      { status: 403 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) {
    return NextResponse.json({ error: "Product id is required." }, { status: 400 });
  }

  const [products, categories] = await Promise.all([
    readProductsFromDiskOrBundle(),
    readCategoriesFromDiskOrBundle(),
  ]);

  const index = products.findIndex((p) => p.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const validCategoryIds = new Set(categories.map((c) => c.id));
  const parsed = sanitizeProductPayload(body, validCategoryIds);
  if (parsed.error || !parsed.data) {
    return NextResponse.json(
      { error: parsed.error || "Invalid product data." },
      { status: 400 }
    );
  }

  const existing = products[index];
  const updatedProduct: Product = {
    id: existing.id,
    slug: parsed.data.slug ? slugify(parsed.data.slug) || existing.slug : existing.slug,
    name: parsed.data.name,
    categoryId: parsed.data.categoryId,
    brand: parsed.data.brand,
    description: parsed.data.description,
    features: parsed.data.features,
    image: parsed.data.image,
    unit: parsed.data.unit,
    availability: parsed.data.availability,
    featured: parsed.data.featured,
    ...(parsed.data.specifications
      ? { specifications: parsed.data.specifications }
      : {}),
    ...(existing.isDemoNotice !== undefined
      ? { isDemoNotice: existing.isDemoNotice }
      : {}),
  };

  const updatedProducts = [...products];
  updatedProducts[index] = updatedProduct;
  await writeProductsToDisk(updatedProducts);

  return NextResponse.json({
    product: updatedProduct,
    products: updatedProducts,
  });
}

export async function PATCH(request: Request) {
  if (!isLocalAdminAllowed(request)) {
    return NextResponse.json(
      {
        error:
          "Write operations are disabled when hosted. Run locally in offline development mode to edit src/data/products.json.",
      },
      { status: 403 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) {
    return NextResponse.json({ error: "Product id is required." }, { status: 400 });
  }

  const [products, categories] = await Promise.all([
    readProductsFromDiskOrBundle(),
    readCategoriesFromDiskOrBundle(),
  ]);

  const index = products.findIndex((p) => p.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const existing = products[index];
  const validCategoryIds = new Set(categories.map((c) => c.id));
  const merged = sanitizeProductPayload(
    {
      ...existing,
      ...body,
      id: existing.id,
    },
    validCategoryIds
  );

  if (merged.error || !merged.data) {
    return NextResponse.json(
      { error: merged.error || "Invalid product data." },
      { status: 400 }
    );
  }

  const updatedProduct: Product = {
    id: existing.id,
    slug: merged.data.slug ? slugify(merged.data.slug) || existing.slug : existing.slug,
    name: merged.data.name,
    categoryId: merged.data.categoryId,
    brand: merged.data.brand,
    description: merged.data.description,
    features: merged.data.features,
    image: merged.data.image,
    unit: merged.data.unit,
    availability: merged.data.availability,
    featured: merged.data.featured,
    ...(merged.data.specifications
      ? { specifications: merged.data.specifications }
      : {}),
    ...(existing.isDemoNotice !== undefined
      ? { isDemoNotice: existing.isDemoNotice }
      : {}),
  };

  const updatedProducts = [...products];
  updatedProducts[index] = updatedProduct;
  await writeProductsToDisk(updatedProducts);

  return NextResponse.json({
    product: updatedProduct,
    products: updatedProducts,
  });
}

export async function DELETE(request: Request) {
  if (!isLocalAdminAllowed(request)) {
    return NextResponse.json(
      {
        error:
          "Delete operations are disabled when hosted. Run locally in offline development mode to edit src/data/products.json.",
      },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  let id = searchParams.get("id")?.trim() || "";

  if (!id) {
    try {
      const body = (await request.json()) as Record<string, unknown>;
      if (typeof body.id === "string") id = body.id.trim();
    } catch {
      // ignore missing body
    }
  }

  if (!id) {
    return NextResponse.json({ error: "Product id is required." }, { status: 400 });
  }

  const products = await readProductsFromDiskOrBundle();
  const exists = products.some((p) => p.id === id);
  if (!exists) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  const updatedProducts = products.filter((p) => p.id !== id);
  await writeProductsToDisk(updatedProducts);

  return NextResponse.json({ deletedId: id, products: updatedProducts });
}
