"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "../../../utils/supabase/client";

interface Template {
  id: string;
  name: string;
  category: string;
  price: number | string;
  description: string;
  image_url: string;
  features: string[];
  demo_url: string;
  file_url?: string;
}

const mockTemplates: Record<string, Template> = {
  "kopi-nusantara": {
    id: "kopi-nusantara",
    name: "Kopi Nusantara - Landing Page",
    category: "Kuliner",
    price: 499000,
    description: "Landing page modern dengan galeri produk kopi lokal dan form kontak WhatsApp.",
    image_url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=60",
    features: ["Desain Responsif", "SEO Friendly", "Form Kontak WhatsApp"],
    demo_url: "/demo/kopi-nusantara",
  },
  "butik-cantik": {
    id: "butik-cantik",
    name: "Butik Cantik - E-Commerce",
    category: "Fashion",
    price: 2999000,
    description: "Toko online pakaian wanita premium dengan integrasi keranjang belanja dan Stripe.",
    image_url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=60",
    features: ["Integrasi Stripe", "Keranjang Belanja"],
    demo_url: "/demo/butik-cantik",
  },
  "bersih-rapi": {
    id: "bersih-rapi",
    name: "Jasa Bersih Rapi - Company Profile",
    category: "Jasa",
    price: 1499000,
    description: "Website company profile profesional untuk penyedia layanan kebersihan rumah tangga.",
    image_url: "https://images.unsplash.com/photo-1545173168-9f19472ef7f4?w=800&auto=format&fit=crop&q=60",
    features: ["5 Halaman Dinamis", "Daftar Harga Jasa"],
    demo_url: "/demo/bersih-rapi",
  },
  "personal-web": {
    id: "personal-web",
    name: "Personal Portfolio - Web Basic",
    category: "Portofolio",
    price: 0,
    description: "Template website pribadi minimalis untuk menampilkan resume, riwayat edukasi, galeri portofolio karya, dan kontak media sosial.",
    image_url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=60",
    features: ["Desain Single Page", "Responsif HP/Tablet", "Galeri Portofolio Ringkas"],
    demo_url: "/demo/personal-web",
  },
  "warung-sederhana": {
    id: "warung-sederhana",
    name: "Warung Sederhana - Landing Page Kuliner",
    category: "Kuliner",
    price: 0,
    description: "Website landing page sederhana untuk UMKM kuliner seperti warung makan, kedai kopi kecil, atau kedai jus.",
    image_url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=60",
    features: ["Menu Makanan & Minuman", "Informasi Alamat & Peta"],
    demo_url: "/demo/warung-sederhana",
  },
  "jasa-laundry": {
    id: "jasa-laundry",
    name: "Jasa Laundry - Landing Page Basic",
    category: "Jasa",
    price: 0,
    description: "Template landing page fungsional untuk penyedia layanan laundry kiloan dengan penawaran paket harga dan kontak pemesanan cepat.",
    image_url: "https://images.unsplash.com/photo-1545173168-9f19472ef7f4?w=800&auto=format&fit=crop&q=60",
    features: ["Daftar Paket & Harga Laundry", "Form Order Antar Jemput"],
    demo_url: "/demo/jasa-laundry",
  },
};

type ViewMode = "desktop" | "tablet" | "mobile";

export default function DemoPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const supabase = createClient();

  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<ViewMode>("desktop");
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchTemplate = async () => {
      try {
        const { data, error } = await supabase.from("templates").select("*").eq("id", id).single();
        if (error) throw error;
        if (data) {
          setTemplate(data as unknown as Template);
        } else {
          setTemplate(mockTemplates[id] || null);
        }
      } catch (err) {
        setTemplate(mockTemplates[id] || null);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplate();
  }, [id, supabase]);

  const handleCheckout = async () => {
    if (!template) return;
    const isFree = template.price === 0 || template.price === "0" || template.price === "Gratis";
    if (isFree) {
      alert("Unduhan dimulai! File template Web Basic Anda sedang diunduh...");
      window.open(template.file_url || "https://example.com/mock-template.zip", "_blank");
      return;
    }

    setCheckoutLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push(`/login?redirect=/templates/${id}`);
        return;
      }

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ templateId: template.id }),
      });

      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Gagal membuat sesi pembayaran Stripe.");
      }
    } catch (err: any) {
      alert("Terjadi kesalahan. Silakan coba lagi.");
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-900 text-white">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-sm text-zinc-400">Menyiapkan live demo...</p>
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-900 text-white p-6">
        <h2 className="text-2xl font-bold">Demo Tidak Ditemukan</h2>
        <p className="mt-2 text-zinc-400">Template yang Anda cari tidak tersedia untuk live demo.</p>
        <Link href="/templates" className="mt-6 rounded-xl bg-indigo-600 px-6 py-2 text-sm font-semibold hover:bg-indigo-500 transition-all">
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const isFree = template.price === 0 || template.price === "0" || template.price === "Gratis";
  const displayPrice = isFree
    ? "Gratis"
    : typeof template.price === "number" || !isNaN(Number(template.price))
    ? `Rp ${Number(template.price).toLocaleString("id-ID")}`
    : template.price;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-zinc-950 text-white">
      {/* Top Demo Bar */}
      <header className="flex h-16 items-center justify-between px-6 bg-zinc-900/90 border-b border-zinc-800 backdrop-blur-md z-50">
        {/* Left: Back Link & Info */}
        <div className="flex items-center gap-4">
          <Link
            href={`/templates/${template.id}`}
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-all shadow-md"
            title="Kembali ke Detail"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
            </svg>
          </Link>
          <div>
            <h1 className="font-bold text-sm leading-tight text-white line-clamp-1 max-w-[200px] sm:max-w-xs md:max-w-md">{template.name}</h1>
            <p className="text-[11px] text-zinc-400">{template.category} • <span className="text-indigo-400 font-bold">{displayPrice}</span></p>
          </div>
        </div>

        {/* Center: Device Viewport Selector */}
        <div className="hidden md:flex items-center gap-1.5 bg-zinc-950 p-1 rounded-xl border border-zinc-850">
          <button
            onClick={() => setViewMode("desktop")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === "desktop" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0V12a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 12V5.25" />
            </svg>
            Desktop
          </button>
          <button
            onClick={() => setViewMode("tablet")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === "tablet" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
            </svg>
            Tablet
          </button>
          <button
            onClick={() => setViewMode("mobile")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              viewMode === "mobile" ? "bg-indigo-600 text-white" : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 0 0 6 3.75v16.5a2.25 2.25 0 0 0 2.25 2.25h7.5A2.25 2.25 0 0 0 18 20.25V3.75a2.25 2.25 0 0 0-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
            </svg>
            Mobile
          </button>
        </div>

        {/* Right: Buy/Download CTA */}
        <div>
          <button
            onClick={handleCheckout}
            disabled={checkoutLoading}
            className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-md hover:bg-indigo-500 transition-all cursor-pointer disabled:opacity-50"
          >
            {checkoutLoading ? "Memproses..." : isFree ? "Unduh Gratis" : "Beli Sekarang"}
          </button>
        </div>
      </header>

      {/* Frame Viewport Container */}
      <main className="flex-grow flex items-center justify-center p-4 bg-zinc-950/90 overflow-y-auto">
        <div
          className={`h-full border border-zinc-800 bg-white text-zinc-900 transition-all duration-300 shadow-2xl relative ${
            viewMode === "desktop"
              ? "w-full rounded-none"
              : viewMode === "tablet"
              ? "max-w-[768px] w-full rounded-2xl h-[95%] border-[12px] border-zinc-900"
              : "max-w-[375px] w-full rounded-3xl h-[88%] border-[14px] border-zinc-900"
          }`}
        >
          {/* Mock Speaker/Camera bar for Tablet & Mobile mockups */}
          {viewMode !== "desktop" && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-4 bg-zinc-900 rounded-b-xl flex items-center justify-center gap-1.5 z-10">
              <div className="w-8 h-1 bg-zinc-850 rounded-full"></div>
              <div className="w-1.5 h-1.5 bg-zinc-800 rounded-full"></div>
            </div>
          )}
          
          <iframe
            src={`/demo/${template.id}/preview`}
            className="w-full h-full border-none rounded-none"
            title={`${template.name} - Live Demo Preview`}
          />
        </div>
      </main>
    </div>
  );
}
