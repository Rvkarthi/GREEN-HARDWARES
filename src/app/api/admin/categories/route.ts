import { NextResponse } from "next/server";
import {
  isLocalAdminAllowed,
  listLocalCategoryImages,
  readCategoriesFromDiskOrBundle,
  readProductsFromDiskOrBundle,
  sanitizeCategoryPayload,
  slugify,
  writeCategoriesToDisk,
  writeProductsToDisk,
} from "@/lib/local-admin";
import { ProductCategory } from "@/types";

export const dynamic = "force-dynamic";

const READ_ONLY_MSG =
  "Write operations are disabled when hosted. Run locally in offline development mode to edit src/data/categories.json.";

export async function GET(request: Request) {
  const writable = isLocalAdminAllowed(request);
  const [categories, localCategoryImages] = await Promise.all([
    readCategoriesFromDiskOrBundle(),
    listLocalCategoryImages(),
  ]);

  return NextResponse.json({
    writable,
    categories,
    localCategoryImages,
  });
}

export async function POST(request: Request) {
  if (!isLocalAdminAllowed(request)) {
    return NextResponse.json({ error: READ_ONLY_MSG }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = sanitizeCategoryPayload(body);
  if (parsed.error || !parsed.data) {
    return NextResponse.json(
      { error: parsed.error || "Invalid category data." },
      { status: 400 }
    );
  }

  const categories = await readCategoriesFromDiskOrBundle();
  const existingIds = new Set(categories.map((c) => c.id));
  const existingSlugs = new Set(categories.map((c) => c.slug));

  const baseId = slugify(parsed.data.id || parsed.data.name) || `category-${Date.now()}`;
  let uniqueId = baseId;
  let counter = 2;
  while (existingIds.has(uniqueId)) {
    uniqueId = `${baseId}-${counter++}`;
  }

  const baseSlug = slugify(parsed.data.slug || parsed.data.name) || uniqueId;
  let uniqueSlug = baseSlug;
  counter = 2;
  while (existingSlugs.has(uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter++}`;
  }

  const maxOrder = categories.reduce(
    (max, c) => Math.max(max, c.featuredOrder ?? 0),
    0
  );

  const newCategory: ProductCategory = {
    id: uniqueId,
    slug: uniqueSlug,
    name: parsed.data.name,
    shortDescription: parsed.data.shortDescription,
    detailedDescription: parsed.data.detailedDescription,
    iconName: parsed.data.iconName,
    image: parsed.data.image,
    popularBrands: parsed.data.popularBrands,
    featuredOrder: parsed.data.featuredOrder ?? maxOrder + 1,
  };

  const updatedCategories = [...categories, newCategory];
  await writeCategoriesToDisk(updatedCategories);

  return NextResponse.json(
    { category: newCategory, categories: updatedCategories },
    { status: 201 }
  );
}

export async function PUT(request: Request) {
  if (!isLocalAdminAllowed(request)) {
    return NextResponse.json({ error: READ_ONLY_MSG }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) {
    return NextResponse.json({ error: "Category id is required." }, { status: 400 });
  }

  const categories = await readCategoriesFromDiskOrBundle();
  const index = categories.findIndex((c) => c.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }

  const parsed = sanitizeCategoryPayload(body);
  if (parsed.error || !parsed.data) {
    return NextResponse.json(
      { error: parsed.error || "Invalid category data." },
      { status: 400 }
    );
  }

  const existing = categories[index];
  const updatedCategory: ProductCategory = {
    id: existing.id,
    slug: parsed.data.slug
      ? slugify(parsed.data.slug) || existing.slug
      : existing.slug,
    name: parsed.data.name,
    shortDescription: parsed.data.shortDescription,
    detailedDescription: parsed.data.detailedDescription,
    iconName: parsed.data.iconName,
    image: parsed.data.image,
    popularBrands: parsed.data.popularBrands,
    featuredOrder: parsed.data.featuredOrder ?? existing.featuredOrder ?? index + 1,
  };

  const updatedCategories = [...categories];
  updatedCategories[index] = updatedCategory;
  await writeCategoriesToDisk(updatedCategories);

  return NextResponse.json({
    category: updatedCategory,
    categories: updatedCategories,
  });
}

export async function PATCH(request: Request) {
  if (!isLocalAdminAllowed(request)) {
    return NextResponse.json({ error: READ_ONLY_MSG }, { status: 403 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const categories = await readCategoriesFromDiskOrBundle();

  if (body.action === "reorder" && Array.isArray(body.orderedIds)) {
    const orderMap = new Map<string, number>();
    body.orderedIds.forEach((cid, idx) => {
      if (typeof cid === "string") {
        orderMap.set(cid, idx + 1);
      }
    });

    const updatedCategories = categories
      .map((cat, idx) => ({
        ...cat,
        featuredOrder: orderMap.get(cat.id) ?? cat.featuredOrder ?? idx + 1,
      }))
      .sort((a, b) => (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999));

    await writeCategoriesToDisk(updatedCategories);
    return NextResponse.json({ categories: updatedCategories });
  }

  const id = typeof body.id === "string" ? body.id.trim() : "";
  if (!id) {
    return NextResponse.json({ error: "Category id is required." }, { status: 400 });
  }

  const index = categories.findIndex((c) => c.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }

  const existing = categories[index];
  const merged = sanitizeCategoryPayload({
    ...existing,
    ...body,
    id: existing.id,
  });
  if (merged.error || !merged.data) {
    return NextResponse.json(
      { error: merged.error || "Invalid category data." },
      { status: 400 }
    );
  }

  const updatedCategory: ProductCategory = {
    id: existing.id,
    slug: merged.data.slug
      ? slugify(merged.data.slug) || existing.slug
      : existing.slug,
    name: merged.data.name,
    shortDescription: merged.data.shortDescription,
    detailedDescription: merged.data.detailedDescription,
    iconName: merged.data.iconName,
    image: merged.data.image,
    popularBrands: merged.data.popularBrands,
    featuredOrder: merged.data.featuredOrder ?? existing.featuredOrder ?? index + 1,
  };

  const updatedCategories = [...categories];
  updatedCategories[index] = updatedCategory;
  await writeCategoriesToDisk(updatedCategories);

  return NextResponse.json({
    category: updatedCategory,
    categories: updatedCategories,
  });
}

export async function DELETE(request: Request) {
  if (!isLocalAdminAllowed(request)) {
    return NextResponse.json(
      {
        error:
          "Delete operations are disabled when hosted. Run locally in offline development mode to edit src/data/categories.json.",
      },
      { status: 403 }
    );
  }

  const { searchParams } = new URL(request.url);
  let id = searchParams.get("id")?.trim() || "";
  let reassignTo = searchParams.get("reassignTo")?.trim() || "";
  let deleteProducts = searchParams.get("deleteProducts") === "true";

  if (!id) {
    try {
      const body = (await request.json()) as Record<string, unknown>;
      if (typeof body.id === "string") id = body.id.trim();
      if (typeof body.reassignTo === "string") reassignTo = body.reassignTo.trim();
      if (typeof body.deleteProducts === "boolean") {
        deleteProducts = body.deleteProducts;
      }
    } catch {
      // ignore missing body
    }
  }

  if (!id) {
    return NextResponse.json({ error: "Category id is required." }, { status: 400 });
  }

  const [categories, products] = await Promise.all([
    readCategoriesFromDiskOrBundle(),
    readProductsFromDiskOrBundle(),
  ]);

  const exists = categories.some((c) => c.id === id);
  if (!exists) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }

  const assignedProducts = products.filter((p) => p.categoryId === id);
  let updatedProducts = products;

  if (assignedProducts.length > 0) {
    if (reassignTo) {
      if (reassignTo === id || !categories.some((c) => c.id === reassignTo)) {
        return NextResponse.json(
          { error: "Please select a valid target category to move products to." },
          { status: 400 }
        );
      }
      updatedProducts = products.map((p) =>
        p.categoryId === id ? { ...p, categoryId: reassignTo } : p
      );
      await writeProductsToDisk(updatedProducts);
    } else if (deleteProducts) {
      updatedProducts = products.filter((p) => p.categoryId !== id);
      await writeProductsToDisk(updatedProducts);
    } else {
      return NextResponse.json(
        {
          error: `Category still has ${assignedProducts.length} product(s). Choose a category to move them to or delete them.`,
          productCount: assignedProducts.length,
        },
        { status: 409 }
      );
    }
  }

  const updatedCategories = categories.filter((c) => c.id !== id);
  await writeCategoriesToDisk(updatedCategories);

  return NextResponse.json({
    deletedId: id,
    categories: updatedCategories,
    products: updatedProducts,
  });
}
