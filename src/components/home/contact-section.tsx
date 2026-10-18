"use client";

import React, { useState, useEffect } from "react";
import { MapPin, Phone, Mail, Clock, MessageSquare, Send, CheckCircle2 } from "lucide-react";
import { getCompanyConfig, defaultCompany } from "@/lib/data-provider";
import { cleanPhoneForWhatsApp } from "@/lib/utils";
import { CompanyConfig } from "@/types";

export function ContactSection() {
  const [company, setCompany] = useState<CompanyConfig>(defaultCompany);

  useEffect(() => {
    setCompany(getCompanyConfig());
    const handleUpdate = () => setCompany(getCompanyConfig());
    window.addEventListener("gh-data-updated", handleUpdate);
    return () => window.removeEventListener("gh-data-updated", handleUpdate);
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    message: "",
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const phone = cleanPhoneForWhatsApp(company.whatsapp);
    const text = `*New Customer Inquiry — Green Hardwares*\n\nName: ${formData.name}\nPhone: ${formData.phone}\nMessage: ${formData.message}`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(text)}`, "_blank");
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 4000);
  };

  const whatsAppUrl = `https://wa.me/${cleanPhoneForWhatsApp(
    company.whatsapp
  )}?text=${encodeURIComponent(
    "Hello Green Hardwares, I would like to enquire about products and visit your store."
  )}`;

  return (
    <section id="contact" className="py-20 bg-[#F5F1E7] border-t border-[#E3DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#123D2A] bg-[#E3DDD0]/60 px-3.5 py-1 rounded-full">
            VISIT OR GET IN TOUCH
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B2419] tracking-tight">
            Store Contact & Location
          </h2>
          <p className="text-sm text-[#66736A]">
            Have a question about pipe sizes, paint shades, water tanks, or electrical fittings? Contact us directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Store Info Cards (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Address Card */}
              <div className="p-5 rounded-2xl bg-white border border-[#E3DDD0] space-y-2 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#123D2A] text-[#D5F36A] flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-sm text-[#0B2419]">Store Address</h4>
                <p className="text-xs text-[#66736A] leading-relaxed">
                  {company.address.street}, {company.address.landmark}<br />
                  {company.address.city}, {company.address.state} — {company.address.pincode}
                </p>
              </div>

              {/* Business Hours Card */}
              <div className="p-5 rounded-2xl bg-white border border-[#E3DDD0] space-y-2 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#123D2A] text-[#D5F36A] flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-sm text-[#0B2419]">Store Hours</h4>
                <div className="text-xs text-[#66736A] space-y-1">
                  {company.businessHours.map((h, i) => (
                    <div key={i} className="flex justify-between">
                      <span className="font-medium text-[#0B2419]">{h.days}:</span>
                      <span>{h.hours}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Phone Card */}
              <div className="p-5 rounded-2xl bg-white border border-[#E3DDD0] space-y-2 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#123D2A] text-[#D5F36A] flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-sm text-[#0B2419]">Phone & Mobile</h4>
                <p className="text-xs text-[#66736A]">
                  Direct Store Counter:
                </p>
                <a
                  href={`tel:${company.phone.replace(/\s+/g, "")}`}
                  className="text-sm font-bold text-[#123D2A] hover:underline block"
                >
                  {company.phone}
                </a>
              </div>

              {/* WhatsApp & Email Card */}
              <div className="p-5 rounded-2xl bg-white border border-[#E3DDD0] space-y-2 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#123D2A] text-[#D5F36A] flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-sm text-[#0B2419]">Digital Inquiries</h4>
                <p className="text-xs text-[#66736A]">
                  Email: <span className="font-medium text-[#0B2419]">{company.email}</span>
                </p>
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-bold text-[#123D2A] hover:underline flex items-center gap-1 pt-0.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Map Placeholder Card */}
            <div className="p-6 rounded-2xl bg-[#0B2419] text-[#F5F1E7] border border-[#123D2A] space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-sm text-[#F5F1E7]">Visit Our Counter</h4>
                  <p className="text-xs text-[#F5F1E7]/70">
                    Located in {company.address.city}, Tamil Nadu. Ample parking for loading vehicles.
                  </p>
                </div>
                <a
                  href="https://maps.google.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-[#D5F36A] text-[#0B2419] font-bold text-xs rounded-lg hover:bg-[#C5E558] transition"
                >
                  Open Maps
                </a>
              </div>
              <div className="w-full h-32 rounded-xl bg-[#123D2A]/80 border border-white/10 flex items-center justify-center text-center p-4">
                <div className="text-xs text-[#F5F1E7]/80 space-y-1">
                  <MapPin className="w-5 h-5 mx-auto text-[#D5F36A] mb-1" />
                  <p className="font-semibold text-white">Green Hardwares Counter</p>
                  <p className="text-[11px] text-[#F5F1E7]/60">Opposite Agricultural Co-op Bank, Main Road, {company.address.city}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Message Form (5 cols) */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-[#E3DDD0] shadow-lg space-y-5">
            <div>
              <h3 className="font-extrabold text-xl text-[#0B2419]">Quick Message Inquiry</h3>
              <p className="text-xs text-[#66736A] mt-1">
                Send your material requirements directly to our WhatsApp support staff.
              </p>
            </div>

            {isSubmitted ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs space-y-1 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-sm">Opening WhatsApp...</p>
                  <p className="text-[11px] text-emerald-700">
                    Your inquiry has been formulated and sent to WhatsApp. Store staff will reply promptly.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0B2419] mb-1">
                    Your Full Name / Contractor Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. S. Murugan"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    suppressHydrationWarning
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#E3DDD0] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B2419] mb-1">
                    Phone / Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    suppressHydrationWarning
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#E3DDD0] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#0B2419] mb-1">
                    Required Materials / Questions *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="e.g. Need 1000L Vectus water tank, 20 lengths of 1-inch Finolex CPVC pipes, and Asian Paints Royale 10L bucket."
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    suppressHydrationWarning
                    className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#E3DDD0] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#123D2A] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  suppressHydrationWarning
                  className="w-full py-3 px-4 bg-[#123D2A] hover:bg-[#0B2419] text-[#D5F36A] font-bold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <Send className="w-4 h-4 text-[#D5F36A]" />
                  <span>Send Inquiry to Store WhatsApp</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
