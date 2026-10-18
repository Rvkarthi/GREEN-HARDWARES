import React from "react";
import { Check, ShieldCheck, HeartHandshake, Layers, Sparkles } from "lucide-react";

export function WhyChooseUs() {
  const points = [
    {
      title: "Genuine Certified Materials",
      description: "Direct tie-ups with authorized regional distributors guarantee genuine ISI-marked pipes, cables, and original paints without adulteration.",
    },
    {
      title: "One-Stop Building Solution",
      description: "Save time by sourcing everything from foundational plumbing lines to final sanitary fittings, electrical plates, and decorative wall coatings in one place.",
    },
    {
      title: "Contractor & Project Support",
      description: "We provide itemized estimates, bulk contractor quotations, and organized vehicle dispatch directly to construction sites in Tamil Nadu.",
    },
    {
      title: "Transparent & Friendly Service",
      description: "Honest advice on sizing pumps, selecting paint bases, and estimating pipe quantities suited to local water hardness and climate.",
    },
  ];

  return (
    <section id="about" className="py-20 bg-[#0B2419] text-[#F5F1E7] relative overflow-hidden">
      {/* Background Accent Gradient */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#123D2A]/60 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Tamil Heritage Tagline Banner */}
        <div className="mb-14 p-6 sm:p-8 rounded-2xl bg-[#123D2A] border border-[#D5F36A]/25 text-center shadow-xl">
          <span className="text-xs font-bold uppercase tracking-widest text-[#D5F36A] block mb-2">
            எங்கள் தாரக மந்திரம்
          </span>
          <p className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#F5F1E7] tracking-tight leading-relaxed max-w-4xl mx-auto">
            &ldquo;வீடு, கடை, அலுவலகம் உள்ளிட்ட அனைத்து தேவைகளுக்கும் தரமான பொருட்கள்.&rdquo;
          </p>
          <p className="text-xs sm:text-sm text-[#F5F1E7]/70 mt-3 max-w-2xl mx-auto">
            Quality materials for homes, commercial shops, and offices — built with trust for generations across Tamil Nadu.
          </p>
        </div>

        {/* Section Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#D5F36A] bg-white/5 border border-white/10 px-3 py-1 rounded-full">
              <Sparkles className="w-3.5 h-3.5 text-[#D5F36A]" />
              THE GREEN HARDWARES PROMISE
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#F5F1E7] tracking-tight leading-tight">
              Why Builders, Plumbers & Homeowners Rely on Us
            </h2>
            <p className="text-sm sm:text-base text-[#F5F1E7]/80 leading-relaxed font-normal">
              Whether you are renovating a single bathroom or overseeing a multi-storey residential project, hardware mistakes are costly. We bring technical know-how, authentic stock, and dependable customer service to every order.
            </p>

            <div className="pt-2 flex items-center gap-6 text-xs text-[#D5F36A]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>Verified Brands</span>
              </div>
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-4 h-4" />
                <span>Fair Pricing</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4" />
                <span>Complete Assortment</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {points.map((p, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white/5 border border-white/10 hover:border-[#D5F36A]/40 transition space-y-2.5"
              >
                <div className="w-7 h-7 rounded-lg bg-[#D5F36A] text-[#0B2419] flex items-center justify-center font-bold text-xs">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <h3 className="font-bold text-base text-[#F5F1E7]">{p.title}</h3>
                <p className="text-xs text-[#F5F1E7]/70 leading-relaxed font-normal">
                  {p.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
