"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X, Check, ShoppingBag, MessageSquare, Plus, Minus, ShieldCheck, Tag, Info } from "lucide-react";
import { Product } from "@/types";
import { formatINR, cleanPhoneForWhatsApp } from "@/lib/utils";
import { useCart } from "@/context/cart-context";
import { getCompanyConfig } from "@/lib/data-provider";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductDetailModal({ product, onClose }: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [isAddedFeedback, setIsAddedFeedback] = useState(false);
  const { addToCart } = useCart();
  const company = getCompanyConfig();

  if (!product) return null;

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setIsAddedFeedback(true);
    setTimeout(() => {
      setIsAddedFeedback(false);
      onClose();
    }, 600);
  };

  const handleDirectWhatsApp = () => {
    const phone = cleanPhoneForWhatsApp(company.whatsapp);
    const message = `*Product Inquiry — Green Hardwares*\n\nI am interested in:\n*${product.name}*\nBrand: ${product.brand}\nUnit: ${product.unit}\nQuantity required: ${quantity}\n\nPlease share current price and stock status.`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="min-h-full flex items-center justify-center p-4 sm:p-6 text-center">
        <div className="relative w-full max-w-3xl bg-[#FAF8F4] rounded-2xl shadow-2xl border border-[#E3DDD0] text-left overflow-hidden z-10 my-8">
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2 rounded-full bg-white/80 hover:bg-white text-[#0B2419] shadow transition"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Image Section */}
            <div className="relative min-h-[280px] md:min-h-full bg-white p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-[#E3DDD0]">
              <div className="relative w-full h-64 md:h-80 rounded-xl overflow-hidden">
                <Image
                  src={product.image}
                  alt={product.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 400px"
                  className="object-contain p-3"
                />
              </div>

              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                <span className="px-3 py-1 rounded-full bg-[#123D2A] text-[#D5F36A] text-xs font-bold shadow">
                  {product.brand}
                </span>
                {product.availability === "in_stock" ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-semibold border border-emerald-300">
                    In Stock
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-semibold border border-amber-300">
                    Available on Order
                  </span>
                )}
              </div>
            </div>

            {/* Product Details Section */}
            <div className="p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-[#66736A]">
                  <Tag className="w-3.5 h-3.5 text-[#123D2A]" />
                  <span className="capitalize">{product.categoryId.replace("-", " ")}</span>
                  <span>·</span>
                  <span>{product.unit}</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold text-[#0B2419] leading-snug">
                  {product.name}
                </h3>

                {/* Price Display */}
                <div className="flex items-baseline gap-2 pt-1">
                  {typeof product.price === "number" ? (
                    <>
                      <span className="text-2xl font-extrabold text-[#123D2A]">
                        {formatINR(product.price)}
                      </span>
                      <span className="text-xs text-[#66736A]">/ {product.unit}</span>
                    </>
                  ) : (
                    <span className="text-lg font-bold text-[#123D2A] italic">
                      Price on Enquiry
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[#66736A] leading-relaxed">
                  {product.description}
                </p>

                {/* Key Features */}
                {product.features && product.features.length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2419]">
                      Key Highlights:
                    </h4>
                    <ul className="space-y-1">
                      {product.features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-[#0B2419]">
                          <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0 mt-0.5" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Specifications */}
                {product.specifications && Object.keys(product.specifications).length > 0 && (
                  <div className="space-y-1.5 pt-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B2419]">
                      Specifications:
                    </h4>
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 bg-white p-3 rounded-lg border border-[#E3DDD0] text-xs">
                      {Object.entries(product.specifications).map(([key, value]) => (
                        <div key={key}>
                          <span className="text-[#66736A] block text-[10px] uppercase font-semibold">
                            {key}
                          </span>
                          <span className="text-[#0B2419] font-medium">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="space-y-3 pt-3 border-t border-[#E3DDD0]">
                <div className="flex items-center gap-3">
                  {/* Quantity Counter */}
                  <div className="flex items-center border border-[#E3DDD0] rounded-xl bg-white overflow-hidden shadow-xs">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="p-2 hover:bg-[#FAF8F4] transition"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4 text-[#0B2419]" />
                    </button>
                    <span className="px-3 text-sm font-bold text-[#0B2419] min-w-[32px] text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity(quantity + 1)}
                      className="p-2 hover:bg-[#FAF8F4] transition"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4 text-[#0B2419]" />
                    </button>
                  </div>

                  {/* Add To Cart Button */}
                  <button
                    onClick={handleAddToCart}
                    className="flex-1 py-2.5 px-4 bg-[#123D2A] text-[#F5F1E7] hover:bg-[#0B2419] font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition shadow"
                  >
                    {isAddedFeedback ? (
                      <>
                        <Check className="w-4 h-4 text-[#D5F36A]" />
                        <span>Added to Cart!</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4 text-[#D5F36A]" />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Direct WhatsApp Inquiry */}
                <button
                  onClick={handleDirectWhatsApp}
                  className="w-full py-2.5 px-4 bg-[#D5F36A] text-[#0B2419] hover:bg-[#C5E558] font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <MessageSquare className="w-4 h-4 fill-[#0B2419]" />
                  <span>Ask Store on WhatsApp</span>
                </button>

                {/* Demo Notice */}
                <div className="flex items-center gap-1.5 text-[10px] text-[#66736A] justify-center pt-1">
                  <Info className="w-3 h-3 text-[#123D2A]" />
                  <span>Representative demo catalogue item. Confirm actual stock via WhatsApp.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
