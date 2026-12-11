import React from "react";
import companyData from "@/data/company.json";
import productsData from "@/data/products.json";

const serializeJsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");

export function WebSiteJsonLd() {
  const domain = companyData.seo.productionDomain.replace(/\/+$/, "");

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${domain}/#website`,
    name: companyData.name,
    alternateName: [
      `${companyData.name} ${companyData.address.city}`,
      `${companyData.name} Mayiladuthurai`,
    ],
    url: `${domain}/`,
    publisher: {
      "@id": `${domain}/#store`,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(websiteSchema) }}
    />
  );
}

export function StoreJsonLd() {
  const domain = companyData.seo.productionDomain.replace(/\/+$/, "");

  const storeSchema = {
    "@context": "https://schema.org",
    "@type": ["HardwareStore", "LocalBusiness", "Store"],
    "@id": `${domain}/#store`,
    name: companyData.name,
    alternateName: `${companyData.name} ${companyData.address.city}`,
    description: companyData.seo.siteDescription,
    url: `${domain}/`,
    telephone: companyData.phone,
    email: companyData.email,
    image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80",
    logo: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80",
    hasMap: companyData.socialLinks?.find((s) => s.platform === "Google Maps")?.url || "https://maps.google.com",
    sameAs: companyData.socialLinks?.map((s) => s.url) || [],
    currenciesAccepted: "INR",
    paymentAccepted: "Cash, UPI, Credit Card, Debit Card, Net Banking",
    keywords: companyData.seo.keywords.join(", "),
    address: {
      "@type": "PostalAddress",
      streetAddress: `${companyData.address.street}, ${companyData.address.landmark}`,
      addressLocality: companyData.address.city,
      addressRegion: companyData.address.state,
      postalCode: companyData.address.pincode,
      addressCountry: "IN",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: 11.0594,
      longitude: 79.5539,
    },
    areaServed: [
      {
        "@type": "City",
        name: "Mayiladuthurai",
      },
      {
        "@type": "AdministrativeArea",
        name: "Kuthalam",
      },
      {
        "@type": "City",
        name: "Kumbakonam",
      },
      {
        "@type": "City",
        name: "Thanjavur",
      },
      {
        "@type": "City",
        name: "Nagapattinam",
      },
      {
        "@type": "AdministrativeArea",
        name: "Cauvery Delta Region, Tamil Nadu",
      },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
        ],
        opens: "08:30",
        closes: "21:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Sunday"],
        opens: "09:00",
        closes: "14:00",
      },
    ],
    priceRange: "₹₹",
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Building and Hardware Supplies",
      itemListElement: productsData.slice(0, 6).map((p) => ({
        "@type": "Offer",
        itemOffered: {
          "@type": "Product",
          name: p.name,
          brand: {
            "@type": "Brand",
            name: p.brand,
          },
          description: p.description,
        },
      })),
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "Where is Green Hardwares located in Kuthalam?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Green Hardwares is located on Main Road, Kuthalam (near Bus Stand, Mayiladuthurai Main Road), Kuthalam, Mayiladuthurai District, Tamil Nadu 609801.",
        },
      },
      {
        "@type": "Question",
        name: "Which areas do Green Hardwares supply hardware and building materials to?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Green Hardwares supplies and delivers hardware, plumbing, electrical, paints and building materials across Mayiladuthurai, Kuthalam, Kumbakonam, Thanjavur (Tanjore), Nagapattinam and the Cauvery Delta region of Tamil Nadu.",
        },
      },
      {
        "@type": "Question",
        name: "Which hardware and plumbing brands are available at Green Hardwares?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "We stock certified products from Asian Paints, Finolex Pipes, Vectus Water Tanks, Havells Electricals, Crompton Pumps, and Sintex PVC doors.",
        },
      },
      {
        "@type": "Question",
        name: "How can I get an instant price quotation for my building project in Mayiladuthurai or Kuthalam?",
        acceptedAnswer: {
          "@type": "Answer",
          text: `You can contact our store counter via WhatsApp at ${companyData.phone} with your product list for immediate pricing and delivery schedules.`,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(storeSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqSchema) }}
      />
    </>
  );
}
