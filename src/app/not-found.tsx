import React from "react";
import Link from "next/link";
import { Wrench, ArrowLeft, ShoppingCart } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F5F1E7] flex flex-col items-center justify-center p-6 text-center text-[#0B2419]">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 sm:p-10 border border-[#E3DDD0] shadow-xl space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-[#123D2A] text-[#D5F36A] flex items-center justify-center mx-auto shadow-md">
          <Wrench className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-[#123D2A] bg-[#E3DDD0]/50 px-3 py-1 rounded-full">
            ERROR 404
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0B2419] tracking-tight">
            Material or Page Not Found
          </h1>
          <p className="text-xs sm:text-sm text-[#5F6C63] leading-relaxed">
            The page or product catalogue item you are looking for may have moved or is temporarily unavailable.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto px-5 py-2.5 bg-[#123D2A] hover:bg-[#0B2419] text-[#F5F1E7] font-semibold text-xs sm:text-sm rounded-xl transition flex items-center justify-center gap-2 shadow"
          >
            <ArrowLeft className="w-4 h-4 text-[#D5F36A]" />
            <span>Return to Home</span>
          </Link>

          <Link
            href="/products"
            className="w-full sm:w-auto px-5 py-2.5 bg-[#FAF8F4] hover:bg-[#E3DDD0] text-[#0B2419] font-semibold text-xs sm:text-sm rounded-xl border border-[#E3DDD0] transition flex items-center justify-center gap-2"
          >
            <ShoppingCart className="w-4 h-4 text-[#123D2A]" />
            <span>Browse Catalogue</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
