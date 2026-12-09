"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { Product } from "@/types";
import { ProductCard } from "@/components/products/product-card";
import { ProductDetailModal } from "@/components/products/product-detail-modal";

interface FeaturedProductsProps {
  products: Product[];
}

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeCategoryTab, setActiveCategoryTab] = useState<string>("all");

  const categoryTabs = [
    { id: "all", label: "All Featured" },
    { id: "plumbing", label: "Plumbing & Pipes" },
    { id: "paints", label: "Paints & Waterproofing" },
    { id: "electrical", label: "Electrical" },
    { id: "tanks-pumps", label: "Tanks & Motors" },
  ];

  // Filter products by selected category tab
  const filteredProducts = products.filter((p) => {
    if (activeCategoryTab === "all") return p.featured;
    const catLower = `${p.categoryId} ${p.name} ${p.description}`.toLowerCase();
    if (activeCategoryTab === "plumbing") {
      return catLower.includes("pipe") || catLower.includes("plumb") || catLower.includes("bath") || catLower.includes("cpvc");
    }
    if (activeCategoryTab === "paints") {
      return catLower.includes("paint") || catLower.includes("waterproof") || catLower.includes("primer") || catLower.includes("fixit");
    }
    if (activeCategoryTab === "electrical") {
      return catLower.includes("electr") || catLower.includes("wire") || catLower.includes("switch") || catLower.includes("havells");
    }
    if (activeCategoryTab === "tanks-pumps") {
      return catLower.includes("tank") || catLower.includes("pump") || catLower.includes("motor") || catLower.includes("vectus") || catLower.includes("crompton");
    }
    return p.featured;
  });

  const displayedProducts = filteredProducts.slice(0, 8);

  return (
    <section className="py-16 sm:py-20 bg-[#FAF8F4] border-t border-[#E3DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading & Category Tabs */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-10 gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#123D2A] bg-[#E3DDD0]/60 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-[#123D2A]" />
              HANDPICKED QUALITY
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0B2419] tracking-tight">
              Featured Materials & Equipment
            </h2>
            <p className="text-xs sm:text-sm text-[#5F6C63] max-w-xl">
              Reliable high-demand supplies for plumbing, painting, motors, and structural hardware.
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#123D2A] hover:bg-[#0B2419] text-[#F5F1E7] font-semibold text-xs sm:text-sm rounded-xl transition shadow-xs self-start md:self-auto"
          >
            <span>View All Products</span>
            <ArrowRight className="w-4 h-4 text-[#D5F36A]" />
          </Link>
        </div>

        {/* Category Tabs for Instant In-Place Filtering */}
        <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
          {categoryTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveCategoryTab(tab.id)}
              className={`px-3.5 sm:px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                activeCategoryTab === tab.id
                  ? "bg-[#123D2A] text-[#D5F36A] shadow-xs"
                  : "bg-white text-[#0B2419] hover:bg-[#E3DDD0]/60 border border-[#E3DDD0]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Product Cards Grid: 2 columns on mobile, 4 on desktop */}
        {displayedProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {displayedProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetails={(p) => setSelectedProduct(p)}
              />
            ))}
          </div>
        ) : (
          <div className="py-12 text-center bg-white rounded-2xl border border-[#E3DDD0] p-6 space-y-2">
            <p className="font-bold text-sm text-[#0B2419]">No featured items in this filter</p>
            <p className="text-xs text-[#5F6C63]">Explore all items in this department in our complete store catalogue.</p>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#123D2A] hover:underline pt-2"
            >
              <span>Browse Full Catalogue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
}
