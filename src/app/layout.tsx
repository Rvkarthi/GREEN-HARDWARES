import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import companyData from "@/data/company.json";
import { CartProvider } from "@/context/cart-context";
import { StoreJsonLd } from "@/components/seo/json-ld";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#123D2A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(companyData.seo.productionDomain),
  title: {
    default: companyData.seo.siteTitle,
    template: `%s | ${companyData.name}`,
  },
  description: companyData.seo.siteDescription,
  keywords: companyData.seo.keywords,
  authors: [{ name: companyData.name }],
  creator: companyData.name,
  publisher: companyData.name,
  formatDetection: {
    telephone: true,
    address: true,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: companyData.seo.productionDomain,
    siteName: companyData.name,
    title: companyData.seo.siteTitle,
    description: companyData.seo.siteDescription,
    images: [
      {
        url: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80",
        width: 1200,
        height: 630,
        alt: "Green Hardwares Showroom and Building Materials",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: companyData.seo.siteTitle,
    description: companyData.seo.siteDescription,
    images: ["https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=80"],
  },
  alternates: {
    canonical: companyData.seo.productionDomain,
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
      className={`${geistSans.variable} ${geistMono.variable} scroll-smooth antialiased`}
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
