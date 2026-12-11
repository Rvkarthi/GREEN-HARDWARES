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

const UPPERCASE_TOKENS = new Set([
  "pvc",
  "cpvc",
  "upvc",
  "swr",
  "hdpe",
  "mcb",
  "rccb",
  "led",
  "ss",
  "gi",
  "ms",
  "ac",
  "dc",
  "hp",
  "fr",
  "uv",
  "isi",
  "iso",
]);

export function titleFromImagePath(imagePathOrFileName: string): string {
  const trimmed = imagePathOrFileName.trim();
  if (!trimmed) return "";

  const withoutQuery = trimmed.split(/[?#]/)[0];
  const lastSegment = withoutQuery.split(/[/\\]/).pop() || "";
  if (!lastSegment) return "";

  const withoutExt = lastSegment.replace(/\.[a-z0-9]{2,5}$/i, "");
  // Strip trailing upload timestamp (e.g. -1712345678901)
  const withoutTimestamp = withoutExt.replace(/-\d{10,13}$/, "");

  const spaced = withoutTimestamp
    .replace(/(\d+)(inch|inches|ltr|litre|litres|liter|liters|meter|meters|mtr|pcs|pc|pack|set)\b/gi, "$1 $2")
    .replace(/[-_+]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!spaced) return "";

  return spaced
    .split(" ")
    .map((word) => {
      const lower = word.toLowerCase();
      if (UPPERCASE_TOKENS.has(lower)) {
        return lower.toUpperCase();
      }
      if (/^\d+l$/i.test(word)) {
        return `${word.slice(0, -1)}L`;
      }
      if (/^\d+(ml|mm|cm|kg|gm|g|w|v|a|kw|hp)$/i.test(word)) {
        const num = word.match(/^\d+/)?.[0] || "";
        const unit = word.slice(num.length);
        return `${num}${unit.toLowerCase() === "hp" || unit.toLowerCase() === "kw" ? unit.toUpperCase() : unit.toLowerCase()}`;
      }
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}
