"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, X, ArrowRight, Tag } from "lucide-react";
import { getProducts, getCategories } from "@/lib/data-provider";
import { Product, ProductCategory } from "@/types";
import { formatINR } from "@/lib/utils";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct?: (product: Product) => void;
}

export function SearchModal({ isOpen, onClose, onSelectProduct }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);

  useEffect(() => {
    setProducts(getProducts());
    setCategories(getCategories());
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const filteredCategories = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return categories.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.shortDescription.toLowerCase().includes(q)
    );
  }, [query, categories]);

  const filteredProducts = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.categoryId.toLowerCase().includes(q)
    );
  }, [query, products]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="min-h-full flex items-start justify-center p-4 sm:p-6 md:p-20 text-center">
        <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-[#E3DDD0] text-left overflow-hidden z-10">
          {/* Search Input Bar */}
          <div className="relative flex items-center p-4 border-b border-[#E3DDD0] bg-[#FAF8F4]">
            <Search className="w-5 h-5 text-[#66736A] ml-2 shrink-0" />
            <input
              type="text"
              placeholder="Search pipes, paints, switches, water tanks, brands..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
              className="w-full bg-transparent px-4 py-2 text-sm sm:text-base text-[#0B2419] placeholder-[#66736A] focus:outline-none"
            />
            {query && (
              <button
                onClick={() => setQuery("")}
                className="p-1 text-[#66736A] hover:text-[#0B2419] mr-2"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="text-xs px-2.5 py-1 bg-[#E3DDD0]/50 hover:bg-[#E3DDD0] text-[#0B2419] font-medium rounded-md transition"
            >
              ESC
            </button>
          </div>

          {/* Results Area */}
          <div className="max-h-[60vh] overflow-y-auto p-4 space-y-4">
            {!query.trim() ? (
              <div className="py-8 text-center text-[#66736A] space-y-2">
                <p className="text-sm">Search by product name, brand, or category.</p>
                <div className="flex flex-wrap justify-center gap-2 pt-2">
                  {["Asian Paints", "Finolex", "Vectus", "Havells", "Crompton", "PVC Doors"].map(
                    (tag) => (
                      <button
                        key={tag}
                        onClick={() => setQuery(tag)}
                        className="text-xs px-3 py-1 bg-[#F5F1E7] hover:bg-[#E3DDD0] text-[#123D2A] rounded-full transition"
                      >
                        {tag}
                      </button>
                    )
                  )}
                </div>
              </div>
            ) : filteredProducts.length === 0 && filteredCategories.length === 0 ? (
              <div className="py-10 text-center text-[#66736A]">
                <p className="text-base font-medium text-[#0B2419]">No materials found for &ldquo;{query}&rdquo;</p>
                <p className="text-xs mt-1">Try searching for broader keywords like &ldquo;pipes&rdquo; or &ldquo;switches&rdquo;.</p>
              </div>
            ) : (
              <>
                {/* Matching Categories */}
                {filteredCategories.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#123D2A] flex items-center gap-1.5 px-1">
                      <Tag className="w-3.5 h-3.5" />
                      <span>Matching Categories ({filteredCategories.length})</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {filteredCategories.map((c) => (
                        <Link
                          key={c.id}
                          href={`/products?category=${c.id}`}
                          onClick={onClose}
                          className="flex items-center justify-between p-3 rounded-xl bg-[#FAF8F4] hover:bg-[#F5F1E7] border border-[#E3DDD0] transition group text-left"
                        >
                          <div>
                            <div className="text-xs font-bold text-[#0B2419] group-hover:text-[#123D2A]">
                              {c.name}
                            </div>
                            <div className="text-[11px] text-[#66736A] line-clamp-1">
                              {c.popularBrands.join(", ")}
                            </div>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#66736A] group-hover:translate-x-1 group-hover:text-[#123D2A] transition-all" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {/* Matching Products */}
                {filteredProducts.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#123D2A] flex items-center gap-1.5 px-1">
                      <span>Products ({filteredProducts.length})</span>
                    </div>
                    <div className="space-y-2">
                      {filteredProducts.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => {
                            if (onSelectProduct) {
                              onSelectProduct(p);
                              onClose();
                            }
                          }}
                          className="flex items-center gap-3 p-2.5 rounded-xl bg-white hover:bg-[#FAF8F4] border border-[#E3DDD0] transition cursor-pointer group"
                        >
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-white shrink-0 border border-[#E3DDD0]/50">
                            <Image
                              src={p.image}
                              alt={p.name}
                              fill
                              sizes="50px"
                              className="object-contain p-0.5"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-[#0B2419] group-hover:text-[#123D2A] truncate">
                              {p.name}
                            </div>
                            <div className="text-[11px] text-[#66736A]">
                              <span className="font-medium text-[#123D2A]">{p.brand}</span> · {p.unit}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-xs font-bold text-[#123D2A]">
                              {formatINR(p.price)}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
