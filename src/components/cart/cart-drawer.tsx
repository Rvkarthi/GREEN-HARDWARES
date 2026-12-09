"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X, Trash2, Plus, Minus, MessageSquare, ShoppingCart, ArrowRight } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { formatINR } from "@/lib/utils";

export function CartDrawer() {
  const {
    items,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalItemCount,
    subtotal,
    hasEnquiryItems,
    generateWhatsAppOrderUrl,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [notes, setNotes] = useState("");

  if (!isCartOpen) return null;

  const handleWhatsAppCheckout = () => {
    if (items.length === 0) return;
    const url = generateWhatsAppOrderUrl(customerName, notes);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md bg-[#FAF8F4] text-[#0B2419] shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-5 border-b border-[#E3DDD0] bg-[#F5F1E7] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#123D2A] text-[#D5F36A] flex items-center justify-center font-bold">
                <ShoppingCart className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-bold text-lg text-[#0B2419]">Your Cart</h2>
                <p className="text-xs text-[#5F6C63]">
                  {totalItemCount} {totalItemCount === 1 ? "item" : "items"} selected
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsCartOpen(false)}
              className="p-2 rounded-lg text-[#5F6C63] hover:text-[#0B2419] hover:bg-black/5 transition"
              aria-label="Close Cart"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
                <div className="w-16 h-16 rounded-full bg-[#E3DDD0]/50 flex items-center justify-center text-[#5F6C63] mb-4">
                  <ShoppingCart className="w-8 h-8 opacity-40" />
                </div>
                <h3 className="font-semibold text-lg text-[#0B2419] mb-1">Your cart is empty</h3>
                <p className="text-sm text-[#5F6C63] max-w-xs mb-6">
                  Explore our premium hardware, plumbing, paints, and electrical materials to add items.
                </p>
                <button
                  onClick={() => setIsCartOpen(false)}
                  className="px-5 py-2.5 bg-[#123D2A] text-[#F5F1E7] rounded-xl text-sm font-medium hover:bg-[#1A543A] transition"
                >
                  Start Browsing
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  {items.map((item) => {
                    const p = item.product;
                    return (
                      <div
                        key={p.id}
                        className="bg-white rounded-xl p-3 border border-[#E3DDD0] flex gap-3 shadow-xs"
                      >
                        <div className="relative w-18 h-18 rounded-lg overflow-hidden bg-white shrink-0 border border-[#E3DDD0]/60">
                          <Image
                            src={p.image}
                            alt={p.name}
                            fill
                            sizes="80px"
                            className="object-contain p-1"
                          />
                        </div>

                        <div className="flex-1 min-w-0 flex flex-col justify-between">
                          <div>
                            <div className="flex items-start justify-between gap-1">
                              <h4 className="font-semibold text-xs sm:text-sm text-[#0B2419] line-clamp-1">
                                {p.name}
                              </h4>
                              <button
                                onClick={() => removeFromCart(p.id)}
                                className="text-red-500 hover:text-red-700 p-1 shrink-0 transition"
                                title="Remove item"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <p className="text-[11px] text-[#5F6C63]">
                              Brand: <span className="font-medium text-[#0B2419]">{p.brand}</span> · {p.unit}
                            </p>
                          </div>

                          <div className="flex items-center justify-between mt-2 pt-2 border-t border-[#F5F1E7]">
                            <div className="text-xs font-bold text-[#123D2A]">
                              {typeof p.price === "number" ? (
                                formatINR(p.price * item.quantity)
                              ) : (
                                <span className="text-[#5F6C63] font-normal italic">
                                  Enquire for Price
                                </span>
                              )}
                            </div>

                            <div className="flex items-center border border-[#E3DDD0] rounded-lg bg-[#FAF8F4] overflow-hidden">
                              <button
                                onClick={() => updateQuantity(p.id, item.quantity - 1)}
                                className="p-1 hover:bg-[#E3DDD0] transition"
                                aria-label="Decrease quantity"
                              >
                                <Minus className="w-3 h-3 text-[#0B2419]" />
                              </button>
                              <span className="px-2 text-xs font-semibold text-[#0B2419]">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(p.id, item.quantity + 1)}
                                className="p-1 hover:bg-[#E3DDD0] transition"
                                aria-label="Increase quantity"
                              >
                                <Plus className="w-3 h-3 text-[#0B2419]" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Clear Cart Button */}
                <div className="flex justify-end pt-1">
                  <button
                    onClick={clearCart}
                    className="text-xs text-red-600 hover:underline flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Clear Cart
                  </button>
                </div>

                {/* Customer Details Form */}
                <div className="bg-white p-4 rounded-xl border border-[#E3DDD0] space-y-3 mt-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#123D2A]">
                    Optional Order Details
                  </h4>
                  <div>
                    <label className="block text-[11px] font-medium text-[#5F6C63] mb-1">
                      Your Name / Contractor Business
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Ramesh Kumar"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-[#E3DDD0] rounded-lg bg-[#FAF8F4] focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#5F6C63] mb-1">
                      Delivery Location / Specific Inquiries
                    </label>
                    <textarea
                      rows={2}
                      placeholder="e.g. Need delivery to site near Palani Road. Check if 50m roll is available."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full text-xs px-3 py-2 border border-[#E3DDD0] rounded-lg bg-[#FAF8F4] focus:outline-none focus:ring-1 focus:ring-[#123D2A] resize-none"
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer Checkout */}
          {items.length > 0 && (
            <div className="p-5 border-t border-[#E3DDD0] bg-[#F5F1E7] space-y-3">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-sm font-semibold text-[#0B2419]">
                  <span>Estimated Total:</span>
                  <span className="text-base text-[#123D2A]">
                    {subtotal > 0 ? formatINR(subtotal) : "Enquiry Pricing"}
                  </span>
                </div>
                {hasEnquiryItems && (
                  <p className="text-[11px] text-[#5F6C63]">
                    * Cart contains items priced on enquiry. Total excludes these items.
                  </p>
                )}
              </div>

              <button
                onClick={handleWhatsAppCheckout}
                className="w-full py-3.5 px-4 bg-[#123D2A] text-[#D5F36A] hover:bg-[#0B2419] font-bold rounded-xl flex items-center justify-center gap-2 shadow-md transition group"
              >
                <MessageSquare className="w-5 h-5 fill-[#D5F36A]" />
                <span>Order via WhatsApp</span>
                <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
              </button>

              <p className="text-[10px] text-center text-[#5F6C63] leading-tight">
                Clicking opens WhatsApp with your itemized bill. Green Hardwares staff will review stock, delivery details, and final payment with you directly.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
