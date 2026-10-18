import React from "react";
import Link from "next/link";
import { Award, ArrowRight } from "lucide-react";

export function BrandsSection() {
  const brands = [
    { name: "Asian Paints", category: "Paints & Emulsions" },
    { name: "Vectus", category: "Overhead Water Tanks" },
    { name: "Finolex", category: "CPVC & PVC Pipes" },
    { name: "Ashirvad", category: "Plumbing & SWR Systems" },
    { name: "Havells", category: "Modular Switches & Wire" },
    { name: "Crompton", category: "Motors & Water Pumps" },
    { name: "Jaquar", category: "Chrome Bath Fittings" },
    { name: "Godrej", category: "Locks & Architectural Hardware" },
    { name: "Dr. Fixit", category: "Waterproofing Chemicals" },
    { name: "Pidilite", category: "Fevicol & M-Seal Adhesives" },
    { name: "Bosch", category: "Power Tools & Machinery" },
    { name: "Sintex", category: "PVC Waterproof Doors" },
  ];

  return (
    <section id="brands" className="py-20 bg-[#F5F1E7] border-t border-[#E3DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#123D2A] bg-[#E3DDD0]/50 px-3.5 py-1 rounded-full">
            <Award className="w-3.5 h-3.5 text-[#123D2A]" />
            AUTHENTIC SOURCING
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B2419] tracking-tight">
            Popular & Trusted Brands
          </h2>
          <p className="text-sm text-[#66736A]">
            We supply certified building supplies directly sourced from India&apos;s leading manufacturers.
          </p>
        </div>

        {/* Brand Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {brands.map((b) => (
            <Link
              key={b.name}
              href={`/products?search=${encodeURIComponent(b.name)}`}
              className="p-5 rounded-2xl bg-white border border-[#E3DDD0] hover:border-[#123D2A] hover:shadow-lg transition-all duration-200 text-center flex flex-col justify-center items-center group"
            >
              <span className="font-extrabold text-base text-[#0B2419] group-hover:text-[#123D2A] tracking-tight transition-colors">
                {b.name}
              </span>
              <span className="text-[10px] text-[#66736A] mt-1 font-medium line-clamp-1">
                {b.category}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#123D2A] hover:text-[#0B2419] transition group"
          >
            <span>Browse complete brand inventory in catalogue</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
