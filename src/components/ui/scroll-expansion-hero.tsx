import React from "react";
import Link from "next/link";
import { MessageSquare, ArrowRight, ShieldCheck, Award, Users, Paintbrush, Droplets, Zap, Wrench, Cylinder, Lock } from "lucide-react";
import { cleanPhoneForWhatsApp } from "@/lib/utils";

interface ScrollExpansionHeroProps {
  eyebrow?: string;
  headline?: string;
  description?: string;
  primaryCtaText?: string;
  primaryCtaLink?: string;
  secondaryCtaText?: string;
  whatsAppNumber?: string;
  trustIndicators?: string[];
  mediaSrc?: string;
}

export function ScrollExpansionHero({
  eyebrow = "YOUR TRUSTED HARDWARE PARTNER",
  headline = "Everything You Need to Build Better.",
  description = "From quality paints and plumbing essentials to electrical supplies, water tanks, and powerful pumps — find the right materials for every project.",
  primaryCtaText = "Explore Products",
  primaryCtaLink = "#categories",
  secondaryCtaText = "Contact on WhatsApp",
  whatsAppNumber = "6381644177",
  trustIndicators = [
    "Quality Products",
    "Trusted Brands",
    "Personal Assistance",
  ],
}: ScrollExpansionHeroProps) {
  const sanitizedPhone = cleanPhoneForWhatsApp(whatsAppNumber);
  const whatsAppUrl = `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(
    "Hello Green Hardwares, I am looking for quality hardware and building materials. Please assist me with product inquiries."
  )}`;

  // Quick category shortcuts for effortless 1-click navigation
  const quickCategories = [
    { name: "Paints & Finishes", href: "#categories", icon: Paintbrush },
    { name: "Pipes & Plumbing", href: "#categories", icon: Droplets },
    { name: "Electrical & Wires", href: "#categories", icon: Zap },
    { name: "Water Tanks", href: "#categories", icon: Cylinder },
    { name: "Motors & Pumps", href: "#categories", icon: Wrench },
    { name: "Locks & Hardware", href: "#categories", icon: Lock },
  ];

  return (
    <section
      className="relative w-full bg-[#0B2419] text-[#F5F1E7] pb-12 sm:pb-16 lg:pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden border-b border-[#123D2A]"
      aria-label="Welcome to Green Hardwares"
    >
      {/* 1. Minimal Architectural Blueprint Pattern Background */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <svg
          className="w-full h-full opacity-[0.20]"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <pattern
              id="minimal-blueprint-grid"
              width="44"
              height="44"
              patternUnits="userSpaceOnUse"
            >
              {/* Subtle architectural grid lines */}
              <path
                d="M 44 0 L 0 0 0 44"
                fill="none"
                stroke="#D5F36A"
                strokeWidth="0.8"
                strokeDasharray="2 3"
                opacity="0.4"
              />
              {/* Corner crosshairs for precision CAD look */}
              <path
                d="M 0 0 L 6 0 M 0 0 L 0 6"
                stroke="#D5F36A"
                strokeWidth="1.2"
                opacity="0.75"
              />
              {/* Center coordinate dot */}
              <circle cx="22" cy="22" r="1.2" fill="#F5F1E7" opacity="0.45" />
            </pattern>

            {/* Radial mask: softly dissolves pattern towards the edges */}
            <radialGradient id="pattern-radial-mask" cx="50%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
              <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.05" />
            </radialGradient>
            <mask id="hero-mask">
              <rect width="100%" height="100%" fill="url(#pattern-radial-mask)" />
            </mask>
          </defs>

          <rect
            width="100%"
            height="100%"
            fill="url(#minimal-blueprint-grid)"
            mask="url(#hero-mask)"
          />
        </svg>

        {/* 2. Ambient Diffuse Radial Lighting (CSS gradients, no blur raster cost) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 900px 450px at 50% 0%, rgba(26,84,58,0.45), transparent 70%), radial-gradient(ellipse 500px 280px at 50% 25%, rgba(213,243,106,0.10), transparent 70%)",
          }}
        />
      </div>

      {/* Hero Content: Simple, Clear, High-UX Architecture */}
      <div className="relative z-10 max-w-6xl mx-auto text-center flex flex-col items-center justify-center min-h-[260px] sm:min-h-[320px] lg:min-h-[380px] gap-4 sm:gap-6 py-5 sm:py-8">
        {/* Brand Name - Center Focus, Bold & Shining */}
        <div className="flex justify-center w-full">
          <h1 className="relative text-3xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-black tracking-[0.14em] sm:tracking-[0.18em] uppercase text-center">
            <span className="relative inline-block text-transparent bg-clip-text bg-gradient-to-r from-[#F5F1E7] via-[#D5F36A] to-[#F5F1E7] bg-[length:250%_100%] animate-[shimmer_4s_linear_infinite] drop-shadow-[0_0_60px_rgba(213,243,106,0.22)]">
              Green Hardwaresa
              <span className="absolute inset-0 bg-gradient-to-r from-transparent via-[#F5F1E7]/40 to-transparent bg-[length:50%_100%] animate-[shimmer_4s_linear_infinite] bg-clip-text text-transparent mix-blend-screen" aria-hidden="true">
                Green Hardwaresa
              </span>
            </span>
          </h1>
        </div>

        {/* Simple & Clear Primary Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-md sm:max-w-none mx-auto pt-1 sm:pt-2">
          <Link
            href={primaryCtaLink}
            className="w-full sm:w-auto px-6 sm:px-7 py-3 sm:py-3.5 bg-[#D5F36A] hover:bg-[#C5E558] text-[#0B2419] font-bold rounded-xl text-sm sm:text-base transition duration-150 shadow-lg hover:shadow-xl flex items-center justify-center gap-2 group cursor-pointer active:scale-98"
          >
            <span>{primaryCtaText}</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>

          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-6 sm:px-7 py-3 sm:py-3.5 bg-[#123D2A] hover:bg-[#1A543A] text-[#F5F1E7] border border-[#F5F1E7]/20 font-semibold rounded-xl text-sm sm:text-base transition duration-150 flex items-center justify-center gap-2 active:scale-98"
          >
            <MessageSquare className="w-4 h-4 text-[#D5F36A]" />
            <span>{secondaryCtaText}</span>
          </a>
        </div>

        {/* UX Superpower: Quick Category Access Pills */}
        <div className="pt-3 sm:pt-4 border-t border-[#123D2A]/80">
          <p className="text-[10px] sm:text-xs uppercase tracking-widest text-[#F5F1E7]/55 font-bold mb-2.5">
            Quick Category Access
          </p>
          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5 max-w-2xl mx-auto">
            {quickCategories.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.name}
                  href={cat.href}
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-white/5 hover:bg-[#D5F36A] border border-white/10 hover:border-[#D5F36A] text-[11px] sm:text-xs font-semibold text-[#F5F1E7]/90 hover:text-[#0B2419] transition-all duration-150 group cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5 text-[#D5F36A] group-hover:text-[#0B2419] transition-colors" />
                  <span>{cat.name}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Store Trust Indicators */}
        <div className="pt-3 sm:pt-4 flex flex-wrap items-center justify-center gap-3 sm:gap-8 text-xs sm:text-sm text-[#F5F1E7]/70 font-medium">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D5F36A]" />
            <span>{trustIndicators[0]}</span>
          </div>
          <span className="hidden sm:inline text-[#D5F36A]/40">·</span>
          <div className="flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D5F36A]" />
            <span>{trustIndicators[1]}</span>
          </div>
          <span className="hidden sm:inline text-[#D5F36A]/40">·</span>
          <div className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#D5F36A]" />
            <span>{trustIndicators[2]}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
