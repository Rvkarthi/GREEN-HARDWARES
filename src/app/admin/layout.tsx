import type { Metadata } from "next";
import companyData from "@/data/company.json";

export const metadata: Metadata = {
  title: "Catalogue Admin",
  description: `Local offline product catalogue management for ${companyData.name} ${companyData.address.city}.`,
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
