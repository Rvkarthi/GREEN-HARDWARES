"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Store, MapPin, CheckCircle } from "lucide-react";
import { getCompanyConfig, defaultCompany } from "@/lib/data-provider";
import { CompanyConfig } from "@/types";

export function StoreIntroduction() {
  const [company, setCompany] = useState<CompanyConfig>(defaultCompany);

  useEffect(() => {
    setCompany(getCompanyConfig());
    const handleUpdate = () => setCompany(getCompanyConfig());
    window.addEventListener("gh-data-updated", handleUpdate);
    return () => window.removeEventListener("gh-data-updated", handleUpdate);
  }, []);

  const milestones = [
    "Authorized supplier of Vectus polymer water tanks and overhead reservoirs.",
    "Comprehensive plumbing depot supporting CPVC hot-water lines, UPVC cold supply, and SWR drainage systems.",
    "Full Asian Paints tinting and architectural finish capabilities.",
    "Agricultural and domestic water pump sets with high-efficiency copper motors.",
    "Complete range of waterproof PVC bathroom doors, hardware latches, and security locks.",
  ];

  return (
    <section className="py-20 bg-[#FAF8F4] border-t border-[#E3DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Store Visual Showcase */}
          <div className="relative rounded-3xl overflow-hidden border border-[#E3DDD0] shadow-xl h-[420px] bg-white">
            <Image
              src="https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=1200&q=80"
              alt="Inside Green Hardwares Store"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B2419]/90 via-[#0B2419]/30 to-transparent" />

            <div className="absolute bottom-6 left-6 right-6 text-[#F5F1E7]">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D5F36A] text-[#0B2419] font-bold text-xs mb-2">
                <MapPin className="w-3.5 h-3.5" />
                <span>{company.address.city}, {company.address.state}</span>
              </div>
              <h4 className="text-xl font-bold tracking-tight text-[#F5F1E7]">
                Green Hardwares Showroom & Warehouse
              </h4>
              <p className="text-xs text-[#F5F1E7]/80 mt-1">
                Serving homeowners, plumbers, electricians, and civil builders.
              </p>
            </div>
          </div>

          {/* Narrative Content */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#123D2A] bg-[#E3DDD0]/60 px-3.5 py-1 rounded-full">
              <Store className="w-3.5 h-3.5 text-[#123D2A]" />
              ABOUT GREEN HARDWARES
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B2419] tracking-tight leading-tight">
              Rooted in Service, Built on Genuine Quality
            </h2>

            <p className="text-sm sm:text-base text-[#66736A] leading-relaxed">
              Green Hardwares was founded with a straightforward mission: to give customers in Tamil Nadu direct access to verified, original hardware materials at fair prices, without compromise.
            </p>

            <p className="text-sm sm:text-base text-[#66736A] leading-relaxed">
              We understand that plumbing buried inside a concrete wall or wiring pulled through a ceiling slab cannot fail. That is why every brand on our shelves is chosen for certified durability, performance, and long-term reliability.
            </p>

            {/* Core Offerings List */}
            <div className="space-y-2.5 pt-2">
              {milestones.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0B2419]">
                  <CheckCircle className="w-4 h-4 text-[#123D2A] shrink-0 mt-0.5" />
                  <span className="leading-snug">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
