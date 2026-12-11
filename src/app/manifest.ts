import type { MetadataRoute } from "next";
import companyData from "@/data/company.json";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${companyData.name} ${companyData.address.city}`,
    short_name: companyData.name,
    description: companyData.seo.siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: companyData.brandColors.warmCream,
    theme_color: companyData.brandColors.forestGreen,
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
