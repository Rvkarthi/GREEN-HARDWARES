"use client";

import React, { useState } from "react";
import Link from "next/link";
import { LazyImage } from "@/components/ui/lazy-image";
import {
  ArrowRight,
  Layers,
  Pipette,
  Zap,
  PaintBucket,
  Wrench,
  Cpu,
  Droplet,
  Building2,
  Cog,
  ShieldCheck,
  Sparkles,
  DoorClosed,
  Hammer,
  HardHat,
  Sprout,
  LayoutGrid,
} from "lucide-react";
import { ProductCategory } from "@/types";

interface CategorySectionProps {
  categories: ProductCategory[];
  /** If true, show all categories. If false (default), show only the first 8 featured ones. */
  showAll?: boolean;
}

const iconMap: Record<string, React.ReactNode> = {
  DoorClosed: <DoorClosed className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  Pipette: <Pipette className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  Zap: <Zap className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  PaintBucket: <PaintBucket className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  Layers: <Layers className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  Wrench: <Wrench className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  Cpu: <Cpu className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  Droplet: <Droplet className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  Building2: <Building2 className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  Cog: <Cog className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  ShieldCheck: <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  Sparkles: <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  Hammer: <Hammer className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  HardHat: <HardHat className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
  Sprout: <Sprout className="w-4 h-4 sm:w-5 sm:h-5 text-[#D5F36A]" />,
};

export function CategorySection({ categories, showAll = false }: CategorySectionProps) {
  const [filterGroup, setFilterGroup] = useState<string>("all");

  // Sorted list of categories
  const sortedCategories = [...categories].sort(
    (a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99)
  );

  // Filter groups for instant switching
  const filterTabs = [
    { id: "all", label: "All Categories" },
    { id: "plumbing", label: "Pipes & Plumbing" },
    { id: "electrical", label: "Electrical" },
    { id: "paints", label: "Paints & Waterproofing" },
    { id: "tanks", label: "Tanks & Pumps" },
  ];

  const filteredCategories = sortedCategories.filter((cat) => {
    if (filterGroup === "all") return true;
    const catLower = `${cat.id} ${cat.name} ${cat.shortDescription}`.toLowerCase();
    if (filterGroup === "plumbing") {
      return catLower.includes("pipe") || catLower.includes("plumb") || catLower.includes("sanitary");
    }
    if (filterGroup === "electrical") {
      return catLower.includes("electr") || catLower.includes("wire") || catLower.includes("switch");
    }
    if (filterGroup === "paints") {
      return catLower.includes("paint") || catLower.includes("waterproof") || catLower.includes("wall");
    }
    if (filterGroup === "tanks") {
      return catLower.includes("tank") || catLower.includes("pump") || catLower.includes("motor");
    }
    return true;
  });

  const displayedCategories = showAll || filterGroup !== "all"
    ? filteredCategories
    : filteredCategories.slice(0, 8);

  return (
    <section id="categories" className="py-16 sm:py-20 bg-[#F5F1E7] border-t border-[#E3DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-10 space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#123D2A] bg-[#E3DDD0]/50 px-3.5 py-1 rounded-full">
            EXPLORE OUR CATALOGUE
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#0B2419] tracking-tight">
            Shop by Category
          </h2>
          <p className="text-xs sm:text-sm text-[#5F6C63] leading-relaxed max-w-xl mx-auto">
            Find certified plumbing lines, Asian Paints, electrical supplies, Vectus tanks, and hardware for your project.
          </p>

          {/* Quick Filter Tabs for Easy Usability */}
          <div className="pt-3 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            {filterTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterGroup(tab.id)}
                className={`px-3 sm:px-4 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  filterGroup === tab.id
                    ? "bg-[#123D2A] text-[#D5F36A] shadow-xs"
                    : "bg-white/80 text-[#0B2419] hover:bg-[#E3DDD0]/70 border border-[#E3DDD0]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Categories Grid: 2-columns on mobile for 10x better UX, responsive 3/4 cols on desktop */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
          {displayedCategories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.id}`}
              className="group relative bg-white rounded-2xl border border-[#E3DDD0] overflow-hidden hover:border-[#123D2A] hover:shadow-lg transition-all duration-200 flex flex-col cursor-pointer active:scale-99"
            >
              {/* Media Banner */}
              <div className="relative w-full h-28 sm:h-36 md:h-40 bg-[#FAF8F4] overflow-hidden flex-shrink-0">
                <LazyImage
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  quality={60}
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B2419]/80 via-[#0B2419]/25 to-transparent" />

                {/* Floating Category Icon */}
                <div className="absolute bottom-2 left-2 sm:bottom-3 sm:left-3 w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#123D2A] border border-[#D5F36A]/30 flex items-center justify-center shadow-md">
                  {iconMap[category.iconName] || <Wrench className="w-4 h-4 text-[#D5F36A]" />}
                </div>

                {/* Brand Tag Pill on Card */}
                {category.popularBrands.length > 0 && (
                  <div className="absolute top-2 right-2">
                    <span className="px-2 py-0.5 rounded-md bg-[#0B2419]/85 text-[#D5F36A] text-[9px] sm:text-[10px] font-bold tracking-tight backdrop-blur-xs">
                      {category.popularBrands[0]}
                    </span>
                  </div>
                )}
              </div>

              {/* Text Information */}
              <div className="p-3 sm:p-4 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <h3 className="font-bold text-xs sm:text-sm text-[#0B2419] group-hover:text-[#123D2A] transition-colors leading-snug line-clamp-1">
                    {category.name}
                  </h3>
                  <p className="text-[11px] sm:text-xs text-[#5F6C63] mt-0.5 line-clamp-2 leading-relaxed hidden sm:block">
                    {category.shortDescription}
                  </p>
                </div>

                <div className="pt-2 border-t border-[#F5F1E7] flex items-center justify-between text-[10px] sm:text-[11px]">
                  <span className="font-medium text-[#5F6C63] truncate max-w-[90px] sm:max-w-[130px]">
                    {category.popularBrands.slice(0, 2).join(", ")}
                  </span>
                  <span className="font-bold text-[#123D2A] group-hover:text-[#0B2419] flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    <span>Explore</span>
                    <ArrowRight className="w-3 h-3 text-[#D5F36A] bg-[#123D2A] rounded-full p-0.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* View All Catalogue Link */}
        <div className="mt-8 sm:mt-10 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#0B2419] hover:bg-[#123D2A] text-[#F5F1E7] font-semibold text-xs sm:text-sm rounded-xl transition shadow-sm"
          >
            <LayoutGrid className="w-4 h-4 text-[#D5F36A]" />
            <span>Browse All {categories.length} Categories in Catalogue</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
