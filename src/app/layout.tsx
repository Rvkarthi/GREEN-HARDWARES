import type { Metadata, Viewport } from "next";
import "./globals.css";
import companyData from "@/data/company.json";
import { CartProvider } from "@/context/cart-context";
import { StoreJsonLd } from "@/components/seo/json-ld";

export const viewport: Viewport = {
  themeColor: "#123D2A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(companyData.seo.productionDomain),
  applicationName: companyData.name,
  title: {
    default: companyData.seo.siteTitle,
    template: `%s | ${companyData.name} ${companyData.address.city}`,
  },
  description: companyData.seo.siteDescription,
  keywords: companyData.seo.keywords,
  authors: [
    {
      name: `${companyData.name} ${companyData.address.city}`,
      url: companyData.seo.productionDomain,
    },
  ],
  creator: companyData.name,
  publisher: companyData.name,
  formatDetection: {
    telephone: true,
    address: true,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${companyData.seo.productionDomain}/`,
    siteName: companyData.name,
    title: companyData.seo.siteTitle,
    description: companyData.seo.siteDescription,
    images: [
      {
        url: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80",
        width: 1200,
        height: 630,
        alt: `${companyData.name} ${companyData.address.city} Showroom and Building Materials`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: companyData.seo.siteTitle,
    description: companyData.seo.siteDescription,
    images: ["https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80"],
  },
  verification: {
    google: "google3f4c1c9c08ed38fe",
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className="scroll-smooth antialiased"
    >
      <head>
        <StoreJsonLd />
      </head>
      <body suppressHydrationWarning className="min-h-full flex flex-col bg-[#F5F1E7] text-[#0B2419]">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
