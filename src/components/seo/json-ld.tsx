import React from "react";
import companyData from "@/data/company.json";
import productsData from "@/data/products.json";

export function StoreJsonLd() {
  const storeSchema = {
    "@context": "https://schema.org",
    "@type": "HardwareStore",
    name: companyData.name,
    description: companyData.description,
    url: companyData.seo.productionDomain,
    telephone: companyData.phone,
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
      latitude: 10.3673,
      longitude: 77.9803,
    },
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
          offers: p.price
            ? {
                "@type": "Offer",
                price: p.price,
                priceCurrency: "INR",
                availability:
                  p.availability === "in_stock"
                    ? "https://schema.org/InStock"
                    : "https://schema.org/PreOrder",
              }
            : undefined,
        },
      })),
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(storeSchema) }}
    />
  );
}
