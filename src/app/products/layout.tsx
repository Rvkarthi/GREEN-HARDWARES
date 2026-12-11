import type { Metadata } from "next";
import companyData from "@/data/company.json";

const productsTitle = "Products & Building Materials";
const productsDescription =
  "Browse genuine Asian Paints, Finolex CPVC pipes, Vectus water tanks, Havells electricals, Crompton pumps & building materials at Green Hardwares Kuthalam.";

export const metadata: Metadata = {
  title: productsTitle,
  description: productsDescription,
  alternates: {
    canonical: "/products",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "/products",
    siteName: companyData.name,
    title: `${productsTitle} | ${companyData.name} ${companyData.address.city}`,
    description: productsDescription,
  },
  twitter: {
    card: "summary_large_image",
    title: `${productsTitle} | ${companyData.name} ${companyData.address.city}`,
    description: productsDescription,
  },
};

export default function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
