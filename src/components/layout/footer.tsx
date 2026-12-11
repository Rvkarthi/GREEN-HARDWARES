import React from "react";
import Link from "next/link";
import { MapPin, Phone, MessageSquare, Mail, Clock } from "lucide-react";
import { getCompanyConfig, getCategories } from "@/lib/data-provider";
import { cleanPhoneForWhatsApp } from "@/lib/utils";

export function Footer() {
  const company = getCompanyConfig();
  const categories = getCategories();

  const whatsAppUrl = `https://wa.me/${cleanPhoneForWhatsApp(
    company.whatsapp
  )}?text=${encodeURIComponent(
    "Hello Green Hardwares, I am visiting your website and have a query."
  )}`;

  return (
    <footer className="bg-[#0B2419] text-[#F5F1E7] border-t border-[#123D2A] pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#123D2A]">
          {/* Brand & Tamil Tagline (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#123D2A] border border-[#D5F36A]/40 flex items-center justify-center">
                <svg viewBox="0 0 32 32" fill="none" className="w-5 h-5">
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
                </svg>
              </div>
              <span className="font-extrabold text-xl text-[#F5F1E7] tracking-tight">
                Green <span className="text-[#D5F36A]">Hardwares</span>
              </span>
            </Link>

            {/* Tamil Heritage Tagline */}
            <p className="text-sm font-semibold text-[#D5F36A] leading-relaxed">
              &ldquo;{company.tamilTagline}&rdquo;
            </p>

            <p className="text-xs text-[#F5F1E7]/70 leading-relaxed font-normal">
              {company.description}
            </p>

            <div className="pt-2">
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#123D2A] hover:bg-[#1A543A] text-[#D5F36A] text-xs font-bold transition border border-[#D5F36A]/30"
              >
                <MessageSquare className="w-3.5 h-3.5 fill-[#D5F36A]" />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>

          {/* Product Categories (4 cols) */}
          <div className="lg:col-span-4 space-y-3">
            <h3 className="font-bold text-xs uppercase tracking-widest text-[#D5F36A]">
              Material Categories
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-2 gap-y-1.5 text-xs text-[#F5F1E7]/70">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={`/products?category=${c.id}`}
                  className="hover:text-[#D5F36A] transition-colors truncate py-1"
                >
                  {c.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Quick Links & Contact Details (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="font-bold text-xs uppercase tracking-widest text-[#D5F36A]">
              Store & Counter Info
            </h3>

            <div className="space-y-2.5 text-xs text-[#F5F1E7]/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D5F36A] shrink-0 mt-0.5" />
                <span>
                  {company.address.street}, {company.address.landmark}, {company.address.city}, {company.address.state} — {company.address.pincode}
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D5F36A] shrink-0" />
                <a href={`tel:${company.phone}`} className="hover:text-white transition">
                  {company.phone}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D5F36A] shrink-0" />
                <span>{company.email}</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-[#D5F36A] shrink-0 mt-0.5" />
                <div>
                  {company.businessHours.map((h, i) => (
                    <p key={i} className="text-[11px]">
                      {h.days}: {h.hours}
                    </p>
                  ))}
                </div>
              </div>
            </div>

            {/* Local SEO Delta Towns */}
            <div className="pt-2 border-t border-white/10">
              <span className="text-[10px] uppercase font-bold tracking-wider text-[#D5F36A] block mb-1">
                Site Delivery Across Delta:
              </span>
              <p className="text-[11px] text-[#F5F1E7]/70 leading-relaxed">
                <Link href="/#areas-served" className="hover:text-[#D5F36A] underline decoration-[#D5F36A]/40">Mayiladuthurai</Link> ·{" "}
                <Link href="/#areas-served" className="hover:text-[#D5F36A] underline decoration-[#D5F36A]/40">Kuthalam</Link> ·{" "}
                <Link href="/#areas-served" className="hover:text-[#D5F36A] underline decoration-[#D5F36A]/40">Kumbakonam</Link> ·{" "}
                <Link href="/#areas-served" className="hover:text-[#D5F36A] underline decoration-[#D5F36A]/40">Tanjore (Thanjavur)</Link> ·{" "}
                <Link href="/#areas-served" className="hover:text-[#D5F36A] underline decoration-[#D5F36A]/40">Nagapattinam</Link>
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Disclaimer & Copyright */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#F5F1E7]/60">
          <p className="text-center md:text-left max-w-2xl leading-relaxed text-[11px]">
            © {new Date().getFullYear()} Green Hardwares. All rights reserved. Registered hardware store in Tamil Nadu, India.
            Product listings and stock representations are for catalogue demonstration.
          </p>

          <div className="flex items-center gap-4 text-[11px]">
            <Link href="/" className="hover:text-white transition">Home</Link>
            <span>·</span>
            <Link href="/products" className="hover:text-white transition">Products</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
