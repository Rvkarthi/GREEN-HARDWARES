"use client";

import React, { useRef, useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { MessageSquare, ArrowRight, ShieldCheck, Award, Users } from "lucide-react";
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
  mediaSrc = "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1920&q=85",
}: ScrollExpansionHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  // Safe scroll measurement scoped strictly to this hero container
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  // Media transform values: from contained card to full-screen panoramic view
  const mediaWidth = useTransform(
    scrollYProgress,
    [0, 0.75],
    isMobile ? ["92%", "100%"] : ["70%", "100%"]
  );

  const mediaHeight = useTransform(
    scrollYProgress,
    [0, 0.75],
    isMobile ? ["65vh", "100vh"] : ["60vh", "100vh"]
  );

  const mediaBorderRadius = useTransform(
    scrollYProgress,
    [0, 0.75],
    isMobile ? ["16px", "0px"] : ["28px", "0px"]
  );

  const overlayOpacity = useTransform(
    scrollYProgress,
    [0, 0.75],
    [0.45, 0.75]
  );

  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.3, 0.8],
    [0.9, 1, 1]
  );

  const contentTranslateY = useTransform(
    scrollYProgress,
    [0, 0.75],
    [0, -20]
  );

  const sanitizedPhone = cleanPhoneForWhatsApp(whatsAppNumber);
  const whatsAppUrl = `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(
    "Hello Green Hardwares, I am looking for quality hardware and building materials. Please assist me with product inquiries."
  )}`;

  // Accessible reduced motion fallback or direct rendering
  if (isMounted && shouldReduceMotion) {
    return (
      <section className="relative w-full min-h-[85vh] bg-[#0B2419] flex items-center justify-center py-20 px-4 overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={mediaSrc}
            alt="Green Hardwares hardware store showroom with organized shelves of plumbing, electrical, and paint products"
            fill
            priority
            className="object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B2419] via-[#0B2419]/75 to-[#0B2419]/50" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center px-4 space-y-6">
          <span className="inline-block px-3.5 py-1.5 rounded-full bg-[#123D2A] border border-[#D5F36A]/30 text-[#D5F36A] text-xs font-semibold tracking-wider uppercase">
            {eyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-extrabold text-[#F5F1E7] tracking-tight leading-tight">
            {headline}
          </h1>
          <p className="text-base sm:text-lg text-[#F5F1E7]/80 max-w-2xl mx-auto font-normal leading-relaxed">
            {description}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href={primaryCtaLink}
              className="px-6 py-3.5 bg-[#D5F36A] hover:bg-[#C5E558] text-[#0B2419] font-bold rounded-xl text-sm transition shadow-lg flex items-center gap-2"
            >
              <span>{primaryCtaText}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3.5 bg-[#123D2A] hover:bg-[#1A543A] text-[#F5F1E7] border border-[#F5F1E7]/20 font-semibold rounded-xl text-sm transition flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-[#D5F36A]" />
              <span>{secondaryCtaText}</span>
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={containerRef}
      className="relative w-full h-[160vh] bg-[#F5F1E7]"
      aria-label="Welcome to Green Hardwares"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-center items-center">
        {/* Scroll-Expanding Cinematic Media Card */}
        <motion.div
          style={{
            width: mediaWidth,
            height: mediaHeight,
            borderRadius: mediaBorderRadius,
          }}
          className="relative overflow-hidden shadow-2xl border border-[#0B2419]/20"
        >
          {/* Background Media */}
          <Image
            src={mediaSrc}
            alt="Green Hardwares hardware store showroom with organized shelves of plumbing, electrical, and paint products"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center scale-105"
          />

          {/* Deep Forest Gradient Overlay */}
          <motion.div
            style={{ opacity: overlayOpacity }}
            className="absolute inset-0 bg-gradient-to-b from-[#0B2419]/70 via-[#0B2419]/80 to-[#0B2419]/97"
          />

          {/* Floating Subtle Ambient Accent Light */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#D5F36A]/10 blur-[120px] rounded-full pointer-events-none" />

          {/* Hero Content Overlay */}
          <motion.div
            style={{
              opacity: contentOpacity,
              y: contentTranslateY,
            }}
            className="absolute inset-0 flex flex-col justify-center items-center text-center p-6 sm:p-10 z-10"
          >
            <div className="max-w-4xl mx-auto space-y-6 sm:space-y-7">
              {/* Eyebrow Badge */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#123D2A]/90 border border-[#D5F36A]/30 text-[#D5F36A] text-xs font-semibold tracking-widest uppercase shadow-md backdrop-blur-md">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#D5F36A] animate-pulse" />
                  {eyebrow}
                </span>
              </motion.div>

              {/* Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-[#F5F1E7] tracking-tight leading-[1.12]"
              >
                {headline}
              </motion.h1>

              {/* Description */}
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="text-sm sm:text-lg md:text-xl text-[#F5F1E7]/85 max-w-2xl mx-auto font-normal leading-relaxed"
              >
                {description}
              </motion.p>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="flex flex-wrap items-center justify-center gap-4 pt-2 sm:pt-4"
              >
                <Link
                  href={primaryCtaLink}
                  className="px-7 py-3.5 bg-[#D5F36A] hover:bg-[#C5E558] text-[#0B2419] font-bold rounded-xl text-sm sm:text-base transition duration-200 shadow-xl flex items-center gap-2 group cursor-pointer"
                >
                  <span>{primaryCtaText}</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Link>

                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-7 py-3.5 bg-[#123D2A]/90 hover:bg-[#123D2A] text-[#F5F1E7] border border-[#F5F1E7]/25 font-semibold rounded-xl text-sm sm:text-base transition backdrop-blur-md flex items-center gap-2"
                >
                  <MessageSquare className="w-4 h-4 text-[#D5F36A]" />
                  <span>{secondaryCtaText}</span>
                </a>
              </motion.div>

              {/* Trust Indicators */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.4 }}
                className="pt-6 border-t border-[#F5F1E7]/15 flex flex-wrap items-center justify-center gap-6 sm:gap-10 text-xs sm:text-sm text-[#F5F1E7]/75 font-medium"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#D5F36A]" />
                  <span>{trustIndicators[0]}</span>
                </div>
                <div className="hidden sm:inline text-[#D5F36A]/40">·</div>
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#D5F36A]" />
                  <span>{trustIndicators[1]}</span>
                </div>
                <div className="hidden sm:inline text-[#D5F36A]/40">·</div>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#D5F36A]" />
                  <span>{trustIndicators[2]}</span>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
