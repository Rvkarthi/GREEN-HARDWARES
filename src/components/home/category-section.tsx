"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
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
  DoorClosed: <DoorClosed className="w-5 h-5 text-[#D5F36A]" />,
  Pipette: <Pipette className="w-5 h-5 text-[#D5F36A]" />,
  Zap: <Zap className="w-5 h-5 text-[#D5F36A]" />,
  PaintBucket: <PaintBucket className="w-5 h-5 text-[#D5F36A]" />,
  Layers: <Layers className="w-5 h-5 text-[#D5F36A]" />,
  Wrench: <Wrench className="w-5 h-5 text-[#D5F36A]" />,
  Cpu: <Cpu className="w-5 h-5 text-[#D5F36A]" />,
  Droplet: <Droplet className="w-5 h-5 text-[#D5F36A]" />,
  Building2: <Building2 className="w-5 h-5 text-[#D5F36A]" />,
  Cog: <Cog className="w-5 h-5 text-[#D5F36A]" />,
  ShieldCheck: <ShieldCheck className="w-5 h-5 text-[#D5F36A]" />,
  Sparkles: <Sparkles className="w-5 h-5 text-[#D5F36A]" />,
  Hammer: <Hammer className="w-5 h-5 text-[#D5F36A]" />,
  HardHat: <HardHat className="w-5 h-5 text-[#D5F36A]" />,
  Sprout: <Sprout className="w-5 h-5 text-[#D5F36A]" />,
};

export function CategorySection({ categories, showAll = false }: CategorySectionProps) {
  // On homepage, show the top 8 by featuredOrder. On /products, show all.
  const displayedCategories = showAll
    ? categories
    : [...categories]
        .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99))
        .slice(0, 8);

  const remainingCount = categories.length - displayedCategories.length;

  return (
    <section id="categories" className="py-20 bg-[#F5F1E7] border-t border-[#E3DDD0]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
          <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#123D2A] bg-[#E3DDD0]/50 px-3.5 py-1 rounded-full">
            EXPLORE OUR CATALOGUE
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0B2419] tracking-tight">
            Shop by Category
          </h2>
          <p className="text-sm sm:text-base text-[#66736A] leading-relaxed">
            From residential plumbing repairs to heavy construction sites and commercial electrical fitouts, discover genuine, certified building materials.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {displayedCategories.map((category) => (
            <Link
              key={category.id}
              href={`/products?category=${category.id}`}
              className="group relative bg-white rounded-2xl border border-[#E3DDD0] overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col"
            >
              {/* Media Banner */}
              <div className="relative w-full h-44 bg-[#FAF8F4] overflow-hidden flex-shrink-0">
                <Image
                  src={category.image}
                  alt={category.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B2419]/75 via-transparent to-transparent" />

                {/* Floating Category Icon */}
                <div className="absolute bottom-3 left-3 w-9 h-9 rounded-xl bg-[#123D2A] border border-[#D5F36A]/30 flex items-center justify-center shadow-md">
                  {iconMap[category.iconName] || <Wrench className="w-5 h-5 text-[#D5F36A]" />}
                </div>
              </div>

              {/* Text Information */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-2">
                <div>
                  <h3 className="font-bold text-sm text-[#0B2419] group-hover:text-[#123D2A] transition-colors leading-snug">
                    {category.name}
                  </h3>
                  <p className="text-xs text-[#66736A] mt-1 line-clamp-2 leading-relaxed">
                    {category.shortDescription}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-[#F5F1E7] flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-[#123D2A] truncate max-w-[160px]">
                    {category.popularBrands.slice(0, 2).join(" · ")}
                  </span>
                  <span className="font-bold text-xs text-[#123D2A] group-hover:text-[#0B2419] flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                    View
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Browse All button (only shown when not displaying all) */}
        {!showAll && remainingCount > 0 && (
          <div className="mt-10 text-center">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#0B2419] hover:bg-[#123D2A] text-[#F5F1E7] font-semibold text-sm rounded-xl transition shadow-sm"
            >
              <LayoutGrid className="w-4 h-4 text-[#D5F36A]" />
              <span>Browse All {categories.length} Categories</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
