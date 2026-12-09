import React from "react";
import Link from "next/link";
import { Award, ArrowRight } from "lucide-react";

export function BrandsSection() {
  const row1Brands = [
    { name: "Asian Paints", category: "Paints & Wall Emulsions" },
    { name: "Vectus", category: "Overhead Water Tanks" },
    { name: "Finolex", category: "CPVC & PVC Pipes" },
    { name: "Havells", category: "Modular Switches & Wire" },
    { name: "Jaquar", category: "Chrome Bath Fittings" },
    { name: "Dr. Fixit", category: "Waterproofing Chemicals" },
    { name: "Bosch", category: "Power Tools & Machinery" },
    { name: "Supreme", category: "Drainage & Plumbing" },
    { name: "UltraTech", category: "Structural Cement" },
    { name: "Tata Tiscon", category: "TMT Rebars & Steel" },
  ];

  const row2Brands = [
    { name: "Ashirvad", category: "FlowGuard CPVC Systems" },
    { name: "Crompton", category: "Motors & Water Pumps" },
    { name: "Godrej", category: "Locks & Security Hardware" },
    { name: "Pidilite", category: "Fevicol & M-Seal Adhesives" },
    { name: "Sintex", category: "PVC Waterproof Doors" },
    { name: "Polycab", category: "Wires & Distribution" },
    { name: "Parryware", category: "Sanitaryware & Faucets" },
    { name: "Stanley", category: "Hand Tools & Measuring" },
    { name: "Birla White", category: "Wall Care Putty" },
    { name: "Astral", category: "Piping & Drainage Systems" },
  ];

  // Triplicate the lists to create a seamless infinite scrolling loop
  const infiniteRow1 = [...row1Brands, ...row1Brands, ...row1Brands];
  const infiniteRow2 = [...row2Brands, ...row2Brands, ...row2Brands];

  return (
    <section id="brands" className="py-16 sm:py-24 bg-[#F5F1E7] border-t border-[#E3DDD0] overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 sm:mb-14">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#123D2A] bg-[#E3DDD0]/50 px-3.5 py-1 rounded-full">
            <Award className="w-3.5 h-3.5 text-[#123D2A]" />
            AUTHENTIC SOURCING
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0B2419] tracking-tight">
            Popular & Trusted Brands
          </h2>
          <p className="text-xs sm:text-sm text-[#5F6C63] max-w-lg mx-auto">
            Directly sourced certified building materials & hardware from India&apos;s leading manufacturers.
          </p>
        </div>
      </div>

      {/* 2-Row Infinite Text Scroll Marquee */}
      <div className="relative w-full overflow-hidden space-y-4 sm:space-y-6">
        {/* Soft edge fade masks */}
        <div className="pointer-events-none absolute left-0 top-0 bottom-0 w-16 sm:w-36 bg-gradient-to-r from-[#F5F1E7] via-[#F5F1E7]/80 to-transparent z-10" />
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-16 sm:w-36 bg-gradient-to-l from-[#F5F1E7] via-[#F5F1E7]/80 to-transparent z-10" />

        {/* Row 1: Leftward Infinite Scroll */}
        <div className="flex overflow-hidden">
          <div className="animate-marquee-left flex items-center gap-3 sm:gap-4 py-1">
            {infiniteRow1.map((b, i) => (
              <Link
                key={`row1-${b.name}-${i}`}
                href={`/products?search=${encodeURIComponent(b.name)}`}
                className="group inline-flex items-center gap-2.5 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-full bg-white/90 hover:bg-[#123D2A] border border-[#E3DDD0] hover:border-[#123D2A] text-[#0B2419] hover:text-[#F5F1E7] shadow-sm hover:shadow-md transition-all duration-200 shrink-0 cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-[#123D2A] group-hover:bg-[#D5F36A] transition-colors" />
                <span className="font-extrabold text-sm sm:text-base tracking-tight whitespace-nowrap">
                  {b.name}
                </span>
                <span className="text-[11px] sm:text-xs text-[#5F6C63] group-hover:text-[#D5F36A]/90 font-medium whitespace-nowrap border-l border-[#E3DDD0] group-hover:border-white/20 pl-2.5 sm:pl-3">
                  {b.category}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Row 2: Rightward Infinite Scroll (Opposite Direction) */}
        <div className="flex overflow-hidden">
          <div className="animate-marquee-right flex items-center gap-3 sm:gap-4 py-1">
            {infiniteRow2.map((b, i) => (
              <Link
                key={`row2-${b.name}-${i}`}
                href={`/products?search=${encodeURIComponent(b.name)}`}
                className="group inline-flex items-center gap-2.5 sm:gap-3 px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-full bg-white/90 hover:bg-[#123D2A] border border-[#E3DDD0] hover:border-[#123D2A] text-[#0B2419] hover:text-[#F5F1E7] shadow-sm hover:shadow-md transition-all duration-200 shrink-0 cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-[#123D2A] group-hover:bg-[#D5F36A] transition-colors" />
                <span className="font-extrabold text-sm sm:text-base tracking-tight whitespace-nowrap">
                  {b.name}
                </span>
                <span className="text-[11px] sm:text-xs text-[#5F6C63] group-hover:text-[#D5F36A]/90 font-medium whitespace-nowrap border-l border-[#E3DDD0] group-hover:border-white/20 pl-2.5 sm:pl-3">
                  {b.category}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 sm:mt-12 text-center px-4">
        <Link
          href="/products"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#123D2A] hover:text-[#0B2419] transition group"
        >
          <span>Browse complete brand inventory in catalogue</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
