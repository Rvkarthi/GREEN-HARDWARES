import { MetadataRoute } from "next";
import companyData from "@/data/company.json";

export default function robots(): MetadataRoute.Robots {
  const domain = companyData.seo.productionDomain || "https://greenhardwares.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin"],
      },
    ],
    sitemap: `${domain}/sitemap.xml`,
  };
}
