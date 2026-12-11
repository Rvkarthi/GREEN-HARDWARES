"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Plus,
  Pencil,
  Trash2,
  Search,
  Upload,
  FolderOpen,
  FolderPlus,
  Download,
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Lock,
  HardDrive,
  Star,
  X,
  Package,
  Layers,
  ImageIcon,
  ExternalLink,
  Copy,
  Sparkles,
  DoorClosed,
  Pipette,
  Zap,
  PaintBucket,
  Wrench,
  Cpu,
  Cog,
  Droplet,
  Building2,
  ShieldCheck,
  Hammer,
  HardHat,
  Sprout,
} from "lucide-react";
import { Product, ProductCategory } from "@/types";
import { defaultCategories, defaultProducts } from "@/lib/data-provider";
import { titleFromImagePath } from "@/lib/utils";

interface SpecRow {
  key: string;
  value: string;
}

interface ProductFormState {
  id?: string;
  slug?: string;
  name: string;
  categoryId: string;
  brand: string;
  unit: string;
  availability: string;
  featured: boolean;
  image: string;
  description: string;
  features: string[];
  specifications: SpecRow[];
}

interface CategoryFormState {
  id?: string;
  slug?: string;
  name: string;
  shortDescription: string;
  detailedDescription: string;
  iconName: string;
  image: string;
  popularBrandsText: string;
  featuredOrder: string;
}

const AVAILABILITY_LABELS: Record<string, string> = {
  in_stock: "In Stock",
  available_on_order: "Available on Order",
  enquire_only: "Enquire Only",
};

const CATEGORY_ICON_OPTIONS: {
  name: string;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}[] = [
  { name: "DoorClosed", label: "Doors", Icon: DoorClosed },
  { name: "Pipette", label: "Pipes", Icon: Pipette },
  { name: "Zap", label: "Electrical", Icon: Zap },
  { name: "PaintBucket", label: "Paints", Icon: PaintBucket },
  { name: "Layers", label: "Tanks", Icon: Layers },
  { name: "Wrench", label: "Hardware", Icon: Wrench },
  { name: "Cpu", label: "Motors", Icon: Cpu },
  { name: "Cog", label: "Machinery", Icon: Cog },
  { name: "Droplet", label: "Sanitary", Icon: Droplet },
  { name: "Building2", label: "Building", Icon: Building2 },
  { name: "ShieldCheck", label: "Utility", Icon: ShieldCheck },
  { name: "Hammer", label: "Tools", Icon: Hammer },
  { name: "HardHat", label: "Safety", Icon: HardHat },
  { name: "Sprout", label: "Agri", Icon: Sprout },
  { name: "Sparkles", label: "Sealants", Icon: Sparkles },
];

const ICON_BY_NAME: Record<
  string,
  React.ComponentType<{ className?: string }>
> = Object.fromEntries(
  CATEGORY_ICON_OPTIONS.map((item) => [item.name, item.Icon])
);

function emptyProductForm(defaultCategoryId: string): ProductFormState {
  return {
    name: "",
    categoryId: defaultCategoryId,
    brand: "",
    unit: "",
    availability: "in_stock",
    featured: false,
    image: "",
    description: "",
    features: [""],
    specifications: [{ key: "", value: "" }],
  };
}

function productToForm(
  product: Product,
  options?: { asCopy?: boolean }
): ProductFormState {
  const specEntries = product.specifications
    ? Object.entries(product.specifications)
        .filter(([, v]) => Boolean(v))
        .map(([key, value]) => ({ key, value: value || "" }))
    : [];

  return {
    id: options?.asCopy ? undefined : product.id,
    slug: options?.asCopy ? undefined : product.slug,
    name: options?.asCopy ? `${product.name} (Copy)` : product.name,
    categoryId: product.categoryId,
    brand: product.brand,
    unit: product.unit,
    availability: product.availability || "in_stock",
    featured: Boolean(product.featured),
    image: product.image,
    description: product.description,
    features:
      product.features && product.features.length > 0
        ? [...product.features]
        : [""],
    specifications:
      specEntries.length > 0 ? specEntries : [{ key: "", value: "" }],
  };
}

function emptyCategoryForm(nextOrder: number): CategoryFormState {
  return {
    name: "",
    shortDescription: "",
    detailedDescription: "",
    iconName: "Wrench",
    image: "",
    popularBrandsText: "",
    featuredOrder: String(nextOrder),
  };
}

function categoryToForm(category: ProductCategory): CategoryFormState {
  return {
    id: category.id,
    slug: category.slug,
    name: category.name,
    shortDescription: category.shortDescription,
    detailedDescription: category.detailedDescription,
    iconName: category.iconName || "Wrench",
    image: category.image || "",
    popularBrandsText: (category.popularBrands || []).join(", "),
    featuredOrder:
      category.featuredOrder !== undefined ? String(category.featuredOrder) : "",
  };
}

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [categories, setCategories] =
    useState<ProductCategory[]>(defaultCategories);
  const [localImages, setLocalImages] = useState<string[]>([]);
  const [localCategoryImages, setLocalCategoryImages] = useState<string[]>([]);
  const [writable, setWritable] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Product modal state
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [formState, setFormState] = useState<ProductFormState>(() =>
    emptyProductForm(defaultCategories[0]?.id || "paints")
  );
  const [isNameAutoFilled, setIsNameAutoFilled] = useState<boolean>(true);
  const [formError, setFormError] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isDraggingImage, setIsDraggingImage] = useState<boolean>(false);
  const [imgPreviewError, setImgPreviewError] = useState<boolean>(false);

  // Quick inline category creation inside Product modal
  const [showInlineCatCreator, setShowInlineCatCreator] =
    useState<boolean>(false);
  const [inlineCatName, setInlineCatName] = useState<string>("");
  const [isCreatingInlineCat, setIsCreatingInlineCat] =
    useState<boolean>(false);

  // Product delete modal
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Category modal state
  const [isCategoryFormOpen, setIsCategoryFormOpen] = useState<boolean>(false);
  const [categoryFormState, setCategoryFormState] =
    useState<CategoryFormState>(() =>
      emptyCategoryForm(defaultCategories.length + 1)
    );
  const [categoryFormError, setCategoryFormError] = useState<string>("");
  const [isSavingCategory, setIsSavingCategory] = useState<boolean>(false);
  const [isUploadingCategoryImg, setIsUploadingCategoryImg] =
    useState<boolean>(false);
  const [catImgPreviewError, setCatImgPreviewError] = useState<boolean>(false);

  // Category delete modal state
  const [deleteCategoryTarget, setDeleteCategoryTarget] =
    useState<ProductCategory | null>(null);
  const [categoryDeleteMode, setCategoryDeleteMode] = useState<
    "reassign" | "delete_products"
  >("reassign");
  const [reassignCategoryId, setReassignCategoryId] = useState<string>("");
  const [isDeletingCategory, setIsDeletingCategory] = useState<boolean>(false);

  // Inline product row mutation tracker
  const [updatingProductId, setUpdatingProductId] = useState<string | null>(
    null
  );

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const categoryFileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    let active = true;
    async function loadAdminState() {
      try {
        const res = await fetch("/api/admin/products", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed to load catalogue");
        const data = await res.json();
        if (!active) return;
        setWritable(Boolean(data.writable));
        if (Array.isArray(data.products)) setProducts(data.products);
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (Array.isArray(data.localImages)) setLocalImages(data.localImages);
        if (Array.isArray(data.localCategoryImages)) {
          setLocalCategoryImages(data.localCategoryImages);
        }
      } catch {
        if (active) {
          setWritable(false);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    loadAdminState();
    return () => {
      active = false;
    };
  }, []);

  const sortedCategories = useMemo(
    () =>
      [...categories].sort(
        (a, b) => (a.featuredOrder ?? 999) - (b.featuredOrder ?? 999)
      ),
    [categories]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of categories) counts[c.id] = 0;
    for (const p of products) {
      counts[p.categoryId] = (counts[p.categoryId] || 0) + 1;
    }
    return counts;
  }, [categories, products]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) || null,
    [categories, selectedCategoryId]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat =
        selectedCategoryId === "all" || p.categoryId === selectedCategoryId;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.unit.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, selectedCategoryId, searchQuery]);

  const groupedByCategory = useMemo(() => {
    if (selectedCategoryId !== "all") {
      const cat = categories.find((c) => c.id === selectedCategoryId);
      return cat ? [{ category: cat, items: filteredProducts }] : [];
    }
    return sortedCategories
      .map((category) => ({
        category,
        items: filteredProducts.filter((p) => p.categoryId === category.id),
      }))
      .filter((group) => group.items.length > 0 || !searchQuery.trim());
  }, [
    categories,
    sortedCategories,
    filteredProducts,
    selectedCategoryId,
    searchQuery,
  ]);

  const selectedFormCategory = useMemo(
    () => categories.find((c) => c.id === formState.categoryId),
    [categories, formState.categoryId]
  );

  const applyDefaultTitleFromImage = (
    sourceForTitle: string,
    imagePath: string,
    force = false
  ) => {
    const derived = titleFromImagePath(sourceForTitle);
    setFormState((prev) => {
      const shouldFillName = force || !prev.name.trim() || isNameAutoFilled;
      const nextName = shouldFillName && derived ? derived : prev.name;

      let nextBrand = prev.brand;
      if (!prev.brand.trim() && derived) {
        const cat = categories.find((c) => c.id === prev.categoryId);
        const matchedBrand = cat?.popularBrands?.find((b) =>
          derived.toLowerCase().includes(b.toLowerCase())
        );
        if (matchedBrand) {
          nextBrand = matchedBrand;
        }
      }

      return {
        ...prev,
        image: imagePath,
        name: nextName,
        brand: nextBrand,
      };
    });
    if (force || !formState.name.trim() || isNameAutoFilled) {
      if (derived) setIsNameAutoFilled(true);
    }
  };

  // Product modal openers
  const openCreateModal = (categoryIdOverride?: string) => {
    if (!writable) return;
    const targetCategory =
      categoryIdOverride ||
      (selectedCategoryId !== "all"
        ? selectedCategoryId
        : sortedCategories[0]?.id || "paints");
    setFormState(emptyProductForm(targetCategory));
    setIsNameAutoFilled(true);
    setShowInlineCatCreator(false);
    setInlineCatName("");
    setFormError("");
    setImgPreviewError(false);
    setIsFormOpen(true);
  };

  const openEditModal = (product: Product) => {
    if (!writable) return;
    setFormState(productToForm(product));
    setIsNameAutoFilled(false);
    setShowInlineCatCreator(false);
    setInlineCatName("");
    setFormError("");
    setImgPreviewError(false);
    setIsFormOpen(true);
  };

  const openDuplicateModal = (product: Product) => {
    if (!writable) return;
    setFormState(productToForm(product, { asCopy: true }));
    setIsNameAutoFilled(false);
    setShowInlineCatCreator(false);
    setInlineCatName("");
    setFormError("");
    setImgPreviewError(false);
    setIsFormOpen(true);
  };

  // Upload product image (via file input or drag-and-drop)
  const uploadProductImageFile = async (file: File) => {
    if (!file || !writable) return;

    setIsUploading(true);
    setFormError("");

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "products");
      if (formState.name.trim() && !isNameAutoFilled) {
        fd.append("productName", formState.name.trim());
      }

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Image upload failed.");
      }

      applyDefaultTitleFromImage(file.name, data.imagePath);
      setImgPreviewError(false);
      if (Array.isArray(data.localImages)) {
        setLocalImages(data.localImages);
      }
      showToast("success", `Saved image to public${data.imagePath}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to upload image.";
      setFormError(message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadProductImageFile(file);
    }
  };

  const handleDropProductImage = async (
    e: React.DragEvent<HTMLDivElement>
  ) => {
    e.preventDefault();
    setIsDraggingImage(false);
    if (!writable || isUploading) return;
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await uploadProductImageFile(file);
    }
  };

  const handleCreateInlineCategory = async () => {
    const trimmed = inlineCatName.trim();
    if (!trimmed || !writable) return;
    setIsCreatingInlineCat(true);
    setFormError("");

    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to create category.");
      }
      if (Array.isArray(data.categories)) {
        setCategories(data.categories);
      }
      if (data.category?.id) {
        setFormState((prev) => ({ ...prev, categoryId: data.category.id }));
      }
      setInlineCatName("");
      setShowInlineCatCreator(false);
      showToast("success", `Created category "${trimmed}"`);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create category."
      );
    } finally {
      setIsCreatingInlineCat(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!writable) return;

    setIsSaving(true);
    setFormError("");

    const specifications: Record<string, string> = {};
    for (const row of formState.specifications) {
      if (row.key.trim() && row.value.trim()) {
        specifications[row.key.trim()] = row.value.trim();
      }
    }

    const effectiveName =
      formState.name.trim() ||
      (formState.image.trim() ? titleFromImagePath(formState.image.trim()) : "");

    const payload = {
      id: formState.id,
      slug: formState.slug,
      name: effectiveName,
      categoryId: formState.categoryId,
      brand: formState.brand.trim(),
      unit: formState.unit.trim(),
      availability: formState.availability,
      featured: formState.featured,
      image: formState.image.trim(),
      description: formState.description.trim(),
      features: formState.features.map((f) => f.trim()).filter(Boolean),
      specifications,
    };

    try {
      const isEdit = Boolean(formState.id);
      const res = await fetch("/api/admin/products", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save product.");
      }

      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
      setIsFormOpen(false);
      showToast(
        "success",
        isEdit
          ? `Updated "${data.product?.name || effectiveName}" in src/data/products.json`
          : `Added "${data.product?.name || effectiveName}" to src/data/products.json`
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to save product."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Inline quick patch for product row (featured, availability, categoryId)
  const handleQuickPatchProduct = async (
    productId: string,
    patch: Partial<Pick<Product, "featured" | "availability" | "categoryId">>,
    successMessage: string
  ) => {
    if (!writable) return;
    setUpdatingProductId(productId);
    try {
      const res = await fetch("/api/admin/products", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: productId, ...patch }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update product.");
      }
      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
      showToast("success", successMessage);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to update product."
      );
    } finally {
      setUpdatingProductId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !writable) return;
    setIsDeleting(true);

    try {
      const res = await fetch(
        `/api/admin/products?id=${encodeURIComponent(deleteTarget.id)}`,
        { method: "DELETE" }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete product.");
      }

      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
      showToast(
        "success",
        `Deleted "${deleteTarget.name}" from src/data/products.json`
      );
      setDeleteTarget(null);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to delete product."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // Category CRUD handlers
  const openCreateCategoryModal = () => {
    if (!writable) return;
    const maxOrder = categories.reduce(
      (max, c) => Math.max(max, c.featuredOrder ?? 0),
      0
    );
    setCategoryFormState(emptyCategoryForm(maxOrder + 1));
    setCategoryFormError("");
    setCatImgPreviewError(false);
    setIsCategoryFormOpen(true);
  };

  const openEditCategoryModal = (category: ProductCategory) => {
    if (!writable) return;
    setCategoryFormState(categoryToForm(category));
    setCategoryFormError("");
    setCatImgPreviewError(false);
    setIsCategoryFormOpen(true);
  };

  const openDeleteCategoryModal = (category: ProductCategory) => {
    if (!writable) return;
    const otherCategories = sortedCategories.filter(
      (c) => c.id !== category.id
    );
    setReassignCategoryId(otherCategories[0]?.id || "");
    setCategoryDeleteMode(
      otherCategories.length > 0 ? "reassign" : "delete_products"
    );
    setDeleteCategoryTarget(category);
  };

  const handleCategoryImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !writable) return;

    setIsUploadingCategoryImg(true);
    setCategoryFormError("");

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "categories");
      if (categoryFormState.name.trim()) {
        fd.append("productName", categoryFormState.name.trim());
      }

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Category image upload failed.");
      }

      setCategoryFormState((prev) => ({
        ...prev,
        image: data.imagePath,
        name: prev.name.trim() ? prev.name : titleFromImagePath(file.name),
      }));
      setCatImgPreviewError(false);
      if (Array.isArray(data.localCategoryImages)) {
        setLocalCategoryImages(data.localCategoryImages);
      }
      showToast("success", `Saved category image to public${data.imagePath}`);
    } catch (err) {
      setCategoryFormError(
        err instanceof Error ? err.message : "Failed to upload category image."
      );
    } finally {
      setIsUploadingCategoryImg(false);
      if (categoryFileInputRef.current) {
        categoryFileInputRef.current.value = "";
      }
    }
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!writable) return;

    setIsSavingCategory(true);
    setCategoryFormError("");

    const popularBrands = categoryFormState.popularBrandsText
      .split(",")
      .map((b) => b.trim())
      .filter(Boolean);

    const payload = {
      id: categoryFormState.id,
      slug: categoryFormState.slug,
      name: categoryFormState.name.trim(),
      shortDescription: categoryFormState.shortDescription.trim(),
      detailedDescription: categoryFormState.detailedDescription.trim(),
      iconName: categoryFormState.iconName,
      image: categoryFormState.image.trim(),
      popularBrands,
      featuredOrder: categoryFormState.featuredOrder
        ? Number(categoryFormState.featuredOrder)
        : undefined,
    };

    try {
      const isEdit = Boolean(categoryFormState.id);
      const res = await fetch("/api/admin/categories", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save category.");
      }

      if (Array.isArray(data.categories)) {
        setCategories(data.categories);
      }
      if (!isEdit && data.category?.id) {
        setSelectedCategoryId(data.category.id);
      }
      setIsCategoryFormOpen(false);
      showToast(
        "success",
        isEdit
          ? `Updated category "${payload.name}" in src/data/categories.json`
          : `Created category "${payload.name}" in src/data/categories.json`
      );
    } catch (err) {
      setCategoryFormError(
        err instanceof Error ? err.message : "Failed to save category."
      );
    } finally {
      setIsSavingCategory(false);
    }
  };

  const handleConfirmDeleteCategory = async () => {
    if (!deleteCategoryTarget || !writable) return;
    setIsDeletingCategory(true);

    const assignedCount = categoryCounts[deleteCategoryTarget.id] || 0;
    const params = new URLSearchParams({ id: deleteCategoryTarget.id });
    if (assignedCount > 0) {
      if (categoryDeleteMode === "reassign" && reassignCategoryId) {
        params.set("reassignTo", reassignCategoryId);
      } else {
        params.set("deleteProducts", "true");
      }
    }

    try {
      const res = await fetch(`/api/admin/categories?${params.toString()}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete category.");
      }

      if (Array.isArray(data.categories)) {
        setCategories(data.categories);
      }
      if (Array.isArray(data.products)) {
        setProducts(data.products);
      }
      if (selectedCategoryId === deleteCategoryTarget.id) {
        setSelectedCategoryId("all");
      }
      showToast(
        "success",
        `Deleted category "${deleteCategoryTarget.name}" from src/data/categories.json`
      );
      setDeleteCategoryTarget(null);
    } catch (err) {
      showToast(
        "error",
        err instanceof Error ? err.message : "Failed to delete category."
      );
    } finally {
      setIsDeletingCategory(false);
    }
  };

  const handleExportJson = (
    filename: "products.json" | "categories.json",
    data: unknown
  ) => {
    const blob = new Blob([`${JSON.stringify(data, null, 2)}\n`], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const allSelectableCategoryImages = useMemo(
    () => Array.from(new Set([...localCategoryImages, ...localImages])),
    [localCategoryImages, localImages]
  );

  const deleteTargetProductCount = deleteCategoryTarget
    ? categoryCounts[deleteCategoryTarget.id] || 0
    : 0;
  const remainingCategoriesForDelete = useMemo(
    () =>
      deleteCategoryTarget
        ? sortedCategories.filter((c) => c.id !== deleteCategoryTarget.id)
        : [],
    [deleteCategoryTarget, sortedCategories]
  );

  return (
    <div className="min-h-screen bg-[#F5F1E7] text-[#0B2419]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#0B2419] text-[#F5F1E7] border-b border-[#123D2A] shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F5F1E7]/80 hover:text-[#D5F36A] transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Storefront</span>
            </Link>
            <span className="text-white/20">|</span>
            <div>
              <h1 className="text-sm sm:text-base font-extrabold tracking-tight flex items-center gap-2">
                <span>Green Hardwares</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#123D2A] text-[#D5F36A] border border-[#D5F36A]/30">
                  Catalogue Admin
                </span>
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            {isLoading ? (
              <span className="text-xs px-3 py-1 rounded-full bg-white/10 text-[#F5F1E7]/80">
                Checking mode...
              </span>
            ) : writable ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-emerald-950/90 text-[#D5F36A] border border-[#D5F36A]/40">
                <HardDrive className="w-3.5 h-3.5" />
                <span>Local Offline JSON Mode</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-3 py-1 rounded-full bg-amber-950/90 text-amber-200 border border-amber-400/40">
                <Lock className="w-3.5 h-3.5" />
                <span>Hosted Read-Only Mode</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => handleExportJson("categories.json", categories)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#F5F1E7] border border-white/10 transition cursor-pointer"
              title="Download categories.json backup"
            >
              <Download className="w-3.5 h-3.5 text-[#D5F36A]" />
              <span className="hidden md:inline">Categories JSON</span>
            </button>

            <button
              type="button"
              onClick={() => handleExportJson("products.json", products)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-[#F5F1E7] border border-white/10 transition cursor-pointer"
              title="Download products.json backup"
            >
              <Download className="w-3.5 h-3.5 text-[#D5F36A]" />
              <span className="hidden sm:inline">Products JSON</span>
            </button>

            <Link
              href="/products"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#D5F36A] hover:bg-[#C5E558] text-[#0B2419] text-xs font-bold transition"
            >
              <span>Catalogue</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md">
          <div
            className={`px-4 py-3 rounded-xl shadow-xl border flex items-center gap-2.5 text-xs font-semibold ${
              toast.type === "success"
                ? "bg-[#0B2419] text-[#D5F36A] border-[#D5F36A]/40"
                : "bg-red-900 text-white border-red-400"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Environment Mode Banner */}
        {!isLoading &&
          (writable ? (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-start gap-3">
                <HardDrive className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm text-emerald-950">
                    Offline Local Editing Active
                  </p>
                  <p className="text-emerald-800 mt-0.5">
                    Manage categories and products directly in{" "}
                    <code className="px-1.5 py-0.5 rounded bg-emerald-100 font-mono text-[11px]">
                      src/data/categories.json
                    </code>{" "}
                    and{" "}
                    <code className="px-1.5 py-0.5 rounded bg-emerald-100 font-mono text-[11px]">
                      src/data/products.json
                    </code>
                    . Uploading or picking a product image auto-fills the product
                    title by default.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 flex items-start gap-3 text-xs">
              <Lock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-amber-950">
                  Hosted Read-Only Mode — Live Store Protected
                </p>
                <p className="text-amber-800 mt-0.5">
                  Editing categories, products, and uploading images are disabled
                  on the hosted website so live data cannot be modified. Run the
                  app locally (
                  <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-[11px]">
                    npm run dev
                  </code>{" "}
                  or{" "}
                  <code className="px-1.5 py-0.5 rounded bg-amber-100 font-mono text-[11px]">
                    start.bat
                  </code>
                  ) to edit your local JSON &amp; image files offline.
                </p>
              </div>
            </div>
          ))}

        {/* Main Workspace: Category Sidebar + Product Manager */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Category Sidebar (Desktop) / Horizontal Pills (Mobile) */}
          <aside className="lg:col-span-4 xl:col-span-3 bg-white rounded-2xl border border-[#E3DDD0] p-4 shadow-xs lg:sticky lg:top-20">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#123D2A] flex items-center gap-1.5">
                  <Layers className="w-4 h-4" />
                  <span>Categories ({categories.length})</span>
                </h2>
                <span className="text-[11px] font-semibold text-[#5F6C63]">
                  {products.length} products total
                </span>
              </div>

              <button
                type="button"
                disabled={!writable}
                onClick={openCreateCategoryModal}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition ${
                  writable
                    ? "bg-[#123D2A] hover:bg-[#0B2419] text-[#D5F36A] cursor-pointer"
                    : "bg-[#E3DDD0] text-[#5F6C63] cursor-not-allowed"
                }`}
                title="Create new category"
              >
                <FolderPlus className="w-3.5 h-3.5" />
                <span>New</span>
              </button>
            </div>

            <div className="flex lg:flex-col gap-1.5 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
              <button
                type="button"
                onClick={() => setSelectedCategoryId("all")}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap lg:whitespace-normal text-left transition cursor-pointer shrink-0 ${
                  selectedCategoryId === "all"
                    ? "bg-[#123D2A] text-[#D5F36A] shadow-xs"
                    : "bg-[#FAF8F4] hover:bg-[#E3DDD0]/50 text-[#0B2419]"
                }`}
              >
                <span>All Categories</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    selectedCategoryId === "all"
                      ? "bg-[#D5F36A] text-[#0B2419]"
                      : "bg-[#E3DDD0] text-[#0B2419]"
                  }`}
                >
                  {products.length}
                </span>
              </button>

              {sortedCategories.map((cat) => {
                const count = categoryCounts[cat.id] || 0;
                const isSelected = selectedCategoryId === cat.id;
                const CatIcon = ICON_BY_NAME[cat.iconName] || Wrench;
                return (
                  <div
                    key={cat.id}
                    className={`group flex items-center justify-between gap-1.5 pl-2.5 pr-1.5 py-1.5 rounded-xl text-xs transition shrink-0 ${
                      isSelected
                        ? "bg-[#123D2A] text-[#D5F36A] font-bold shadow-xs"
                        : "bg-[#FAF8F4] hover:bg-[#E3DDD0]/50 text-[#0B2419] font-medium"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left cursor-pointer py-0.5"
                    >
                      <CatIcon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isSelected ? "text-[#D5F36A]" : "text-[#123D2A]"
                        }`}
                      />
                      <span className="truncate whitespace-nowrap lg:whitespace-normal">
                        {cat.name}
                      </span>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      {writable && (
                        <div className="flex items-center gap-0.5 lg:opacity-0 lg:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                          <button
                            type="button"
                            onClick={() => openEditCategoryModal(cat)}
                            className={`p-1 rounded-md transition cursor-pointer ${
                              isSelected
                                ? "hover:bg-white/15 text-[#D5F36A]"
                                : "hover:bg-white text-[#123D2A]"
                            }`}
                            title={`Edit ${cat.name}`}
                            aria-label={`Edit ${cat.name}`}
                          >
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openDeleteCategoryModal(cat)}
                            className={`p-1 rounded-md transition cursor-pointer ${
                              isSelected
                                ? "hover:bg-red-500/20 text-red-200"
                                : "hover:bg-red-50 text-red-600"
                            }`}
                            title={`Delete ${cat.name}`}
                            aria-label={`Delete ${cat.name}`}
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          isSelected
                            ? "bg-[#D5F36A] text-[#0B2419]"
                            : "bg-[#E3DDD0] text-[#0B2419]"
                        }`}
                      >
                        {count}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>

          {/* Right Content: Toolbar + Category-Wise Products */}
          <section className="lg:col-span-8 xl:col-span-9 space-y-5">
            {/* Toolbar */}
            <div className="bg-white rounded-2xl border border-[#E3DDD0] p-4 sm:p-5 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl font-extrabold text-[#0B2419] truncate">
                    {activeCategory ? activeCategory.name : "All Categories"}
                  </h2>
                  <p className="text-xs text-[#5F6C63] mt-0.5">
                    {activeCategory
                      ? activeCategory.shortDescription
                      : "Manage categories and products. Quick-change stock, featured status, or category inline."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {activeCategory && writable && (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditCategoryModal(activeCategory)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FAF8F4] hover:bg-[#E3DDD0]/60 border border-[#E3DDD0] text-xs font-semibold text-[#0B2419] transition cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5 text-[#123D2A]" />
                        <span>Edit Category</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openDeleteCategoryModal(activeCategory)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-xs font-semibold text-red-700 transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    disabled={!writable}
                    onClick={() => openCreateModal()}
                    className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition shrink-0 ${
                      writable
                        ? "bg-[#123D2A] hover:bg-[#0B2419] text-[#D5F36A] shadow cursor-pointer"
                        : "bg-[#E3DDD0] text-[#5F6C63] cursor-not-allowed"
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                    <span>
                      {activeCategory ? "Add to Category" : "Add New Product"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Search Input */}
              <div className="relative">
                <Search className="w-4 h-4 text-[#5F6C63] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search products by name, brand, unit, or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full text-xs sm:text-sm pl-10 pr-9 py-2.5 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl text-[#0B2419] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5F6C63] hover:text-[#0B2419]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Category-Wise Product Groups */}
            {groupedByCategory.length === 0 ||
            (searchQuery.trim() && filteredProducts.length === 0) ? (
              <div className="bg-white rounded-2xl border border-[#E3DDD0] p-10 text-center space-y-3">
                <Package className="w-10 h-10 text-[#5F6C63] mx-auto opacity-50" />
                <p className="text-base font-bold text-[#0B2419]">
                  No products found
                </p>
                <p className="text-xs text-[#5F6C63]">
                  Try clearing your search or add a new product in this category.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {groupedByCategory.map(({ category, items }) => {
                  const GroupIcon = ICON_BY_NAME[category.iconName] || Wrench;
                  return (
                    <div
                      key={category.id}
                      className="bg-white rounded-2xl border border-[#E3DDD0] overflow-hidden shadow-xs"
                    >
                      {/* Category Group Header */}
                      <div className="px-4 sm:px-5 py-3.5 bg-[#FAF8F4] border-b border-[#E3DDD0] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-[#123D2A] text-[#D5F36A] flex items-center justify-center shrink-0">
                            <GroupIcon className="w-3.5 h-3.5" />
                          </span>
                          <h3 className="text-sm sm:text-base font-extrabold text-[#0B2419] truncate">
                            {category.name}
                          </h3>
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#E3DDD0] text-[#0B2419] shrink-0">
                            {items.length} {items.length === 1 ? "item" : "items"}
                          </span>
                        </div>

                        {writable && (
                          <div className="flex items-center gap-3 shrink-0">
                            <button
                              type="button"
                              onClick={() => openEditCategoryModal(category)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5F6C63] hover:text-[#0B2419] cursor-pointer"
                            >
                              <Pencil className="w-3 h-3" />
                              <span>Edit Category</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openCreateModal(category.id)}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#123D2A] hover:underline cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add Product</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Items in Category */}
                      {items.length === 0 ? (
                        <div className="p-6 text-center text-xs text-[#5F6C63]">
                          No products added to {category.name} yet.
                        </div>
                      ) : (
                        <div className="divide-y divide-[#F5F1E7]">
                          {items.map((product) => {
                            const isRowBusy = updatingProductId === product.id;
                            return (
                              <div
                                key={product.id}
                                className={`p-3.5 sm:p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3 hover:bg-[#FAF8F4]/70 transition ${
                                  isRowBusy ? "opacity-70" : ""
                                }`}
                              >
                                <div className="flex items-start sm:items-center gap-3.5 min-w-0 flex-1">
                                  <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white border border-[#E3DDD0] shrink-0 overflow-hidden flex items-center justify-center p-1">
                                    <Image
                                      src={product.image}
                                      alt={product.name}
                                      fill
                                      unoptimized
                                      sizes="64px"
                                      className="object-contain p-1"
                                    />
                                  </div>

                                  <div className="min-w-0 space-y-1 flex-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#123D2A] text-[#D5F36A]">
                                        {product.brand}
                                      </span>
                                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#F5F1E7] text-[#5F6C63] border border-[#E3DDD0]">
                                        {product.unit}
                                      </span>
                                      {!writable && (
                                        <>
                                          <span
                                            className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                                              product.availability === "in_stock"
                                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                : "bg-amber-50 text-amber-700 border border-amber-200"
                                            }`}
                                          >
                                            {AVAILABILITY_LABELS[
                                              product.availability
                                            ] || product.availability}
                                          </span>
                                          {product.featured && (
                                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded bg-[#D5F36A]/40 text-[#0B2419]">
                                              <Star className="w-2.5 h-2.5 fill-[#123D2A] text-[#123D2A]" />
                                              Featured
                                            </span>
                                          )}
                                        </>
                                      )}
                                    </div>

                                    <h4 className="text-sm font-bold text-[#0B2419] truncate">
                                      {product.name}
                                    </h4>
                                    <p className="text-xs text-[#5F6C63] line-clamp-1">
                                      {product.description}
                                    </p>
                                  </div>
                                </div>

                                {/* Inline Quick Controls + Row Actions */}
                                <div className="flex flex-wrap items-center gap-1.5 self-end xl:self-center shrink-0">
                                  {writable && (
                                    <>
                                      {/* Quick Category Switcher */}
                                      <select
                                        disabled={isRowBusy}
                                        value={product.categoryId}
                                        onChange={(e) => {
                                          const nextCatId = e.target.value;
                                          const catName =
                                            categories.find(
                                              (c) => c.id === nextCatId
                                            )?.name || nextCatId;
                                          handleQuickPatchProduct(
                                            product.id,
                                            { categoryId: nextCatId },
                                            `Moved "${product.name}" to ${catName}`
                                          );
                                        }}
                                        aria-label={`Change category for ${product.name}`}
                                        title="Quick change category"
                                        className="text-[11px] font-semibold px-2 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#E3DDD0] text-[#0B2419] max-w-[140px] cursor-pointer focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                                      >
                                        {sortedCategories.map((c) => (
                                          <option key={c.id} value={c.id}>
                                            {c.name}
                                          </option>
                                        ))}
                                      </select>

                                      {/* Quick Availability Switcher */}
                                      <select
                                        disabled={isRowBusy}
                                        value={
                                          product.availability || "in_stock"
                                        }
                                        onChange={(e) => {
                                          const nextAvail = e.target.value;
                                          handleQuickPatchProduct(
                                            product.id,
                                            { availability: nextAvail },
                                            `Updated availability for "${product.name}"`
                                          );
                                        }}
                                        aria-label={`Change availability for ${product.name}`}
                                        title="Quick change availability"
                                        className={`text-[11px] font-semibold px-2 py-1.5 rounded-lg border cursor-pointer focus:outline-none ${
                                          product.availability === "in_stock"
                                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                                            : "bg-amber-50 text-amber-800 border-amber-200"
                                        }`}
                                      >
                                        <option value="in_stock">In Stock</option>
                                        <option value="available_on_order">
                                          On Order
                                        </option>
                                        <option value="enquire_only">
                                          Enquire Only
                                        </option>
                                      </select>

                                      {/* Quick Featured Toggle */}
                                      <button
                                        type="button"
                                        disabled={isRowBusy}
                                        onClick={() =>
                                          handleQuickPatchProduct(
                                            product.id,
                                            { featured: !product.featured },
                                            product.featured
                                              ? `Removed "${product.name}" from featured`
                                              : `Marked "${product.name}" as featured`
                                          )
                                        }
                                        title={
                                          product.featured
                                            ? "Remove from featured"
                                            : "Feature on homepage"
                                        }
                                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                                          product.featured
                                            ? "bg-[#D5F36A]/50 text-[#0B2419] border-[#123D2A]/30"
                                            : "bg-white hover:bg-[#FAF8F4] text-[#5F6C63] border-[#E3DDD0]"
                                        }`}
                                      >
                                        <Star
                                          className={`w-3.5 h-3.5 ${
                                            product.featured
                                              ? "fill-[#123D2A] text-[#123D2A]"
                                              : "text-[#5F6C63]"
                                          }`}
                                        />
                                        <span className="hidden sm:inline">
                                          {product.featured
                                            ? "Featured"
                                            : "Feature"}
                                        </span>
                                      </button>

                                      {/* Duplicate Button */}
                                      <button
                                        type="button"
                                        onClick={() =>
                                          openDuplicateModal(product)
                                        }
                                        title="Duplicate product"
                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white hover:bg-[#F5F1E7] text-[#0B2419] border border-[#E3DDD0] transition cursor-pointer"
                                      >
                                        <Copy className="w-3.5 h-3.5 text-[#5F6C63]" />
                                      </button>
                                    </>
                                  )}

                                  <button
                                    type="button"
                                    disabled={!writable}
                                    onClick={() => openEditModal(product)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                                      writable
                                        ? "bg-white hover:bg-[#F5F1E7] text-[#0B2419] border-[#E3DDD0] cursor-pointer"
                                        : "bg-[#FAF8F4] text-[#5F6C63]/60 border-[#E3DDD0] cursor-not-allowed"
                                    }`}
                                  >
                                    <Pencil className="w-3.5 h-3.5 text-[#123D2A]" />
                                    <span>Edit</span>
                                  </button>

                                  <button
                                    type="button"
                                    disabled={!writable}
                                    onClick={() => setDeleteTarget(product)}
                                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                                      writable
                                        ? "bg-red-50 hover:bg-red-100 text-red-700 border-red-200 cursor-pointer"
                                        : "bg-[#FAF8F4] text-[#5F6C63]/60 border-[#E3DDD0] cursor-not-allowed"
                                    }`}
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Create / Edit Product Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => !isSaving && setIsFormOpen(false)}
          />
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="relative w-full max-w-2xl bg-[#FAF8F4] rounded-2xl shadow-2xl border border-[#E3DDD0] overflow-hidden z-10 my-6">
              <div className="px-6 py-4 bg-[#0B2419] text-[#F5F1E7] flex items-center justify-between">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold">
                    {formState.id ? "Edit Product" : "Add New Product"}
                  </h2>
                  <p className="text-[11px] text-[#F5F1E7]/70">
                    Saves directly to local src/data/products.json
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => !isSaving && setIsFormOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSaveProduct}
                className="p-6 space-y-5 max-h-[80vh] overflow-y-auto"
              >
                {formError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                {/* Category & Availability */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-[#0B2419]">
                        Category *
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowInlineCatCreator((v) => !v)}
                        className="text-[11px] font-bold text-[#123D2A] hover:underline cursor-pointer"
                      >
                        {showInlineCatCreator ? "Close" : "+ New Category"}
                      </button>
                    </div>
                    <select
                      required
                      value={formState.categoryId}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          categoryId: e.target.value,
                        }))
                      }
                      className="w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                    >
                      {sortedCategories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>

                    {showInlineCatCreator && (
                      <div className="mt-2 flex items-center gap-1.5 p-2 rounded-xl bg-white border border-[#E3DDD0]">
                        <input
                          type="text"
                          placeholder="New category name..."
                          value={inlineCatName}
                          onChange={(e) => setInlineCatName(e.target.value)}
                          className="flex-1 text-xs px-2.5 py-1.5 rounded-lg bg-[#FAF8F4] border border-[#E3DDD0] focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                        />
                        <button
                          type="button"
                          disabled={
                            isCreatingInlineCat || !inlineCatName.trim()
                          }
                          onClick={handleCreateInlineCategory}
                          className="px-2.5 py-1.5 rounded-lg bg-[#123D2A] text-[#D5F36A] text-[11px] font-bold cursor-pointer disabled:opacity-50"
                        >
                          {isCreatingInlineCat ? "..." : "Create"}
                        </button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0B2419] mb-1">
                      Availability *
                    </label>
                    <select
                      value={formState.availability}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          availability: e.target.value,
                        }))
                      }
                      className="w-full text-xs sm:text-sm px-3 py-2.5 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                    >
                      <option value="in_stock">In Stock</option>
                      <option value="available_on_order">
                        Available on Order
                      </option>
                      <option value="enquire_only">Enquire Only</option>
                    </select>
                  </div>
                </div>

                {/* Offline Image Upload & Selector (placed above title so image auto-populates title) */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (!isUploading) setIsDraggingImage(true);
                  }}
                  onDragLeave={() => setIsDraggingImage(false)}
                  onDrop={handleDropProductImage}
                  className={`bg-white p-4 rounded-xl border-2 transition space-y-3 ${
                    isDraggingImage
                      ? "border-[#123D2A] bg-emerald-50/40"
                      : "border-[#E3DDD0] border-dashed"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-[#0B2419]">
                      Product Image *
                    </label>
                    <span className="text-[10px] font-semibold text-[#123D2A] bg-[#D5F36A]/40 px-2 py-0.5 rounded-full">
                      Drop or pick an image to auto-fill title
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="relative w-24 h-24 rounded-xl bg-[#FAF8F4] border border-[#E3DDD0] shrink-0 overflow-hidden flex items-center justify-center">
                      {formState.image && !imgPreviewError ? (
                        <Image
                          src={formState.image}
                          alt="Product preview"
                          fill
                          unoptimized
                          sizes="96px"
                          onError={() => setImgPreviewError(true)}
                          className="object-contain p-1"
                        />
                      ) : (
                        <ImageIcon className="w-7 h-7 text-[#5F6C63]/50" />
                      )}
                    </div>

                    <div className="flex-1 w-full space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/avif"
                          onChange={handleImageUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#123D2A] hover:bg-[#0B2419] text-[#D5F36A] text-xs font-bold transition cursor-pointer disabled:opacity-60"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>
                            {isUploading
                              ? "Saving Image..."
                              : "Upload Local Image"}
                          </span>
                        </button>

                        {localImages.length > 0 && (
                          <div className="relative flex-1 min-w-[180px]">
                            <select
                              value={
                                localImages.includes(formState.image)
                                  ? formState.image
                                  : ""
                              }
                              onChange={(e) => {
                                if (e.target.value) {
                                  setImgPreviewError(false);
                                  applyDefaultTitleFromImage(
                                    e.target.value,
                                    e.target.value
                                  );
                                }
                              }}
                              className="w-full text-xs px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E3DDD0] text-[#0B2419] focus:outline-none"
                            >
                              <option value="">
                                Pick existing local image ({localImages.length})
                              </option>
                              {localImages.map((imgPath) => (
                                <option key={imgPath} value={imgPath}>
                                  {imgPath.replace("/images/products/", "")}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <FolderOpen className="w-4 h-4 text-[#5F6C63] shrink-0" />
                        <input
                          type="text"
                          required
                          placeholder="/images/products/product-name.png"
                          value={formState.image}
                          onChange={(e) => {
                            const val = e.target.value;
                            setImgPreviewError(false);
                            applyDefaultTitleFromImage(val, val);
                          }}
                          className="w-full text-xs px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E3DDD0] font-mono focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Product Name */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <label className="text-xs font-bold text-[#0B2419] flex items-center gap-2">
                      <span>Product Name *</span>
                      {isNameAutoFilled && formState.name.trim() && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          From image
                        </span>
                      )}
                    </label>
                    {formState.image.trim() && (
                      <button
                        type="button"
                        onClick={() =>
                          applyDefaultTitleFromImage(
                            formState.image,
                            formState.image,
                            true
                          )
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#123D2A] hover:underline cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Use image title</span>
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    required
                    placeholder="Auto-filled from image filename, or type custom name..."
                    value={formState.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setIsNameAutoFilled(!val.trim());
                      setFormState((prev) => ({ ...prev, name: val }));
                    }}
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                  />
                </div>

                {/* Brand & Unit */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-[#0B2419] mb-1">
                      Brand{" "}
                      <span className="font-normal text-[#5F6C63]">
                        (defaults to Standard)
                      </span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Asian Paints"
                      value={formState.brand}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          brand: e.target.value,
                        }))
                      }
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                    />
                    {selectedFormCategory &&
                      selectedFormCategory.popularBrands.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {selectedFormCategory.popularBrands.map((b) => (
                            <button
                              key={b}
                              type="button"
                              onClick={() =>
                                setFormState((prev) => ({ ...prev, brand: b }))
                              }
                              className="text-[10px] px-2 py-0.5 rounded-full bg-white hover:bg-[#D5F36A]/40 border border-[#E3DDD0] text-[#123D2A] font-semibold cursor-pointer"
                            >
                              {b}
                            </button>
                          ))}
                        </div>
                      )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0B2419] mb-1">
                      Unit / Pack Size{" "}
                      <span className="font-normal text-[#5F6C63]">
                        (defaults to 1 Piece)
                      </span>
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 4L Can / 1 Piece / 3 Meter Length"
                      value={formState.unit}
                      onChange={(e) =>
                        setFormState((prev) => ({
                          ...prev,
                          unit: e.target.value,
                        }))
                      }
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                    />
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-xs font-bold text-[#0B2419] mb-1">
                    Description{" "}
                    <span className="font-normal text-[#5F6C63]">
                      (optional — defaults from product title)
                    </span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Describe the product, usage, and key benefits..."
                    value={formState.description}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-2 focus:ring-[#123D2A] resize-none"
                  />
                </div>

                {/* Features */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#0B2419]">
                      Key Highlights / Features
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormState((prev) => ({
                          ...prev,
                          features: [...prev.features, ""],
                        }))
                      }
                      className="text-[11px] font-bold text-[#123D2A] hover:underline cursor-pointer"
                    >
                      + Add Feature
                    </button>
                  </div>

                  <div className="space-y-2">
                    {formState.features.map((feat, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder={`Feature ${idx + 1}`}
                          value={feat}
                          onChange={(e) => {
                            const updated = [...formState.features];
                            updated[idx] = e.target.value;
                            setFormState((prev) => ({
                              ...prev,
                              features: updated,
                            }));
                          }}
                          className="flex-1 text-xs px-3 py-2 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                        />
                        {formState.features.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setFormState((prev) => ({
                                ...prev,
                                features: prev.features.filter(
                                  (_, i) => i !== idx
                                ),
                              }))
                            }
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                            aria-label="Remove feature"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Specifications */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#0B2419]">
                      Specifications
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setFormState((prev) => ({
                          ...prev,
                          specifications: [
                            ...prev.specifications,
                            { key: "", value: "" },
                          ],
                        }))
                      }
                      className="text-[11px] font-bold text-[#123D2A] hover:underline cursor-pointer"
                    >
                      + Add Specification
                    </button>
                  </div>

                  <div className="space-y-2">
                    {formState.specifications.map((spec, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-12 gap-2 items-center"
                      >
                        <input
                          type="text"
                          placeholder="Label (e.g. Volume)"
                          value={spec.key}
                          onChange={(e) => {
                            const updated = [...formState.specifications];
                            updated[idx] = {
                              ...updated[idx],
                              key: e.target.value,
                            };
                            setFormState((prev) => ({
                              ...prev,
                              specifications: updated,
                            }));
                          }}
                          className="col-span-5 text-xs px-3 py-2 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                        />
                        <input
                          type="text"
                          placeholder="Value (e.g. 4 Litres)"
                          value={spec.value}
                          onChange={(e) => {
                            const updated = [...formState.specifications];
                            updated[idx] = {
                              ...updated[idx],
                              value: e.target.value,
                            };
                            setFormState((prev) => ({
                              ...prev,
                              specifications: updated,
                            }));
                          }}
                          className="col-span-6 text-xs px-3 py-2 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setFormState((prev) => ({
                              ...prev,
                              specifications:
                                prev.specifications.length > 1
                                  ? prev.specifications.filter(
                                      (_, i) => i !== idx
                                    )
                                  : [{ key: "", value: "" }],
                            }))
                          }
                          className="col-span-1 p-2 text-red-600 hover:bg-red-50 rounded-lg flex justify-center"
                          aria-label="Remove specification"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Featured Checkbox */}
                <label className="flex items-center gap-2.5 text-xs font-semibold text-[#0B2419] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={formState.featured}
                    onChange={(e) =>
                      setFormState((prev) => ({
                        ...prev,
                        featured: e.target.checked,
                      }))
                    }
                    className="w-4 h-4 accent-[#123D2A] rounded"
                  />
                  <span>Feature this product on the Homepage</span>
                </label>

                {/* Form Actions */}
                <div className="pt-3 border-t border-[#E3DDD0] flex items-center justify-end gap-3">
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-white border border-[#E3DDD0] text-xs font-semibold text-[#0B2419] hover:bg-[#E3DDD0]/40 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving || isUploading}
                    className="px-5 py-2.5 rounded-xl bg-[#123D2A] hover:bg-[#0B2419] text-[#D5F36A] text-xs sm:text-sm font-bold transition shadow cursor-pointer disabled:opacity-60"
                  >
                    {isSaving
                      ? "Saving to products.json..."
                      : formState.id
                      ? "Save Changes"
                      : "Create Product"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Category Modal */}
      {isCategoryFormOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => !isSavingCategory && setIsCategoryFormOpen(false)}
          />
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="relative w-full max-w-2xl bg-[#FAF8F4] rounded-2xl shadow-2xl border border-[#E3DDD0] overflow-hidden z-10 my-6">
              <div className="px-6 py-4 bg-[#0B2419] text-[#F5F1E7] flex items-center justify-between">
                <div>
                  <h2 className="text-base sm:text-lg font-extrabold">
                    {categoryFormState.id ? "Edit Category" : "Add New Category"}
                  </h2>
                  <p className="text-[11px] text-[#F5F1E7]/70">
                    Saves directly to local src/data/categories.json
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    !isSavingCategory && setIsCategoryFormOpen(false)
                  }
                  className="p-1.5 rounded-lg hover:bg-white/10 transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form
                onSubmit={handleSaveCategory}
                className="p-6 space-y-5 max-h-[80vh] overflow-y-auto"
              >
                {categoryFormError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{categoryFormError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-[#0B2419] mb-1">
                      Category Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Waterproofing & Wall Putty"
                      value={categoryFormState.name}
                      onChange={(e) =>
                        setCategoryFormState((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#0B2419] mb-1">
                      Display Order
                    </label>
                    <input
                      type="number"
                      min={1}
                      placeholder="e.g. 1"
                      value={categoryFormState.featuredOrder}
                      onChange={(e) =>
                        setCategoryFormState((prev) => ({
                          ...prev,
                          featuredOrder: e.target.value,
                        }))
                      }
                      className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0B2419] mb-1">
                    Short Description{" "}
                    <span className="font-normal text-[#5F6C63]">
                      (shown on category cards)
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Waterproof PVC doors, hinges, latches, and handles."
                    value={categoryFormState.shortDescription}
                    onChange={(e) =>
                      setCategoryFormState((prev) => ({
                        ...prev,
                        shortDescription: e.target.value,
                      }))
                    }
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0B2419] mb-1">
                    Detailed Description{" "}
                    <span className="font-normal text-[#5F6C63]">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Detailed summary of materials in this category..."
                    value={categoryFormState.detailedDescription}
                    onChange={(e) =>
                      setCategoryFormState((prev) => ({
                        ...prev,
                        detailedDescription: e.target.value,
                      }))
                    }
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-2 focus:ring-[#123D2A] resize-none"
                  />
                </div>

                {/* Icon Picker */}
                <div>
                  <label className="block text-xs font-bold text-[#0B2419] mb-2">
                    Category Icon
                  </label>
                  <div className="grid grid-cols-5 sm:grid-cols-8 gap-1.5">
                    {CATEGORY_ICON_OPTIONS.map(({ name, label, Icon }) => {
                      const active = categoryFormState.iconName === name;
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() =>
                            setCategoryFormState((prev) => ({
                              ...prev,
                              iconName: name,
                            }))
                          }
                          className={`flex flex-col items-center justify-center gap-1 p-2 rounded-xl border text-[10px] font-semibold transition cursor-pointer ${
                            active
                              ? "bg-[#123D2A] text-[#D5F36A] border-[#123D2A]"
                              : "bg-white hover:bg-[#F5F1E7] text-[#0B2419] border-[#E3DDD0]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span className="truncate max-w-full">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Popular Brands */}
                <div>
                  <label className="block text-xs font-bold text-[#0B2419] mb-1">
                    Popular Brands{" "}
                    <span className="font-normal text-[#5F6C63]">
                      (comma-separated)
                    </span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Asian Paints, Berger, Nippon, Dulux"
                    value={categoryFormState.popularBrandsText}
                    onChange={(e) =>
                      setCategoryFormState((prev) => ({
                        ...prev,
                        popularBrandsText: e.target.value,
                      }))
                    }
                    className="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl bg-white border border-[#E3DDD0] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                  />
                </div>

                {/* Category Image */}
                <div className="bg-white p-4 rounded-xl border border-[#E3DDD0] space-y-3">
                  <label className="block text-xs font-bold text-[#0B2419]">
                    Category Cover Image{" "}
                    <span className="font-normal text-[#5F6C63]">
                      (optional — uses default hardware graphic if empty)
                    </span>
                  </label>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="relative w-24 h-20 rounded-xl bg-[#FAF8F4] border border-[#E3DDD0] shrink-0 overflow-hidden flex items-center justify-center">
                      {categoryFormState.image && !catImgPreviewError ? (
                        <Image
                          src={categoryFormState.image}
                          alt="Category preview"
                          fill
                          unoptimized
                          sizes="96px"
                          onError={() => setCatImgPreviewError(true)}
                          className="object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-7 h-7 text-[#5F6C63]/50" />
                      )}
                    </div>

                    <div className="flex-1 w-full space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          ref={categoryFileInputRef}
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/avif"
                          onChange={handleCategoryImageUpload}
                          className="hidden"
                        />
                        <button
                          type="button"
                          disabled={isUploadingCategoryImg}
                          onClick={() => categoryFileInputRef.current?.click()}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#123D2A] hover:bg-[#0B2419] text-[#D5F36A] text-xs font-bold transition cursor-pointer disabled:opacity-60"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>
                            {isUploadingCategoryImg
                              ? "Saving Image..."
                              : "Upload Category Image"}
                          </span>
                        </button>

                        {allSelectableCategoryImages.length > 0 && (
                          <div className="relative flex-1 min-w-[180px]">
                            <select
                              value={
                                allSelectableCategoryImages.includes(
                                  categoryFormState.image
                                )
                                  ? categoryFormState.image
                                  : ""
                              }
                              onChange={(e) => {
                                if (e.target.value) {
                                  setCatImgPreviewError(false);
                                  setCategoryFormState((prev) => ({
                                    ...prev,
                                    image: e.target.value,
                                  }));
                                }
                              }}
                              className="w-full text-xs px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E3DDD0] text-[#0B2419] focus:outline-none"
                            >
                              <option value="">
                                Pick existing local image (
                                {allSelectableCategoryImages.length})
                              </option>
                              {allSelectableCategoryImages.map((imgPath) => (
                                <option key={imgPath} value={imgPath}>
                                  {imgPath.replace(/^\/images\//, "")}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <FolderOpen className="w-4 h-4 text-[#5F6C63] shrink-0" />
                        <input
                          type="text"
                          placeholder="/images/categories/category-cover.jpg or https://..."
                          value={categoryFormState.image}
                          onChange={(e) => {
                            setCatImgPreviewError(false);
                            setCategoryFormState((prev) => ({
                              ...prev,
                              image: e.target.value,
                            }));
                          }}
                          className="w-full text-xs px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#E3DDD0] font-mono focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="pt-3 border-t border-[#E3DDD0] flex items-center justify-end gap-3">
                  <button
                    type="button"
                    disabled={isSavingCategory}
                    onClick={() => setIsCategoryFormOpen(false)}
                    className="px-4 py-2.5 rounded-xl bg-white border border-[#E3DDD0] text-xs font-semibold text-[#0B2419] hover:bg-[#E3DDD0]/40 transition cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingCategory || isUploadingCategoryImg}
                    className="px-5 py-2.5 rounded-xl bg-[#123D2A] hover:bg-[#0B2419] text-[#D5F36A] text-xs sm:text-sm font-bold transition shadow cursor-pointer disabled:opacity-60"
                  >
                    {isSavingCategory
                      ? "Saving to categories.json..."
                      : categoryFormState.id
                      ? "Save Category"
                      : "Create Category"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Product Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => !isDeleting && setDeleteTarget(null)}
          />
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#E3DDD0] p-6 space-y-4 z-10">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0B2419]">
                    Delete Product?
                  </h3>
                  <p className="text-xs text-[#5F6C63] mt-1 leading-relaxed">
                    Are you sure you want to remove{" "}
                    <strong className="text-[#0B2419]">
                      {deleteTarget.name}
                    </strong>{" "}
                    from <code className="font-mono">src/data/products.json</code>
                    ?
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={() => setDeleteTarget(null)}
                  className="px-4 py-2 rounded-xl bg-[#FAF8F4] border border-[#E3DDD0] text-xs font-semibold text-[#0B2419] hover:bg-[#E3DDD0]/50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeleting}
                  onClick={handleConfirmDelete}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {isDeleting ? "Deleting..." : "Delete Product"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Category Confirmation Modal */}
      {deleteCategoryTarget && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => !isDeletingCategory && setDeleteCategoryTarget(null)}
          />
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#E3DDD0] p-6 space-y-4 z-10">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 text-red-700 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#0B2419]">
                    Delete Category?
                  </h3>
                  <p className="text-xs text-[#5F6C63] mt-1 leading-relaxed">
                    Remove{" "}
                    <strong className="text-[#0B2419]">
                      {deleteCategoryTarget.name}
                    </strong>{" "}
                    from{" "}
                    <code className="font-mono">src/data/categories.json</code>.
                  </p>
                </div>
              </div>

              {deleteTargetProductCount > 0 && (
                <div className="p-3.5 rounded-xl bg-[#FAF8F4] border border-[#E3DDD0] space-y-3 text-xs">
                  <p className="font-bold text-[#0B2419]">
                    This category currently has {deleteTargetProductCount}{" "}
                    {deleteTargetProductCount === 1 ? "product" : "products"}.
                  </p>

                  {remainingCategoriesForDelete.length > 0 && (
                    <label className="block space-y-1.5 cursor-pointer">
                      <span className="flex items-center gap-2 font-semibold text-[#0B2419]">
                        <input
                          type="radio"
                          name="catDeleteMode"
                          checked={categoryDeleteMode === "reassign"}
                          onChange={() => setCategoryDeleteMode("reassign")}
                          className="accent-[#123D2A]"
                        />
                        <span>Move products to another category:</span>
                      </span>
                      {categoryDeleteMode === "reassign" && (
                        <select
                          value={reassignCategoryId}
                          onChange={(e) =>
                            setReassignCategoryId(e.target.value)
                          }
                          className="w-full text-xs px-3 py-2 rounded-lg bg-white border border-[#E3DDD0] focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                        >
                          {remainingCategoriesForDelete.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </label>
                  )}

                  <label className="flex items-center gap-2 font-semibold text-red-700 cursor-pointer">
                    <input
                      type="radio"
                      name="catDeleteMode"
                      checked={categoryDeleteMode === "delete_products"}
                      onChange={() => setCategoryDeleteMode("delete_products")}
                      className="accent-red-600"
                    />
                    <span>
                      Also delete its {deleteTargetProductCount} product(s)
                    </span>
                  </label>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  disabled={isDeletingCategory}
                  onClick={() => setDeleteCategoryTarget(null)}
                  className="px-4 py-2 rounded-xl bg-[#FAF8F4] border border-[#E3DDD0] text-xs font-semibold text-[#0B2419] hover:bg-[#E3DDD0]/50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isDeletingCategory}
                  onClick={handleConfirmDeleteCategory}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                >
                  {isDeletingCategory ? "Deleting..." : "Delete Category"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
