"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  Plus,
  Trash2,
  Edit2,
  Download,
  Upload,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Building,
  Package,
  Layers,
  Settings,
  X,
  Phone,
  MessageSquare,
  Lock,
  LogOut,
} from "lucide-react";
import { Product, ProductCategory, CompanyConfig } from "@/types";
import {
  getProducts,
  saveProducts,
  getCategories,
  getCompanyConfig,
  saveCompanyConfig,
  resetAllDataToDefault,
  exportBackupJSON,
  importBackupJSON,
} from "@/lib/data-provider";
import { formatINR } from "@/lib/utils";

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authUsername, setAuthUsername] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState<"products" | "company" | "categories" | "backup">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [company, setCompany] = useState<CompanyConfig>(getCompanyConfig());

  // Search in product list
  const [productSearch, setProductSearch] = useState("");

  // Modals
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<Partial<Product> | null>(null);
  const [deleteCandidate, setDeleteCandidate] = useState<Product | null>(null);

  // Status banners
  const [toastMessage, setToastMessage] = useState<{ text: string; type: "success" | "error" } | null>(null);

  // JSON Import state
  const [importJsonText, setImportJsonText] = useState("");

  useEffect(() => {
    // Check if demo session is stored
    const session = sessionStorage.getItem("gh_demo_admin_logged_in");
    if (session === "true") {
      setIsAuthenticated(true);
    }
    loadData();
  }, []);

  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadData = () => {
    setProducts(getProducts());
    setCategories(getCategories());
    setCompany(getCompanyConfig());
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Demo authentication check
    if (authUsername === "admin" && authPassword === "admin") {
      setIsAuthenticated(true);
      sessionStorage.setItem("gh_demo_admin_logged_in", "true");
      setAuthError("");
    } else {
      setAuthError("Invalid credentials. For this demo, use admin / admin.");
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem("gh_demo_admin_logged_in");
  };

  // Product CRUD
  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProduct || !currentProduct.name || !currentProduct.categoryId) {
      showToast("Please fill in the product name and category.", "error");
      return;
    }

    const updated = [...products];
    const isNew = !currentProduct.id;
    const finalProduct: Product = {
      id: currentProduct.id || `prod-custom-${Date.now()}`,
      slug: currentProduct.slug || currentProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      name: currentProduct.name,
      categoryId: currentProduct.categoryId,
      brand: currentProduct.brand || "Green Hardwares",
      description: currentProduct.description || "",
      features: currentProduct.features || ["High durability", "Certified quality"],
      image:
        currentProduct.image ||
        "https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?auto=format&fit=crop&w=800&q=80",
      price: currentProduct.price !== undefined && !isNaN(currentProduct.price) ? Number(currentProduct.price) : undefined,
      unit: currentProduct.unit || "Piece",
      availability: currentProduct.availability || "in_stock",
      featured: Boolean(currentProduct.featured),
      isDemoNotice: true,
    };

    if (isNew) {
      updated.unshift(finalProduct);
    } else {
      const idx = updated.findIndex((p) => p.id === finalProduct.id);
      if (idx !== -1) updated[idx] = finalProduct;
    }

    saveProducts(updated);
    setProducts(updated);
    setIsEditingProduct(false);
    setCurrentProduct(null);
    showToast(isNew ? "Product added successfully!" : "Product updated successfully!");
  };

  const handleDeleteConfirm = () => {
    if (!deleteCandidate) return;
    const updated = products.filter((p) => p.id !== deleteCandidate.id);
    saveProducts(updated);
    setProducts(updated);
    setDeleteCandidate(null);
    showToast("Product deleted from browser storage.");
  };

  // Company Form Save
  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    saveCompanyConfig(company);
    showToast("Store and WhatsApp settings saved to local browser!");
  };

  // Reset all
  const handleReset = () => {
    if (confirm("Are you sure you want to reset all data back to the default JSON values? Any browser edits will be cleared.")) {
      resetAllDataToDefault();
      loadData();
      showToast("All data successfully restored to factory defaults.");
    }
  };

  // Export JSON
  const handleDownloadBackup = () => {
    const json = exportBackupJSON();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `green-hardwares-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    showToast("Backup JSON file generated and downloaded.");
  };

  // Import JSON
  const handleImportJson = () => {
    if (!importJsonText.trim()) {
      showToast("Please paste JSON content to import.", "error");
      return;
    }
    const res = importBackupJSON(importJsonText);
    if (res.success) {
      loadData();
      setImportJsonText("");
      showToast(res.message);
    } else {
      showToast(res.message, "error");
    }
  };

  // Filtered products for admin
  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.brand.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.categoryId.toLowerCase().includes(productSearch.toLowerCase())
  );

  // Demo Login Screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F5F1E7] flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-[#E3DDD0] shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 bg-[#123D2A] text-[#D5F36A] rounded-2xl flex items-center justify-center mx-auto shadow">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-extrabold text-[#0B2419]">
              Store Administration
            </h1>
            <p className="text-xs text-[#66736A]">
              Demo Portal for Green Hardwares Store Staff
            </p>
          </div>

          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl text-amber-900 text-xs space-y-1">
            <span className="font-bold flex items-center gap-1">
              <ShieldAlert className="w-4 h-4 text-amber-700" />
              Demo Authentication Notice:
            </span>
            <p>
              This is a frontend demonstration. Sign in with the demo credentials below:
            </p>
            <p className="font-mono font-semibold pt-1">
              User: <span className="bg-amber-200/70 px-1.5 py-0.5 rounded">admin</span> &nbsp;|&nbsp; Pass: <span className="bg-amber-200/70 px-1.5 py-0.5 rounded">admin</span>
            </p>
          </div>

          {authError && (
            <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#0B2419] mb-1">
                Username
              </label>
              <input
                type="text"
                value={authUsername}
                onChange={(e) => setAuthUsername(e.target.value)}
                placeholder="admin"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#E3DDD0] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#0B2419] mb-1">
                Password
              </label>
              <input
                type="password"
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="admin"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-[#E3DDD0] bg-[#FAF8F4] focus:outline-none focus:ring-2 focus:ring-[#123D2A]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-[#123D2A] text-[#D5F36A] hover:bg-[#0B2419] font-bold text-xs sm:text-sm rounded-xl transition shadow cursor-pointer"
            >
              Sign In to Demo Dashboard
            </button>
          </form>

          <div className="pt-2 text-center">
            <Link
              href="/"
              className="text-xs text-[#123D2A] hover:underline inline-flex items-center gap-1 font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Admin Dashboard
  return (
    <div className="min-h-screen bg-[#F5F1E7] text-[#0B2419]">
      {/* Top Admin Header */}
      <header className="bg-[#0B2419] text-[#F5F1E7] border-b border-[#123D2A] px-4 sm:px-8 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xs text-[#D5F36A] hover:underline flex items-center gap-1 mr-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Storefront
          </Link>
          <div className="h-4 w-px bg-white/20" />
          <h1 className="font-extrabold text-sm sm:text-base tracking-tight text-white flex items-center gap-2">
            Green Hardwares <span className="text-[#D5F36A] text-xs font-normal">Admin Dashboard</span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-block text-[11px] bg-white/10 px-2.5 py-1 rounded-md text-[#D5F36A]">
            Browser Storage Mode
          </span>
          <button
            onClick={handleLogout}
            className="p-1.5 sm:px-3 sm:py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold flex items-center gap-1.5 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Toast Alert */}
      {toastMessage && (
        <div
          className={`fixed bottom-6 right-6 z-50 p-4 rounded-xl shadow-2xl border text-xs font-semibold flex items-center gap-2.5 animate-bounce ${
            toastMessage.type === "success"
              ? "bg-emerald-900 text-white border-emerald-500"
              : "bg-red-900 text-white border-red-500"
          }`}
        >
          {toastMessage.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 text-[#D5F36A]" />
          ) : (
            <AlertCircle className="w-4 h-4 text-red-300" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Persistence Notice */}
        <div className="p-4 rounded-2xl bg-[#123D2A]/10 border border-[#123D2A]/20 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-[#123D2A] shrink-0 mt-0.5" />
            <p className="text-[#0B2419] leading-relaxed">
              <strong>Local Demo Persistence:</strong> Additions and edits you make here are saved in your current browser&apos;s <code>localStorage</code> and dynamically reflect on the storefront. Use the <strong>Backup & Import</strong> tab to download your changes or transfer them to another device.
            </p>
          </div>
          <button
            onClick={handleReset}
            className="px-3 py-1.5 rounded-lg bg-white border border-[#E3DDD0] text-red-600 hover:bg-red-50 font-semibold text-xs whitespace-nowrap transition flex items-center gap-1 shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Reset All to Default
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-2 border-b border-[#E3DDD0] pb-2 overflow-x-auto text-xs sm:text-sm font-semibold">
          <button
            onClick={() => setActiveTab("products")}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition ${
              activeTab === "products"
                ? "bg-[#123D2A] text-[#D5F36A] shadow-xs"
                : "text-[#66736A] hover:bg-white"
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Products ({products.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("company")}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition ${
              activeTab === "company"
                ? "bg-[#123D2A] text-[#D5F36A] shadow-xs"
                : "text-[#66736A] hover:bg-white"
            }`}
          >
            <Building className="w-4 h-4" />
            <span>Store & WhatsApp Config</span>
          </button>

          <button
            onClick={() => setActiveTab("categories")}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition ${
              activeTab === "categories"
                ? "bg-[#123D2A] text-[#D5F36A] shadow-xs"
                : "text-[#66736A] hover:bg-white"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Categories ({categories.length})</span>
          </button>

          <button
            onClick={() => setActiveTab("backup")}
            className={`px-4 py-2 rounded-xl flex items-center gap-2 transition ${
              activeTab === "backup"
                ? "bg-[#123D2A] text-[#D5F36A] shadow-xs"
                : "text-[#66736A] hover:bg-white"
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Backup & JSON Import/Export</span>
          </button>
        </div>

        {/* TAB 1: PRODUCTS LIST & MANAGEMENT */}
        {activeTab === "products" && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-[#66736A] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Filter products by name or brand..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="w-full text-xs pl-9 pr-3 py-2 bg-white border border-[#E3DDD0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                />
              </div>

              <button
                onClick={() => {
                  setCurrentProduct({
                    name: "",
                    brand: "",
                    categoryId: categories[0]?.id || "plumbing-pipes",
                    price: undefined,
                    unit: "Piece",
                    availability: "in_stock",
                    description: "",
                    features: [],
                    featured: false,
                  });
                  setIsEditingProduct(true);
                }}
                className="w-full sm:w-auto px-4 py-2 bg-[#123D2A] text-[#D5F36A] hover:bg-[#0B2419] font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition shadow cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Product</span>
              </button>
            </div>

            {/* Products Table */}
            <div className="bg-white rounded-2xl border border-[#E3DDD0] overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF8F4] border-b border-[#E3DDD0] text-[#66736A] uppercase tracking-wider font-semibold">
                    <tr>
                      <th className="p-3.5">Product Name</th>
                      <th className="p-3.5">Category</th>
                      <th className="p-3.5">Brand</th>
                      <th className="p-3.5">Unit</th>
                      <th className="p-3.5">Price</th>
                      <th className="p-3.5">Availability</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F5F1E7]">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-[#FAF8F4]/80 transition">
                        <td className="p-3.5 font-bold text-[#0B2419] max-w-xs">
                          {p.name}
                          {p.featured && (
                            <span className="ml-1.5 px-1.5 py-0.5 bg-[#D5F36A] text-[#0B2419] font-bold rounded text-[9px]">
                              Featured
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 capitalize text-[#66736A]">
                          {p.categoryId.replace("-", " ")}
                        </td>
                        <td className="p-3.5 font-medium">{p.brand}</td>
                        <td className="p-3.5 text-[#66736A]">{p.unit}</td>
                        <td className="p-3.5 font-bold text-[#123D2A]">
                          {typeof p.price === "number" ? formatINR(p.price) : "Enquiry"}
                        </td>
                        <td className="p-3.5">
                          {p.availability === "in_stock" ? (
                            <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-semibold">
                              In Stock
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-semibold">
                              On Order
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-right space-x-1 shrink-0">
                          <button
                            onClick={() => {
                              setCurrentProduct(p);
                              setIsEditingProduct(true);
                            }}
                            className="p-1.5 text-[#123D2A] hover:bg-[#F5F1E7] rounded-lg transition"
                            title="Edit Product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteCandidate(p)}
                            className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                            title="Delete Product"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: COMPANY & WHATSAPP CONFIG */}
        {activeTab === "company" && (
          <div className="bg-white p-6 rounded-3xl border border-[#E3DDD0] shadow-sm max-w-3xl space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#0B2419]">Store Contact & WhatsApp Configuration</h2>
              <p className="text-xs text-[#66736A] mt-1">
                Update store numbers, Tamil Nadu physical address, and hours. These immediately control customer order routing.
              </p>
            </div>

            <form onSubmit={handleSaveCompany} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-[#0B2419] mb-1">Company Name</label>
                  <input
                    type="text"
                    value={company.name}
                    onChange={(e) => setCompany({ ...company, name: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-[#0B2419] mb-1">
                    WhatsApp Order Number (digits only, e.g. 6381644177)
                  </label>
                  <div className="relative">
                    <MessageSquare className="w-4 h-4 text-emerald-600 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={company.whatsapp}
                      onChange={(e) => setCompany({ ...company, whatsapp: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#123D2A] font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#0B2419] mb-1">Display Phone Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#66736A] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={company.phone}
                      onChange={(e) => setCompany({ ...company, phone: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#0B2419] mb-1">Store Email</label>
                  <input
                    type="email"
                    value={company.email}
                    onChange={(e) => setCompany({ ...company, email: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#0B2419] mb-1">Tamil Heritage Tagline</label>
                <input
                  type="text"
                  value={company.tamilTagline}
                  onChange={(e) => setCompany({ ...company, tamilTagline: e.target.value })}
                  className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-semibold text-[#0B2419] mb-1">Street / Area</label>
                  <input
                    type="text"
                    value={company.address.street}
                    onChange={(e) =>
                      setCompany({
                        ...company,
                        address: { ...company.address, street: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0B2419] mb-1">City / Town</label>
                  <input
                    type="text"
                    value={company.address.city}
                    onChange={(e) =>
                      setCompany({
                        ...company,
                        address: { ...company.address, city: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#0B2419] mb-1">Pincode</label>
                  <input
                    type="text"
                    value={company.address.pincode}
                    onChange={(e) =>
                      setCompany({
                        ...company,
                        address: { ...company.address, pincode: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#123D2A]"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#123D2A] text-[#D5F36A] hover:bg-[#0B2419] font-bold rounded-xl shadow transition cursor-pointer"
                >
                  Save Store Details
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 3: CATEGORIES OVERVIEW */}
        {activeTab === "categories" && (
          <div className="space-y-4">
            <div className="bg-white p-6 rounded-3xl border border-[#E3DDD0] shadow-sm">
              <h2 className="text-lg font-bold text-[#0B2419] mb-1">Material Categories Overview</h2>
              <p className="text-xs text-[#66736A] mb-6">
                The 12 primary hardware categories configured for Green Hardwares.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {categories.map((c) => {
                  const count = products.filter((p) => p.categoryId === c.id).length;
                  return (
                    <div key={c.id} className="p-4 rounded-xl border border-[#E3DDD0] bg-[#FAF8F4] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-[#0B2419]">{c.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#123D2A] text-[#D5F36A] font-bold text-[10px]">
                          {count} products
                        </span>
                      </div>
                      <p className="text-[11px] text-[#66736A] line-clamp-2">
                        {c.shortDescription}
                      </p>
                      <div className="text-[10px] text-[#123D2A] font-semibold pt-1 border-t border-[#E3DDD0]/60">
                        Brands: {c.popularBrands.join(", ")}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: BACKUP & IMPORT */}
        {activeTab === "backup" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Export */}
            <div className="bg-white p-6 rounded-3xl border border-[#E3DDD0] shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Download className="w-5 h-5 text-[#123D2A]" />
                <h3 className="font-bold text-base text-[#0B2419]">Export Catalogue Backup</h3>
              </div>
              <p className="text-xs text-[#66736A] leading-relaxed">
                Download a complete JSON export of all company configurations, categories, and products currently stored in your browser.
              </p>
              <button
                onClick={handleDownloadBackup}
                className="px-5 py-2.5 bg-[#123D2A] text-[#D5F36A] hover:bg-[#0B2419] font-bold text-xs rounded-xl transition shadow flex items-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" /> Download Backup JSON
              </button>
            </div>

            {/* Import */}
            <div className="bg-white p-6 rounded-3xl border border-[#E3DDD0] shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-[#123D2A]" />
                <h3 className="font-bold text-base text-[#0B2419]">Import JSON Data</h3>
              </div>
              <p className="text-xs text-[#66736A] leading-relaxed">
                Paste valid Green Hardwares JSON data below to import and replace current storage.
              </p>
              <textarea
                rows={5}
                value={importJsonText}
                onChange={(e) => setImportJsonText(e.target.value)}
                placeholder='Paste {"company": {...}, "products": [...]} here...'
                className="w-full text-xs font-mono p-3 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none focus:ring-1 focus:ring-[#123D2A] resize-none"
              />
              <button
                onClick={handleImportJson}
                className="px-5 py-2.5 bg-[#D5F36A] text-[#0B2419] hover:bg-[#C5E558] font-bold text-xs rounded-xl transition shadow flex items-center gap-2 cursor-pointer"
              >
                <Upload className="w-4 h-4" /> Validate & Import JSON
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit / Add Product Modal */}
      {isEditingProduct && currentProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setIsEditingProduct(false)}
          />
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border border-[#E3DDD0] text-xs space-y-4 z-10">
              <div className="flex items-center justify-between border-b border-[#E3DDD0] pb-3">
                <h3 className="font-bold text-sm text-[#0B2419]">
                  {currentProduct.id ? "Edit Product" : "Add New Product"}
                </h3>
                <button
                  onClick={() => setIsEditingProduct(false)}
                  className="p-1 rounded-lg text-[#66736A] hover:text-[#0B2419]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProduct} className="space-y-3">
                <div>
                  <label className="block font-semibold mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={currentProduct.name || ""}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, name: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Category *</label>
                    <select
                      value={currentProduct.categoryId || categories[0]?.id}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, categoryId: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Brand</label>
                    <input
                      type="text"
                      value={currentProduct.brand || ""}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, brand: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold mb-1">Price (₹, blank = Enquiry)</label>
                    <input
                      type="number"
                      value={currentProduct.price !== undefined ? currentProduct.price : ""}
                      onChange={(e) =>
                        setCurrentProduct({
                          ...currentProduct,
                          price: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Unit</label>
                    <input
                      type="text"
                      placeholder="e.g. 4L Can, Piece, 3m"
                      value={currentProduct.unit || ""}
                      onChange={(e) => setCurrentProduct({ ...currentProduct, unit: e.target.value })}
                      className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold mb-1">Availability</label>
                    <select
                      value={currentProduct.availability || "in_stock"}
                      onChange={(e) =>
                        setCurrentProduct({
                          ...currentProduct,
                          availability: e.target.value as "in_stock" | "available_on_order",
                        })
                      }
                      className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none"
                    >
                      <option value="in_stock">In Stock</option>
                      <option value="available_on_order">On Order</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold mb-1">Image URL (Unsplash or hosted)</label>
                  <input
                    type="text"
                    value={currentProduct.image || ""}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, image: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none font-mono text-[11px]"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={currentProduct.description || ""}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, description: e.target.value })}
                    className="w-full px-3 py-2 bg-[#FAF8F4] border border-[#E3DDD0] rounded-xl focus:outline-none resize-none"
                  />
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="featured-check"
                    checked={Boolean(currentProduct.featured)}
                    onChange={(e) => setCurrentProduct({ ...currentProduct, featured: e.target.checked })}
                    className="w-4 h-4 text-[#123D2A] rounded focus:ring-0"
                  />
                  <label htmlFor="featured-check" className="font-semibold text-[#0B2419]">
                    Show in Homepage Featured Section
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[#E3DDD0]">
                  <button
                    type="button"
                    onClick={() => setIsEditingProduct(false)}
                    className="px-4 py-2 rounded-xl bg-[#FAF8F4] text-[#66736A] hover:bg-[#E3DDD0] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#123D2A] text-[#D5F36A] font-bold hover:bg-[#0B2419] shadow cursor-pointer"
                  >
                    Save Product
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteCandidate && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setDeleteCandidate(null)}
          />
          <div className="min-h-full flex items-center justify-center p-4">
            <div className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl border border-[#E3DDD0] text-center space-y-4 z-10">
              <div className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mx-auto">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-base text-[#0B2419]">Delete Product?</h3>
              <p className="text-xs text-[#66736A]">
                Are you sure you want to remove &ldquo;<strong>{deleteCandidate.name}</strong>&rdquo; from your browser catalogue?
              </p>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setDeleteCandidate(null)}
                  className="flex-1 py-2.5 rounded-xl bg-[#FAF8F4] text-[#66736A] font-semibold text-xs hover:bg-[#E3DDD0]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteConfirm}
                  className="flex-1 py-2.5 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-700 shadow"
                >
                  Confirm Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
