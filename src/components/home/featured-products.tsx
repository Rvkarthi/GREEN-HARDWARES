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

  const featured = products.filter((p) => p.featured).slice(0, 8);

  return (
    <section className="py-20 bg-[#FAF8F4] border-t border-[#E3DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#123D2A] bg-[#E3DDD0]/60 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-[#123D2A]" />
              HANDPICKED QUALITY
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B2419] tracking-tight">
              Featured Materials & Equipment
            </h2>
            <p className="text-sm text-[#66736A] max-w-xl">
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

        {/* Product Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenDetails={(p) => setSelectedProduct(p)}
            />
          ))}
        </div>
      </div>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
}
