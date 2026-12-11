import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import {
  CATEGORY_IMAGES_DIR,
  isLocalAdminAllowed,
  listLocalCategoryImages,
  listLocalProductImages,
  PRODUCT_IMAGES_DIR,
  slugify,
} from "@/lib/local-admin";

export const dynamic = "force-dynamic";

const ALLOWED_EXTENSIONS = new Map<string, string>([
  ["image/png", ".png"],
  ["image/jpeg", ".jpg"],
  ["image/jpg", ".jpg"],
  ["image/webp", ".webp"],
  ["image/avif", ".avif"],
]);

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  if (!isLocalAdminAllowed(request)) {
    return NextResponse.json(
      {
        error:
          "Image uploads are disabled when hosted. Run locally in offline development mode to save images to public/images/products/.",
      },
      { status: 403 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid multipart form data." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  const productNameRaw = formData.get("productName");
  const folderRaw = formData.get("folder");
  const folder = folderRaw === "categories" ? "categories" : "products";
  const targetDir =
    folder === "categories" ? CATEGORY_IMAGES_DIR : PRODUCT_IMAGES_DIR;
  const publicPrefix =
    folder === "categories" ? "/images/categories" : "/images/products";

  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Image file is required." },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json(
      { error: "Image must be between 1 byte and 5 MB." },
      { status: 400 }
    );
  }

  const extFromMime = ALLOWED_EXTENSIONS.get(file.type.toLowerCase());
  const originalExt = path.extname(file.name).toLowerCase();
  const validOriginalExt = [".png", ".jpg", ".jpeg", ".webp", ".avif"].includes(
    originalExt
  )
    ? originalExt === ".jpeg"
      ? ".jpg"
      : originalExt
    : undefined;

  const ext = extFromMime || validOriginalExt;
  if (!ext) {
    return NextResponse.json(
      {
        error:
          "Unsupported image format. Please upload PNG, JPG, WEBP, or AVIF.",
      },
      { status: 400 }
    );
  }

  const baseInput =
    typeof productNameRaw === "string" && productNameRaw.trim()
      ? productNameRaw.trim()
      : path.basename(file.name, path.extname(file.name));

  const safeBase = slugify(baseInput) || (folder === "categories" ? "category-image" : "product-image");
  const fileName = `${safeBase}-${Date.now()}${ext}`;
  const targetPath = path.join(targetDir, fileName);

  await fs.mkdir(targetDir, { recursive: true });
  const arrayBuffer = await file.arrayBuffer();
  await fs.writeFile(targetPath, Buffer.from(arrayBuffer));

  const [localImages, localCategoryImages] = await Promise.all([
    listLocalProductImages(),
    listLocalCategoryImages(),
  ]);

  return NextResponse.json(
    {
      imagePath: `${publicPrefix}/${fileName}`,
      fileName,
      localImages,
      localCategoryImages,
    },
    { status: 201 }
  );
}
