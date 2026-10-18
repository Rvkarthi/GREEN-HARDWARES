"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ShoppingBag, Check, Eye } from "lucide-react";
import { Product } from "@/types";
import { formatINR } from "@/lib/utils";
import { useCart } from "@/context/cart-context";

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
      className="group relative bg-white rounded-2xl border border-[#E3DDD0] overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col justify-between cursor-pointer"
    >
      {/* Top Media Area */}
      <div className="relative w-full h-52 bg-white overflow-hidden border-b border-[#E3DDD0]/50">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-contain p-2 transition-transform duration-500 group-hover:scale-105"
        />

        {/* Brand & Stock Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <span className="px-2.5 py-1 bg-[#123D2A]/90 backdrop-blur-xs text-[#D5F36A] font-bold text-[10px] rounded-md tracking-wider uppercase shadow">
            {product.brand}
          </span>
          {product.availability === "in_stock" ? (
            <span className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[10px] rounded-md">
              In Stock
            </span>
          ) : (
            <span className="px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 font-semibold text-[10px] rounded-md">
              On Order
            </span>
          )}
        </div>

        {/* Quick View Hover Overlay Button */}
        <div className="absolute inset-0 bg-[#0B2419]/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
          <span className="px-3 py-1.5 bg-white/95 text-[#0B2419] font-semibold text-xs rounded-lg shadow flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5 text-[#123D2A]" />
            View Details
          </span>
        </div>
      </div>

      {/* Content Area */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <span className="text-[11px] font-medium text-[#66736A] uppercase tracking-wider block mb-1">
            {product.unit}
          </span>
          <h3 className="font-bold text-sm sm:text-base text-[#0B2419] group-hover:text-[#123D2A] transition-colors line-clamp-2 leading-snug">
            {product.name}
          </h3>
          <p className="text-xs text-[#66736A] line-clamp-2 mt-1 leading-relaxed">
            {product.description}
          </p>
        </div>

        {/* Price & Action Row */}
        <div className="pt-3 border-t border-[#F5F1E7] flex items-center justify-between gap-2">
          <div>
            <div className="text-xs text-[#66736A]">Price</div>
            <div className="text-sm sm:text-base font-extrabold text-[#123D2A]">
              {typeof product.price === "number" ? (
                formatINR(product.price)
              ) : (
                <span className="text-xs font-semibold text-[#66736A] italic">
                  Enquire for Price
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleQuickAdd}
            suppressHydrationWarning
            className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all shadow-xs ${
              isAdded
                ? "bg-emerald-600 text-white"
                : "bg-[#F5F1E7] hover:bg-[#123D2A] text-[#123D2A] hover:text-[#D5F36A]"
            }`}
            title="Add item to cart"
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
