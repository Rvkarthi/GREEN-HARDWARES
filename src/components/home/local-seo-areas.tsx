import React from "react";
import Link from "next/link";
import { MapPin, Truck, CheckCircle2, PhoneCall, HelpCircle } from "lucide-react";
import { cleanPhoneForWhatsApp } from "@/lib/utils";

interface LocalSeoAreasProps {
  whatsappNumber?: string;
}

export function LocalSeoAreas({ whatsappNumber = "6381644177" }: LocalSeoAreasProps) {
  const sanitizedPhone = cleanPhoneForWhatsApp(whatsappNumber);

  const deltaRegions = [
    {
      name: "Mayiladuthurai (மயிலாடுதுறை)",
      tagline: "Retail & Site Delivery in Mayiladuthurai",
      description:
        "Fast contractor dispatch and retail supply for plumbing, Asian Paints, electrical conduits, and sanitaryware across Mayiladuthurai town and surrounding villages.",
      popularCategories: ["Asian Paints", "Finolex CPVC Pipes", "Vectus Tanks", "Modular Switches"],
      badge: "Town & Rural Delivery",
    },
    {
      name: "Kuthalam (குத்தாலம்)",
      tagline: "Flagship Showroom & Central Warehouse",
      description:
        "Visit our main hardware showroom on Main Road, Kuthalam. Extensive ready stocks of pipes, motors, pumps, PVC doors, hand tools, and building essentials.",
      popularCategories: ["Crompton Pumps", "PVC Bathroom Doors", "Waterproofing", "Brass Taps"],
      badge: "Store Counter & Pickup",
    },
    {
      name: "Kumbakonam (கும்பகோணம்)",
      tagline: "Direct Bulk Supply to Kumbakonam Builders",
      description:
        "Wholesale building materials, overhead water tanks, CPVC hot water lines, and architectural hardware dispatched daily to commercial and residential projects in Kumbakonam.",
      popularCategories: ["4-Layer Water Tanks", "Submersible Pumps", "SWR Drainage", "Gate Locks"],
      badge: "Contractor Wholesale",
    },
    {
      name: "Thanjavur / Tanjore (தஞ்சாவூர்)",
      tagline: "Delta Construction Supplies to Tanjore",
      description:
        "Reliable source for genuine Asian Paints Royale, tractor emulsions, Havells electrical cables, and heavy plumbing lines for builders throughout Thanjavur district.",
      popularCategories: ["Wall Putty & Primer", "Copper Wires", "Distribution Boards", "Solvent Cements"],
      badge: "Bulk Project Supply",
    },
    {
      name: "Nagapattinam (நாகப்பட்டினம்)",
      tagline: "Coastal-Grade Weather-Resistant Hardware",
      description:
        "Specialized corrosion-resistant UPVC fittings, weatherproof exterior emulsions, rust-proof stainless steel locks, and durable PVC doors suited for coastal Nagapattinam.",
      popularCategories: ["Weatherproof Paints", "SS Hardware Latches", "Heavy UPVC", "Sintex Doors"],
      badge: "Coastal Grade Range",
    },
  ];

  const faqs = [
    {
      q: "Where is Green Hardwares located?",
      a: "Green Hardwares is located on Main Road, Kuthalam (near town bus stand, opposite agricultural co-op bank), Mayiladuthurai District, Tamil Nadu 609801.",
    },
    {
      q: "Do you supply and deliver hardware materials across Mayiladuthurai, Kuthalam, Kumbakonam, Tanjore, and Nagapattinam?",
      a: "Yes! We provide prompt delivery for contractors, residential builders, and homeowners across Mayiladuthurai, Kuthalam, Kumbakonam, Thanjavur (Tanjore), and Nagapattinam.",
    },
    {
      q: "Which major brands are available at Green Hardwares?",
      a: "We are authorized dealers for Asian Paints, Finolex Pipes, Vectus Water Tanks, Havells Electricals, Crompton Pumps, Sintex Doors, and Jaquar bath fittings.",
    },
    {
      q: "How can I get an instant price quotation for my building project?",
      a: "You can click our WhatsApp button or call +91 63816 44177 with your material list. Our hardware specialists will provide transparent wholesale or retail quotes immediately.",
    },
  ];

  return (
    <section className="py-16 sm:py-20 bg-[#FAF8F4] border-t border-[#E3DDD0]" id="areas-served">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-16 space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#123D2A] text-[#D5F36A] text-xs font-bold uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5" />
            CAUVERY DELTA LOCAL SERVICE REGION
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0B2419] tracking-tight">
            Serving Mayiladuthurai, Kuthalam, Tanjore, Kumbakonam &amp; Nagapattinam
          </h2>
          <p className="text-xs sm:text-base text-[#5F6C63] max-w-2xl mx-auto leading-relaxed">
            Green Hardwares is the trusted local building materials, plumbing, and paints supplier for residential and commercial projects across the entire Tamil Nadu Delta.
          </p>
        </div>

        {/* Region Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {deltaRegions.map((region, idx) => (
            <div
              key={idx}
              className="p-6 rounded-2xl bg-white border border-[#E3DDD0] hover:border-[#123D2A] hover:shadow-lg transition-all duration-200 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#123D2A] bg-[#FAF8F4] border border-[#E3DDD0] px-2.5 py-0.5 rounded-full">
                    {region.badge}
                  </span>
                  <Truck className="w-4 h-4 text-[#D5F36A] bg-[#123D2A] rounded-full p-0.5" />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#0B2419] tracking-tight">
                  {region.name}
                </h3>
                <p className="text-xs font-medium text-[#123D2A]">{region.tagline}</p>
                <p className="text-xs text-[#5F6C63] leading-relaxed">{region.description}</p>
              </div>

              <div className="pt-3 border-t border-[#FAF8F4] space-y-2">
                <span className="text-[10px] uppercase font-bold text-[#5F6C63] tracking-wider block">
                  Top Supplies in {region.name.split(" ")[0]}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {region.popularCategories.map((cat, cIdx) => (
                    <span
                      key={cIdx}
                      className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#FAF8F4] text-[#0B2419] border border-[#E3DDD0]"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}

          {/* Quick Contact Card */}
          <div className="p-6 rounded-2xl bg-[#0B2419] text-[#F5F1E7] border border-[#123D2A] shadow-xl flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-[#D5F36A] bg-[#123D2A] px-2.5 py-0.5 rounded-full border border-[#D5F36A]/20">
                Direct Dispatch Helpline
              </span>
              <h3 className="text-xl font-bold tracking-tight text-[#F5F1E7]">
                Need site delivery in your town?
              </h3>
              <p className="text-xs text-[#F5F1E7]/80 leading-relaxed">
                Connect with our local desk for material estimation, brand availability, and immediate delivery schedules to any site in Mayiladuthurai, Kuthalam, Kumbakonam, Tanjore, or Nagapattinam.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <a
                href={`https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(
                  "Hello Green Hardwares, I am inquiring about hardware site delivery in Mayiladuthurai / Kuthalam / Kumbakonam / Tanjore / Nagapattinam."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-[#D5F36A] hover:bg-[#C5E558] text-[#0B2419] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition shadow-md"
              >
                <PhoneCall className="w-4 h-4" />
                <span>WhatsApp Instant Quote</span>
              </a>
              <Link
                href="/products"
                className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-[#F5F1E7] font-semibold text-xs flex items-center justify-center transition border border-white/10"
              >
                Browse Complete Catalogue
              </Link>
            </div>
          </div>
        </div>

        {/* Local Search FAQ Accordion / Grid */}
        <div className="max-w-4xl mx-auto pt-8 border-t border-[#E3DDD0]">
          <div className="text-center mb-8 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#123D2A]">
              <HelpCircle className="w-4 h-4" />
              FREQUENTLY ASKED QUESTIONS
            </div>
            <h3 className="text-xl sm:text-2xl font-extrabold text-[#0B2419]">
              Local Hardware Inquiries &amp; Delivery Answers
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {faqs.map((faq, fIdx) => (
              <div
                key={fIdx}
                className="p-5 rounded-2xl bg-white border border-[#E3DDD0] space-y-2 shadow-xs"
              >
                <h4 className="text-xs sm:text-sm font-bold text-[#0B2419] flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#123D2A] shrink-0 mt-0.5" />
                  <span>{faq.q}</span>
                </h4>
                <p className="text-xs text-[#5F6C63] leading-relaxed pl-6">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
