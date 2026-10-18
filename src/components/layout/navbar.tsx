"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Search,
  ShoppingBag,
  MessageSquare,
  Menu,
  X,
  ArrowUpRight,
  Home,
  Grid2X2,
  Package,
  Tag,
  Info,
  Phone,
  ShoppingCart,
} from "lucide-react";
import { useCart } from "@/context/cart-context";
import { cleanPhoneForWhatsApp } from "@/lib/utils";
import { getCompanyConfig, defaultCompany } from "@/lib/data-provider";
import { CompanyConfig } from "@/types";
import { SearchModal } from "@/components/layout/search-modal";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Categories", href: "/#categories" },
  { name: "Products", href: "/products" },
  { name: "Brands", href: "/#brands" },
  { name: "About Us", href: "/#about" },
  { name: "Contact", href: "/#contact" },
];

const mobileNavLinks = [
  { name: "Home", href: "/", icon: Home },
  { name: "Categories", href: "/#categories", icon: Grid2X2 },
  { name: "Products", href: "/products", icon: Package },
  { name: "Brands", href: "/#brands", icon: Tag },
  { name: "About Us", href: "/#about", icon: Info },
  { name: "Contact", href: "/#contact", icon: Phone },
  { name: "Cart", href: "#cart", icon: ShoppingCart },
];

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [company, setCompany] = useState<CompanyConfig>(defaultCompany);
  const [isMounted, setIsMounted] = useState(false);
  const pathname = usePathname();
  const { totalItemCount, setIsCartOpen } = useCart();

  // Determine the active nav item from the current URL hash/pathname
  const getActiveFromUrl = (): string => {
    if (typeof window === "undefined") return "Home";
    const hash = window.location.hash; // e.g. "#brands"
    if (hash) {
      // Find the nav link whose href ends with the current hash
      const match = navLinks.find((link) => link.href.endsWith(hash));
      if (match) return match.name;
    }
    // No hash — if we're on "/" it's Home, otherwise let Products logic handle it
    return "Home";
  };

  const [activeItem, setActiveItem] = useState<string>("Home");

  useEffect(() => {
    setIsMounted(true);
    setCompany(getCompanyConfig());

    // Sync active item with the actual URL on mount (covers page refresh on /#brands etc.)
    setActiveItem(getActiveFromUrl());

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);

    const handleDataUpdate = () => {
      setCompany(getCompanyConfig());
    };
    window.addEventListener("gh-data-updated", handleDataUpdate);

    // Listen for hash changes (browser back/forward, or programmatic navigation)
    const handleHashChange = () => {
      setActiveItem(getActiveFromUrl());
    };
    window.addEventListener("hashchange", handleHashChange);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("gh-data-updated", handleDataUpdate);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, []);

  const whatsAppUrl = `https://wa.me/${cleanPhoneForWhatsApp(
    company.whatsapp
  )}?text=${encodeURIComponent(
    "Hello Green Hardwares, I would like to inquire about building materials and products."
  )}`;

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? "bg-[#0B2419]/95 backdrop-blur-md shadow-lg border-b border-[#123D2A]/80 py-3"
            : "bg-[#0B2419] py-4 border-b border-white/10"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-[#123D2A] border border-[#D5F36A]/40 flex items-center justify-center transition-transform group-hover:scale-105 shadow-md">
                <svg
                  viewBox="0 0 32 32"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="w-6 h-6"
                >
                  <path
                    d="M5 14L16 5L27 14V26C27 26.5523 26.5523 27 26 27H6C5.44772 27 5 26.5523 5 26V14Z"
                    stroke="#F5F1E7"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M16 27V15C16 12 19 10 22 10C22 13 20 16 16 17"
                    stroke="#D5F36A"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="16" cy="19" r="1.5" fill="#D5F36A" />
                </svg>
              </div>

              <div>
                <span className="font-extrabold text-lg sm:text-xl text-[#F5F1E7] tracking-tight block leading-tight">
                  Green <span className="text-[#D5F36A]">Hardwares</span>
                </span>
                <span className="text-[10px] tracking-wider uppercase text-[#F5F1E7]/70 font-semibold block">
                  Building Materials &amp; Tools
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
              {navLinks.map((link) => {
                // Products: use actual pathname so back/forward works reliably
                // All others: use last-clicked item name only
                const isActive =
                  link.href === "/products"
                    ? pathname === "/products"
                    : activeItem === link.name && pathname !== "/products";
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setActiveItem(link.name)}
                    aria-current={isActive ? "page" : undefined}
                    className={`text-sm font-medium transition-colors hover:text-[#D5F36A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D5F36A] rounded-sm ${
                      isActive ? "text-[#D5F36A]" : "text-[#F5F1E7]/80"
                    }`}
                  >
                    {link.name}
                  </Link>
                );
              })}
            </nav>

            {/* Right Action Icons & WhatsApp CTA */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Search */}
              <button
                onClick={() => setIsSearchOpen(true)}
                suppressHydrationWarning
                className="p-2 sm:p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#F5F1E7] transition border border-white/10"
                aria-label="Open search dialog"
                title="Search products and categories"
              >
                <Search className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Cart */}
              <button
                onClick={() => setIsCartOpen(true)}
                suppressHydrationWarning
                className="relative p-2 sm:p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#F5F1E7] transition border border-white/10"
                aria-label="Open shopping cart"
                title="View cart items"
              >
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                {isMounted && totalItemCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 bg-[#D5F36A] text-[#0B2419] font-bold text-[11px] rounded-full flex items-center justify-center shadow-md">
                    {totalItemCount}
                  </span>
                )}
              </button>

              {/* WhatsApp CTA */}
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-[#D5F36A] hover:bg-[#C5E558] text-[#0B2419] font-bold text-xs sm:text-sm rounded-xl transition shadow-md"
              >
                <MessageSquare className="w-4 h-4 fill-[#0B2419]" />
                <span>WhatsApp</span>
              </a>

              {/* Mobile Hamburger */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-xl bg-white/5 text-[#F5F1E7] border border-white/10 hover:bg-white/10 transition"
                aria-label="Toggle mobile menu"
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? (
                  <X className="w-5 h-5 text-[#D5F36A]" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-[#0B2419] border-t border-white/10 px-4 pt-4 pb-6 space-y-3">
            <nav className="space-y-1" aria-label="Mobile navigation">
              {mobileNavLinks.map((link) => {
                const isActive = activeItem === link.name;
                const Icon = link.icon;

                if (link.href === "#cart") {
                  return (
                    <button
                      key={link.name}
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        setIsCartOpen(true);
                      }}
                      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-[#F5F1E7] hover:bg-[#123D2A] hover:text-[#D5F36A] transition"
                    >
                      <Icon className="w-4 h-4 text-[#D5F36A]" />
                      <span>{link.name}</span>
                      {isMounted && totalItemCount > 0 && (
                        <span className="ml-auto min-w-[20px] h-[20px] px-1 bg-[#D5F36A] text-[#0B2419] font-bold text-[11px] rounded-full flex items-center justify-center">
                          {totalItemCount}
                        </span>
                      )}
                    </button>
                  );
                }

                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => {
                      setActiveItem(link.name);
                      setIsMobileMenuOpen(false);
                    }}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                      isActive
                        ? "bg-[#123D2A] text-[#D5F36A]"
                        : "text-[#F5F1E7] hover:bg-[#123D2A] hover:text-[#D5F36A]"
                    }`}
                  >
                    <Icon className="w-4 h-4 text-[#D5F36A]" />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-white/10 space-y-2">
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 bg-[#D5F36A] text-[#0B2419] font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow"
              >
                <MessageSquare className="w-4 h-4 fill-[#0B2419]" />
                <span>WhatsApp ({company.phone})</span>
              </a>

              <Link
                href="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-center text-xs text-[#F5F1E7]/60 hover:text-[#F5F1E7] py-2"
              >
                Admin Store Panel Demo <ArrowUpRight className="inline w-3 h-3 ml-0.5" />
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Global Search Dialog Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </>
  );
}
