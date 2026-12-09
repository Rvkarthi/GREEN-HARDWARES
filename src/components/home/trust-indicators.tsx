import React from "react";
import { ShieldCheck, Truck, Headphones, CheckCircle2 } from "lucide-react";

export function TrustIndicators() {
  const highlights = [
    {
      icon: <ShieldCheck className="w-6 h-6 text-[#D5F36A]" />,
      title: "100% Genuine Materials",
      desc: "Authorized dealer of top brands like Asian Paints, Finolex, and Vectus.",
    },
    {
      icon: <Truck className="w-6 h-6 text-[#D5F36A]" />,
      title: "Site & Town Delivery",
      desc: "Prompt logistics support for residential sites, contractors, and builders.",
    },
    {
      icon: <Headphones className="w-6 h-6 text-[#D5F36A]" />,
      title: "Expert Assistance",
      desc: "Experienced hardware specialists to help you calculate plumbing & paint estimates.",
    },
    {
      icon: <CheckCircle2 className="w-6 h-6 text-[#D5F36A]" />,
      title: "Wholesale & Retail",
      desc: "Competitive bulk contractor pricing alongside everyday homeowner retail.",
    },
  ];

  return (
    <section className="bg-[#0B2419] text-[#F5F1E7] py-10 border-y border-[#123D2A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="sr-only">Why Customers Choose Green Hardwares</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {highlights.map((item, idx) => (
            <div
              key={idx}
              className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:border-[#D5F36A]/40 transition"
            >
              <div className="w-12 h-12 rounded-xl bg-[#123D2A] flex items-center justify-center shrink-0 shadow-inner">
                {item.icon}
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-sm text-[#F5F1E7] tracking-tight">
                  {item.title}
                </h3>
                <p className="text-xs text-[#F5F1E7]/70 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
