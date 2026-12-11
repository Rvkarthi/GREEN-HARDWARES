import React from "react";
import { Navbar } from "@/components/layout/navbar";
import { ScrollExpansionHero } from "@/components/ui/scroll-expansion-hero";
import { TrustIndicators } from "@/components/home/trust-indicators";
import { CategorySection } from "@/components/home/category-section";
import { FeaturedProducts } from "@/components/home/featured-products";
import { BrandsSection } from "@/components/home/brands-section";
import { WhyChooseUs } from "@/components/home/why-choose-us";
import { BuildingMaterialsBanner } from "@/components/home/building-materials-banner";
import { StoreIntroduction } from "@/components/home/store-introduction";
import { LocalSeoAreas } from "@/components/home/local-seo-areas";
import { ContactSection } from "@/components/home/contact-section";
import { WhatsAppCtaBanner } from "@/components/home/whatsapp-cta-banner";
import { Footer } from "@/components/layout/footer";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { WebSiteJsonLd } from "@/components/seo/json-ld";
import {
  getCompanyConfig,
  getCategories,
  getProducts,
} from "@/lib/data-provider";

export default function HomePage() {
  const company = getCompanyConfig();
  const categories = getCategories();
  const products = getProducts();

  return (
    <div className="min-h-screen bg-[#F5F1E7] text-[#0B2419] pb-20 lg:pb-0">
      <WebSiteJsonLd />
      {/* Header Navigation */}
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

        {/* 2. Trust Indicators removed per request */}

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

        {/* 8.5 Local SEO: Areas Served across Cauvery Delta */}
        <LocalSeoAreas whatsappNumber={company.whatsapp} />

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
