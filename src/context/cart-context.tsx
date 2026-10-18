"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { CartItem, Product } from "@/types";
import { cleanPhoneForWhatsApp, formatINR } from "@/lib/utils";
import { getCompanyConfig } from "@/lib/data-provider";

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  totalItemCount: number;
  subtotal: number;
  hasEnquiryItems: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  generateWhatsAppOrderUrl: (customerName?: string, notes?: string) => string;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CART_STORAGE_KEY = "green_hardwares_cart_v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(CART_STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load cart from localStorage", e);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
      } catch (e) {
        console.error("Failed to save cart to localStorage", e);
      }
    }
  }, [items, isLoaded]);

  const addToCart = (product: Product, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = items.reduce((sum, item) => {
    if (typeof item.product.price === "number") {
      return sum + item.product.price * item.quantity;
    }
    return sum;
  }, 0);

  const hasEnquiryItems = items.some((item) => item.product.price === undefined);

  const generateWhatsAppOrderUrl = (customerName?: string, notes?: string): string => {
    const company = getCompanyConfig();
    const phone = cleanPhoneForWhatsApp(company.whatsapp);

    let message = `*Green Hardwares — Order & Price Enquiry*\n`;
    message += `──────────────────────\n`;
    if (customerName && customerName.trim()) {
      message += `*Customer Name:* ${customerName.trim()}\n`;
    }
    if (notes && notes.trim()) {
      message += `*Delivery / Notes:* ${notes.trim()}\n`;
    }
    message += `\n*Selected Items:*\n`;

    items.forEach((item, index) => {
      const p = item.product;
      const priceText =
        typeof p.price === "number"
          ? `${formatINR(p.price)} x ${item.quantity} = ${formatINR(p.price * item.quantity)}`
          : `[Price on Enquiry] x ${item.quantity}`;
      message += `${index + 1}. *${p.name}*\n   Brand: ${p.brand} | Unit: ${p.unit}\n   Qty: ${item.quantity} (${priceText})\n\n`;
    });

    message += `──────────────────────\n`;
    if (subtotal > 0) {
      message += `*Estimated Subtotal:* ${formatINR(subtotal)}${hasEnquiryItems ? " (+ Enquiry Items)" : ""}\n`;
    } else {
      message += `*Pricing:* To be confirmed by store staff\n`;
    }
    message += `\n_Please confirm stock availability, delivery options, and final bill amount._`;

    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItemCount,
        subtotal,
        hasEnquiryItems,
        isCartOpen,
        setIsCartOpen,
        generateWhatsAppOrderUrl,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
