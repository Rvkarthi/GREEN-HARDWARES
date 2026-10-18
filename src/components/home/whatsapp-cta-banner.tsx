"use client";

import React, { useState, useEffect } from "react";
import { MessageSquare, ArrowRight, ShieldCheck } from "lucide-react";
import { getCompanyConfig, defaultCompany } from "@/lib/data-provider";
import { cleanPhoneForWhatsApp } from "@/lib/utils";
import { CompanyConfig } from "@/types";

export function WhatsAppCtaBanner() {
  const [company, setCompany] = useState<CompanyConfig>(defaultCompany);

  useEffect(() => {
    setCompany(getCompanyConfig());
    const handleUpdate = () => setCompany(getCompanyConfig());
    window.addEventListener("gh-data-updated", handleUpdate);
    return () => window.removeEventListener("gh-data-updated", handleUpdate);
  }, []);

  const phone = cleanPhoneForWhatsApp(company.whatsapp);
  const whatsAppUrl = `https://wa.me/${phone}?text=${encodeURIComponent(
    "Hello Green Hardwares, I am looking for hardware items and would like to check prices and stock."
  )}`;

  return (
    <section className="py-16 bg-[#123D2A] text-[#F5F1E7] relative overflow-hidden">
      {/* Decorative Blur Circles */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#D5F36A]/15 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-[#0B2419]/70 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#0B2419] border border-[#D5F36A]/40 text-[#D5F36A] text-xs font-semibold uppercase tracking-wider">
          <MessageSquare className="w-4 h-4 fill-[#D5F36A]" />
          <span>FAST DIRECT ASSISTANCE</span>
        </div>

        <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#F5F1E7] tracking-tight max-w-3xl mx-auto leading-tight">
          Have an Urgent Requirement or Need a Price Check?
        </h2>

        <p className="text-sm sm:text-base text-[#F5F1E7]/80 max-w-2xl mx-auto leading-relaxed">
          Chat directly with our counter staff. Send a picture of the part, pipe specification, or paint shade you need for immediate advice.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-4 bg-[#D5F36A] hover:bg-[#C5E558] text-[#0B2419] font-extrabold text-sm sm:text-base rounded-2xl transition duration-200 shadow-xl flex items-center gap-2.5 group"
          >
            <MessageSquare className="w-5 h-5 fill-[#0B2419]" />
            <span>Chat on WhatsApp: +91 {company.whatsapp}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </a>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-[#D5F36A]/80 pt-4">
          <ShieldCheck className="w-4 h-4" />
          <span>Personal assistance from experienced hardware professionals in Tamil Nadu.</span>
        </div>
      </div>
    </section>
  );
}
