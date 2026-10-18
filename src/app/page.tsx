"use client";

import React, { useState, useEffect } from "react";
import { Navbar } from "@/components/layout/navbar";
import { ScrollExpansionHero } from "@/components/ui/scroll-expansion-hero";
import { TrustIndicators } from "@/components/home/trust-indicators";
import { CategorySection } from "@/components/home/category-section";
import { FeaturedProducts } from "@/components/home/featured-products";
import { BrandsSection } from "@/components/home/brands-section";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { BuildingMaterialsBanner } from "@/components/home/building-materials-banner";
import { StoreIntroduction } from "@/components/home/store-introduction";
import { ContactSection } from "@/components/home/contact-section";
import { WhatsAppCtaBanner } from "@/components/home/whatsapp-cta-banner";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import {
  getCompanyConfig,
  getCategories,
  getProducts,
  defaultCompany,
  defaultCategories,
  defaultProducts,
} from "@/lib/data-provider";

export default function HomePage() {
  const [company, setCompany] = useState(defaultCompany);
  const [categories, setCategories] = useState(defaultCategories);
  const [products, setProducts] = useState(defaultProducts);

  useEffect(() => {
    const handleUpdate = () => {
      setCompany(getCompanyConfig());
      setCategories(getCategories());
      setProducts(getProducts());
    };
    window.addEventListener("gh-data-updated", handleUpdate);
    return () => window.removeEventListener("gh-data-updated", handleUpdate);
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F1E7] text-[#0B2419]">
      {/* Sticky Header Navigation */}
      <Navbar />

      <main>
        {/* 1. Hero with Scroll Expansion Animation */}
        <ScrollExpansionHero
          eyebrow="YOUR TRUSTED HARDWARE PARTNER"
          headline="Everything You Need to Build Better."
          description="From quality paints and plumbing essentials to electrical supplies, water tanks, and powerful pumps — find the right materials for every project."
          primaryCtaText="Explore Products"
          primaryCtaLink="#categories"
          secondaryCtaText="Contact on WhatsApp"
          whatsAppNumber={company.whatsapp}
          trustIndicators={[
            "Quality Products",
            "Trusted Brands",
            "Personal Assistance",
          ]}
        />

        {/* 2. Trust Indicators */}
        <TrustIndicators />

        {/* 3. Shop by Category */}
        <CategorySection categories={categories} />

        {/* 4. Featured Products */}
        <FeaturedProducts products={products} />

        {/* 5. Popular Brands */}
        <BrandsSection />

        {/* 6. Why Choose Green Hardwares (with Tamil Tagline) */}
        <WhyChooseUs />

        {/* 7. Building-Materials Promotional Banner */}
        <BuildingMaterialsBanner />

        {/* 8. Store Introduction */}
        <StoreIntroduction />

        {/* 9. Contact / Location Section */}
        <ContactSection />

        {/* 10. WhatsApp Call-to-Action */}
        <WhatsAppCtaBanner />
      </main>

      {/* 11. Complete Footer */}
      <Footer />

      {/* Global Slide-Over Cart Drawer */}
      <CartDrawer />
    </div>
  );
}
