"use client";

import React, { useState, useEffect } from "react";
import { HardHat, MessageSquare, ArrowRight } from "lucide-react";
import { cleanPhoneForWhatsApp } from "@/lib/utils";
import { getCompanyConfig, defaultCompany } from "@/lib/data-provider";
import { CompanyConfig } from "@/types";

export function BuildingMaterialsBanner() {
  const [company, setCompany] = useState<CompanyConfig>(defaultCompany);

  useEffect(() => {
    setCompany(getCompanyConfig());
    const handleUpdate = () => setCompany(getCompanyConfig());
    window.addEventListener("gh-data-updated", handleUpdate);
    return () => window.removeEventListener("gh-data-updated", handleUpdate);
  }, []);

  const phone = cleanPhoneForWhatsApp(company.whatsapp);
  const whatsAppContractorUrl = `https://wa.me/${phone}?text=${encodeURIComponent(
    "Hello Green Hardwares, I am a contractor/builder. I would like to get a bulk project material quotation."
  )}`;

  return (
    <section className="py-12 bg-[#F5F1E7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl bg-gradient-to-r from-[#123D2A] via-[#1A543A] to-[#123D2A] text-[#F5F1E7] p-8 sm:p-12 overflow-hidden shadow-2xl border border-[#D5F36A]/20">
          {/* Subtle Ambient Pattern */}
          <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-[#D5F36A]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#D5F36A]/20 text-[#D5F36A] text-xs font-bold uppercase tracking-wider border border-[#D5F36A]/30">
                <HardHat className="w-4 h-4" />
                <span>CONTRACTORS & BULK BUYERS</span>
              </div>
              <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight leading-snug">
                Planning a Construction or Renovation Project?
              </h3>
              <p className="text-sm sm:text-base text-[#F5F1E7]/80 leading-relaxed font-normal">
                Send your material requirement list or engineering BOQ directly to our store team. We provide transparent wholesale pricing, GST bills, and scheduled phased site delivery.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
              <a
                href={whatsAppContractorUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-6 py-3.5 bg-[#D5F36A] hover:bg-[#C5E558] text-[#0B2419] font-bold text-sm rounded-xl transition shadow-lg flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4 fill-[#0B2419]" />
                <span>Get Bulk Estimate on WhatsApp</span>
              </a>

              <a
                href="#contact"
                className="px-5 py-3.5 bg-white/10 hover:bg-white/15 text-[#F5F1E7] border border-white/20 font-semibold text-sm rounded-xl transition text-center flex items-center justify-center gap-1.5"
              >
                <span>Store Location</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
