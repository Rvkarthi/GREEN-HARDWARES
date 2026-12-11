"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Info, ArrowUpDown, X } from "lucide-react";
import { Product, ProductCategory } from "@/types";
import { getProducts, getCategories, defaultProducts, defaultCategories } from "@/lib/data-provider";
import { ProductCard } from "@/components/products/product-card";
import { ProductDetailModal } from "@/components/products/product-detail-modal";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialCategory = searchParams.get("category") || "all";
  const initialSearch = searchParams.get("search") || "";
  const initialProductParam = searchParams.get("product");

  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [categories, setCategories] = useState<ProductCategory[]>(defaultCategories);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialSearch);
  const [sortBy, setSortBy] = useState<string>("featured");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(() => {
    if (!initialProductParam) return null;
    return (
      defaultProducts.find(
        (p) => p.id === initialProductParam || p.slug === initialProductParam
      ) ?? null
    );
  });

  useEffect(() => {
    setProducts(getProducts());
    setCategories(getCategories());

    const handleUpdate = () => {
      setProducts(getProducts());
      setCategories(getCategories());
    };
    window.addEventListener("gh-data-updated", handleUpdate);
    return () => window.removeEventListener("gh-data-updated", handleUpdate);
  }, []);

  // Sync if URL search params change
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat) setSelectedCategory(cat);
    const q = searchParams.get("search");
    if (q !== null) setSearchQuery(q);
    const prodParam = searchParams.get("product");
    if (prodParam) {
      const matched = products.find(
        (p) => p.id === prodParam || p.slug === prodParam
      );
      if (matched) {
        setSelectedProduct(matched);
      }
    }
  }, [searchParams, products]);

  const handleCloseProductModal = () => {
    setSelectedProduct(null);
    if (searchParams.get("product")) {
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.delete("product");
      const queryStr = nextParams.toString();
      router.replace(queryStr ? `/products?${queryStr}` : "/products", { scroll: false });
    }
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory =
        selectedCategory === "all" || p.categoryId === selectedCategory;
      const matchesSearch =
        !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.categoryId.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    if (sortBy === "name-asc") {
      return list.sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === "name-desc") {
      return list.sort((a, b) => b.name.localeCompare(a.name));
    }
    // Default featured first
    return list.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
  }, [filteredProducts, sortBy]);

  return (
    <div className="min-h-screen bg-[#F5F1E7] text-[#0B2419] pb-20 lg:pb-0">
      <Navbar />

      <main className="pt-20 pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Banner */}
          <div className="bg-[#0B2419] text-[#F5F1E7] rounded-2xl sm:rounded-3xl p-5 sm:p-10 lg:p-12 mb-6 sm:mb-10 shadow-xl border border-[#123D2A] relative overflow-hidden">
            <div className="absolute right-0 top-0 w-48 sm:w-80 h-48 sm:h-80 bg-[#123D2A]/80 rounded-full blur-[60px] sm:blur-[90px] pointer-events-none" />
            <div className="relative z-10 max-w-3xl space-y-2 sm:space-y-3">
              <span className="inline-block text-[10px] sm:text-xs font-bold uppercase tracking-widest text-[#D5F36A] bg-[#123D2A] px-3 py-1 rounded-full border border-[#D5F36A]/30">
                PRODUCT CATALOGUE & MATERIALS
              </span>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
                Hardware, Plumbing & Building Supplies
              </h1>
              <p className="text-xs sm:text-sm lg:text-base text-[#F5F1E7]/80 leading-relaxed font-normal">
                Browse genuine pipes, fittings, Asian Paints, Vectus water tanks, electrical accessories and more in Kuthalam, Mayiladuthurai & Cauvery Delta.
              </p>
            </div>
          </div>

          {/* Disclaimer Callout */}
          <div className="mb-8 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-start gap-3 text-xs">
            <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Catalogue Note:</span> Product units and availability listed here represent our store catalogue. All quotations, bulk discounts, and transport rates are finalized directly via store WhatsApp or at our counter in Kuthalam, Tamil Nadu.
            </div>
          </div>

          {/* Search & Sort Controls */}
          <div className="bg-white p-3 sm:p-6 rounded-2xl border border-[#E3DDD0] shadow-sm mb-6 sm:mb-8 space-y-3 sm:space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              {/* Search input */}
              <div className="relative w-full md:w-96">
                <Search className="w-4 h-4 text-[#5F6C63] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search products, brands..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  suppressHydrationWarning
                  className="w-full text-sm pl-10 pr-9 py-2.5 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl text-[#0B2419] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    suppressHydrationWarning
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5F6C63] hover:text-[#0B2419]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Sort Selector */}
              <div className="flex items-center justify-between gap-2 w-full md:w-auto">
                <div className="flex items-center gap-2">
                  <ArrowUpDown className="w-4 h-4 text-[#5F6C63]" />
                  <span className="text-xs font-semibold text-[#5F6C63]">Sort</span>
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  suppressHydrationWarning
                  className="flex-1 md:flex-none text-xs bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl px-3 py-2 text-[#0B2419] font-medium focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                >
                  <option value="featured">Featured</option>
                  <option value="name-asc">Name: A - Z</option>
                  <option value="name-desc">Name: Z - A</option>
                </select>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="pt-2 border-t border-[#F5F1E7]">
              <p className="text-xs font-semibold text-[#5F6C63] mb-2 sm:hidden">Categories</p>
              <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto sm:overflow-visible pb-1 -mx-1 px-1 sm:mx-0 sm:px-0 text-xs snap-x snap-mandatory sm:snap-none">
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full sm:rounded-xl font-bold whitespace-nowrap transition snap-start shrink-0 ${
                    selectedCategory === "all"
                      ? "bg-[#123D2A] text-[#D5F36A]"
                      : "bg-[#FAF8F4] text-[#5F6C63] hover:bg-[#E3DDD0]/60 hover:text-[#0B2419] border border-[#E3DDD0]"
                  }`}
                >
                  All ({products.length})
                </button>
                {categories.map((c) => {
                  const count = products.filter((p) => p.categoryId === c.id).length;
                  return (
                    <button
                      key={c.id}
                      onClick={() => setSelectedCategory(c.id)}
                      className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-full sm:rounded-xl font-medium whitespace-nowrap transition snap-start shrink-0 ${
                        selectedCategory === c.id
                          ? "bg-[#123D2A] text-[#D5F36A] font-bold"
                          : "bg-[#FAF8F4] text-[#5F6C63] hover:bg-[#E3DDD0]/60 hover:text-[#0B2419] border border-[#E3DDD0]"
                      }`}
                    >
                      {c.name} ({count})
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Results Count Banner */}
          <div className="flex items-center justify-between mb-6 text-xs text-[#5F6C63]">
            <span>
              Showing <strong className="text-[#0B2419]">{sortedProducts.length}</strong> items
              {selectedCategory !== "all" && ` in ${categories.find((c) => c.id === selectedCategory)?.name}`}
              {searchQuery && ` matching "${searchQuery}"`}
            </span>

            {(selectedCategory !== "all" || searchQuery) && (
              <button
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchQuery("");
                }}
                className="text-[#123D2A] font-semibold hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>

          {/* Product Grid */}
          {sortedProducts.length === 0 ? (
            <div className="py-20 text-center bg-white rounded-3xl border border-[#E3DDD0] p-8 space-y-3">
              <p className="text-lg font-bold text-[#0B2419]">No materials matched your criteria</p>
              <p className="text-xs text-[#5F6C63] max-w-sm mx-auto">
                Try selecting a different category or clearing your search term to see other available products.
              </p>
              <button
                onClick={() => {
                  setSelectedCategory("all");
                  setSearchQuery("");
                }}
                className="mt-2 px-5 py-2.5 bg-[#123D2A] text-[#F5F1E7] rounded-xl text-xs font-semibold hover:bg-[#0B2419] transition"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {sortedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpenDetails={(p) => setSelectedProduct(p)}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
      <CartDrawer />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={handleCloseProductModal}
      />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F5F1E7] flex items-center justify-center text-[#123D2A] font-bold">
          Loading Green Hardwares Catalogue...
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
