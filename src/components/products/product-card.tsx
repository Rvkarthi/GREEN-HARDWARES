"use client";

import React, { useState } from "react";
import { ShoppingCart, Check, Eye } from "lucide-react";
import { Product } from "@/types";
import { formatINR } from "@/lib/utils";
import { useCart } from "@/context/cart-context";
import { LazyImage } from "@/components/ui/lazy-image";

interface ProductCardProps {
  product: Product;
  onOpenDetails: (product: Product) => void;
}

export function ProductCard({ product, onOpenDetails }: ProductCardProps) {
  const { addToCart } = useCart();
  const [isAdded, setIsAdded] = useState(false);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    addToCart(product, 1);
    setIsAdded(true);
    setTimeout(() => setIsAdded(false), 1200);
  };

  return (
    <div
      onClick={() => onOpenDetails(product)}
      className="group relative bg-white rounded-2xl border border-[#E3DDD0] overflow-hidden hover:border-[#123D2A] hover:shadow-xl transition-all duration-200 flex flex-col justify-between cursor-pointer active:scale-99"
    >
      {/* Top Media Area */}
      <div className="relative w-full h-36 sm:h-48 md:h-52 bg-white overflow-hidden border-b border-[#E3DDD0]/50 flex items-center justify-center p-2">
        <LazyImage
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          quality={60}
          className="object-contain p-2 transition-transform duration-300 group-hover:scale-105"
        />

        {/* Brand & Stock Badges */}
        <div className="absolute top-2 left-2 sm:top-2.5 sm:left-2.5 flex flex-wrap gap-1 z-10">
          <span className="px-2 py-0.5 bg-[#123D2A]/90 backdrop-blur-xs text-[#D5F36A] font-bold text-[9px] sm:text-[10px] rounded-md tracking-wider uppercase shadow-xs">
            {product.brand}
          </span>
          {product.availability === "in_stock" ? (
            <span className="px-1.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[9px] sm:text-[10px] rounded-md hidden xs:inline-block">
              In Stock
            </span>
          ) : (
            <span className="px-1.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 font-semibold text-[9px] sm:text-[10px] rounded-md hidden xs:inline-block">
              On Order
            </span>
          )}
        </div>

        {/* Quick View Hover Overlay Button on Desktop */}
        <div className="absolute inset-0 bg-[#0B2419]/20 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:flex items-center justify-center pointer-events-none">
          <span className="px-3 py-1.5 bg-white/95 text-[#0B2419] font-semibold text-xs rounded-lg shadow flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#123D2A]" />
            View Details
          </span>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2.5">
        <div>
          <span className="text-[10px] sm:text-[11px] font-medium text-[#5F6C63] uppercase tracking-wider block mb-0.5">
            {product.unit}
          </span>
          <h3 className="font-bold text-xs sm:text-sm md:text-base text-[#0B2419] group-hover:text-[#123D2A] transition-colors line-clamp-2 leading-snug">
            {product.name}
          </h3>
          <p className="text-[11px] sm:text-xs text-[#5F6C63] line-clamp-2 mt-1 leading-relaxed hidden sm:block">
            {product.description}
          </p>
        </div>

        {/* Price & Action Row */}
        <div className="pt-2 sm:pt-3 border-t border-[#F5F1E7] flex items-center justify-between gap-1.5">
          <div className="min-w-0">
            <div className="text-[10px] sm:text-xs text-[#5F6C63] leading-none mb-0.5">Price</div>
            <div className="text-xs sm:text-sm md:text-base font-extrabold text-[#123D2A] leading-snug">
              {typeof product.price === "number" ? (
                formatINR(product.price)
              ) : (
                <span className="text-[10px] sm:text-xs font-semibold text-[#5F6C63] italic">
                  Enquire
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {/* Quick Add To Cart Button */}
            <button
              type="button"
              onClick={handleQuickAdd}
              suppressHydrationWarning
              className={`px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-xs font-semibold flex items-center gap-1 sm:gap-1.5 transition-all shadow-xs cursor-pointer ${
                isAdded
                  ? "bg-emerald-600 text-white"
                  : "bg-[#123D2A] hover:bg-[#0B2419] text-[#D5F36A]"
              }`}
              title="Add item to cart"
            >
              {isAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span className="hidden xs:inline text-[11px] sm:text-xs">Added</span>
                </>
              ) : (
                <>
                  <ShoppingCart className="w-3.5 h-3.5" />
                  <span className="text-[11px] sm:text-xs">Add</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
