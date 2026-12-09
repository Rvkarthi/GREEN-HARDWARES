"use client";

import React, { useState } from "react";
import { MapPin, Phone, Mail, Clock, MessageSquare, Send, CheckCircle2, Navigation, ExternalLink } from "lucide-react";
import { getCompanyConfig } from "@/lib/data-provider";
import { cleanPhoneForWhatsApp } from "@/lib/utils";

export function ContactSection() {
  const company = getCompanyConfig();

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

  const googleMapsDirectionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${company.name}, ${company.address.street}, ${company.address.city}, Tamil Nadu ${company.address.pincode}`
  )}`;

  const mapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    `Green Hardwares Main Road Near Town Bus Stand ${company.address.city} Tamil Nadu ${company.address.pincode}`
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <section id="contact" className="py-16 sm:py-20 bg-[#F5F1E7] border-t border-[#E3DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#123D2A] bg-[#E3DDD0]/60 px-3.5 py-1 rounded-full">
            VISIT OR GET IN TOUCH
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0B2419] tracking-tight">
            Store Contact & Location
          </h2>
          <p className="text-xs sm:text-sm text-[#5F6C63]">
            Have a question about pipe sizes, paint shades, water tanks, or electrical fittings? Visit our store counter or send an instant inquiry.
          </p>
        </div>

        {/* Top Grid: Store Info Cards & Message Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Store Info Cards (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Address Card */}
              <div className="p-5 rounded-2xl bg-white border border-[#E3DDD0] space-y-2 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#123D2A] text-[#D5F36A] flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-[#0B2419]">Store Address</h3>
                <p className="text-xs text-[#5F6C63] leading-relaxed">
                  {company.address.street}, {company.address.landmark}<br />
                  {company.address.city}, {company.address.state} — {company.address.pincode}
                </p>
                <div className="pt-1">
                  <a
                    href={googleMapsDirectionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#123D2A] hover:underline"
                  >
                    <span>Get GPS Directions</span>
                    <Navigation className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Business Hours Card */}
              <div className="p-5 rounded-2xl bg-white border border-[#E3DDD0] space-y-2 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#123D2A] text-[#D5F36A] flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-[#0B2419]">Store Hours</h3>
                <div className="text-xs text-[#5F6C63] space-y-1">
                  {company.businessHours.map((h, i) => (
                    <div key={i} className="flex justify-between">
                      <span className="font-medium text-[#0B2419]">{h.days}:</span>
                      <span>{h.hours}</span>
                    </div>
                  ))}
                </div>
                <p className="text-[11px] text-emerald-700 font-semibold pt-1">
                  • Open Today for Counter Sales & Deliveries
                </p>
              </div>

              {/* Phone Card */}
              <div className="p-5 rounded-2xl bg-white border border-[#E3DDD0] space-y-2 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#123D2A] text-[#D5F36A] flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-[#0B2419]">Phone & Mobile</h3>
                <p className="text-xs text-[#5F6C63]">
                  Direct Store Counter:
                </p>
                <a
                  href={`tel:${company.phone.replace(/\s+/g, "")}`}
                  className="text-sm font-bold text-[#123D2A] hover:underline block"
                >
                  {company.phone}
                </a>
                <p className="text-[11px] text-[#5F6C63]">
                  Quick telephone pricing & material estimates
                </p>
              </div>

              {/* WhatsApp & Email Card */}
              <div className="p-5 rounded-2xl bg-white border border-[#E3DDD0] space-y-2 shadow-xs">
                <div className="w-10 h-10 rounded-xl bg-[#123D2A] text-[#D5F36A] flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-sm text-[#0B2419]">Digital Inquiries</h3>
                <p className="text-xs text-[#5F6C63]">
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

            {/* Quick highlight banner */}
            <div className="p-4 rounded-2xl bg-[#0B2419] text-[#F5F1E7] border border-[#123D2A] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-xs font-bold text-[#D5F36A] uppercase tracking-wider">Loading & Parking Space</p>
                <p className="text-xs text-[#F5F1E7]/80">Spacious parking space available for pickup trucks, vans, and contractor vehicles.</p>
              </div>
              <a
                href={whatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 bg-[#D5F36A] hover:bg-[#C5E558] text-[#0B2419] font-bold text-xs rounded-xl transition shrink-0"
              >
                Order for Site Pickup
              </a>
            </div>
          </div>

          {/* Quick Message Form (5 cols) */}
          <div className="lg:col-span-5 bg-white p-6 sm:p-7 rounded-3xl border border-[#E3DDD0] shadow-md space-y-4">
            <div>
              <h3 className="font-extrabold text-lg sm:text-xl text-[#0B2419]">Quick Message Inquiry</h3>
              <p className="text-xs text-[#5F6C63] mt-1">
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
              <form onSubmit={handleSubmit} className="space-y-3.5">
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
                    rows={3}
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
                  className="w-full py-3 px-4 bg-[#123D2A] hover:bg-[#0B2419] text-[#D5F36A] font-bold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2 shadow-md cursor-pointer active:scale-98"
                >
                  <Send className="w-4 h-4 text-[#D5F36A]" />
                  <span>Send Inquiry to Store WhatsApp</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Dedicated Full-Width Interactive Google Maps Section Below */}
        <div className="mt-10 sm:mt-12 rounded-3xl overflow-hidden border border-[#E3DDD0] bg-white shadow-lg">
          {/* Map Header Bar */}
          <div className="p-4 sm:p-5 bg-[#0B2419] text-[#F5F1E7] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#123D2A]">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#123D2A] text-[#D5F36A] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-sm sm:text-base text-[#F5F1E7]">
                  Green Hardwares Store & Showroom Location
                </h3>
              </div>
              <p className="text-xs text-[#F5F1E7]/75 pl-9">
                Main Road, Near Town Bus Stand (Opposite Agricultural Co-op Bank), {company.address.city}, Tamil Nadu — {company.address.pincode}
              </p>
            </div>

            <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-end">
              <a
                href={googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#D5F36A] hover:bg-[#C5E558] text-[#0B2419] font-bold text-xs rounded-xl transition shadow"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Get Directions</span>
                <ExternalLink className="w-3 h-3 opacity-60" />
              </a>
            </div>
          </div>

          {/* Interactive Google Maps Iframe */}
          <div className="relative w-full h-72 sm:h-88 md:h-96 bg-[#FAF8F4]">
            <iframe
              src={mapEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={true}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Green Hardwares Store Location Map"
              className="w-full h-full"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
