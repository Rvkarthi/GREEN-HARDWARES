import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(amount?: number): string {
  if (amount === undefined || amount === null) {
    return "Price on Enquiry";
  }
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function cleanPhoneForWhatsApp(phone: string): string {
  // Remove non-digit characters
  const digits = phone.replace(/\D/g, "");
  // If 10 digits (India standard without 91), prepend 91
  if (digits.length === 10) {
    return `91${digits}`;
  }
  return digits;
}
