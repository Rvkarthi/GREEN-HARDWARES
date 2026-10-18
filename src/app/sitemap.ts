import { MetadataRoute } from "next";
import companyData from "@/data/company.json";
import categoriesData from "@/data/categories.json";

export default function sitemap(): MetadataRoute.Sitemap {
  const domain = companyData.seo.productionDomain || "https://greenhardwares.com";

  const routes: MetadataRoute.Sitemap = [
    {
      url: domain,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${domain}/products`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
  ];

  // Dynamic category filter URLs
  categoriesData.forEach((c) => {
    routes.push({
      url: `${domain}/products?category=${c.id}`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  });

  return routes;
}
