"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, ShoppingCart } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { SearchModal } from "@/components/layout/search-modal";

export function BottomNav() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const pathname = usePathname();
  const { totalItemCount, setIsCartOpen } = useCart();

  const isHomeActive = pathname === "/";

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return (
    <>
      {/* Global Search Dialog Modal (opened from bottom nav) */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* Mobile Bottom Navigation Bar: Home (left) · Search (center) · Cart (right) */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0B2419] border-t border-[#123D2A] pb-[env(safe-area-inset-bottom)]"
        aria-label="Mobile bottom navigation"
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-3 items-stretch">
            {/* Home — Left */}
            <Link
              href="/"
              className={`flex flex-col items-center gap-0.5 pt-2.5 pb-2 rounded-t-xl transition ${
                isHomeActive ? "text-[#D5F36A]" : "text-[#F5F1E7]/70 hover:text-[#F5F1E7]"
              }`}
              aria-label="Home"
            >
              <Home className="w-6 h-6" />
              <span className="text-[10px] font-semibold tracking-wide">Home</span>
            </Link>

            {/* Search — Center */}
            <button
              onClick={() => setIsSearchOpen(true)}
              className="flex flex-col items-center gap-0.5 pt-2.5 pb-2 rounded-t-xl text-[#F5F1E7]/70 hover:text-[#F5F1E7] transition"
              aria-label="Open search"
            >
              <Search className="w-6 h-6" />
              <span className="text-[10px] font-semibold tracking-wide">Search</span>
            </button>

            {/* Cart — Right (last) */}
            <button
              onClick={() => setIsCartOpen(true)}
              className="relative flex flex-col items-center gap-0.5 pt-2.5 pb-2 rounded-t-xl text-[#F5F1E7]/70 hover:text-[#F5F1E7] transition"
              aria-label="Open shopping cart"
            >
              <span className="relative">
                <ShoppingCart className="w-6 h-6" />
                {isMounted && totalItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-[#D5F36A] text-[#0B2419] font-bold text-[10px] rounded-full flex items-center justify-center shadow-md">
                    {totalItemCount}
                  </span>
                )}
              </span>
              <span className="text-[10px] font-semibold tracking-wide">Cart</span>
            </button>
          </div>
        </div>
      </nav>
    </>
  );
}
