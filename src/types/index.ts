export interface CompanyConfig {
  name: string;
  tagline: string;
  tamilTagline: string;
  description: string;
  address: {
    street: string;
    landmark: string;
    city: string;
    district: string;
    state: string;
    pincode: string;
    country: string;
  };
  serviceAreas?: string[];
  phone: string;
  whatsapp: string;
  email: string;
  businessHours: {
    days: string;
    hours: string;
  }[];
  socialLinks: {
    platform: string;
    url: string;
  }[];
  seo: {
    siteTitle: string;
    siteDescription: string;
    keywords: string[];
    productionDomain: string;
  };
  brandColors: {
    forestGreen: string;
    deepGreen: string;
    warmCream: string;
    limeAccent: string;
    mutedText: string;
  };
}

export interface ProductCategory {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  detailedDescription: string;
  iconName: string;
  image: string;
  popularBrands: string[];
  featuredOrder?: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  categoryId: string;
  brand: string;
  description: string;
  features: string[];
  image: string;
  price?: number;
  unit: string;
  availability: "in_stock" | "available_on_order" | "enquire_only" | string;
  featured: boolean;
  specifications?: Record<string, string | undefined>;
  isDemoNotice?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
