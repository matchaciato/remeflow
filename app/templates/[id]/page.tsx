"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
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
    price: "Rp 499.000",
    description: "Landing page modern dengan galeri produk kopi lokal dan form kontak WhatsApp.",
    image_url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=60",
    features: [
      "Desain Responsif untuk Handphone & Tablet",
      "Optimasi SEO Google tingkat dasar",
      "Form Pemesanan & Kontak WhatsApp Terintegrasi",
      "Galeri Foto Produk Menarik",
      "Hosting Gratis di Vercel & Supabase",
      "Domain gratis (.my.id / .biz.id)",
    ],
    demo_url: "/demo/kopi-nusantara",
  },
  "butik-cantik": {
    id: "butik-cantik",
    name: "Butik Cantik - E-Commerce",
    category: "Fashion",
    price: "Rp 2.999.000",
    description: "Toko online pakaian wanita premium dengan integrasi keranjang belanja dan Stripe.",
    image_url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=60",
    features: [
      "Keranjang Belanja Dinamis",
      "Integrasi Payment Gateway Stripe",
      "Autentikasi User (Supabase Auth)",
      "Database Produk & Stok Supabase",
      "Admin Panel Sederhana untuk Tambah/Ubah Produk",
      "Domain gratis (.com / .co.id)",
    ],
    demo_url: "/demo/butik-cantik",
  },
  "bersih-rapi": {
    id: "bersih-rapi",
    name: "Jasa Bersih Rapi - Company Profile",
    category: "Jasa",
    price: "Rp 1.499.000",
    description: "Website company profile profesional untuk penyedia layanan kebersihan rumah tangga.",
    image_url: "https://images.unsplash.com/photo-1545173168-9f19472ef7f4?w=800&auto=format&fit=crop&q=60",
    features: [
      "Hingga 5 Halaman Profil Perusahaan",
      "Daftar Detail Layanan & Harga Jasa",
      "Form Reservasi & Kontak Online",
      "Testimoni & Review Pelanggan Terintegrasi",
      "Setup Google Analytics & SEO Utama",
      "Domain gratis (.com / .co.id)",
    ],
    demo_url: "/demo/bersih-rapi",
  },
  "personal-web": {
    id: "personal-web",
    name: "Personal Portfolio - Web Basic",
    category: "Portofolio",
    price: "0",
    description: "Template website pribadi minimalis untuk menampilkan resume, riwayat edukasi, galeri portofolio karya, dan kontak media sosial.",
    image_url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=60",
    features: [
      "Desain Single Page",
      "Responsif HP/Tablet",
      "Galeri Portofolio Ringkas",
      "Form Kontak Sosial Media",
      "Setup HTML & CSS Modern",
      "Hosting Gratis Selamanya"
    ],
    demo_url: "/demo/personal-web",
  },
  "warung-sederhana": {
    id: "warung-sederhana",
    name: "Warung Sederhana - Landing Page Kuliner",
    category: "Kuliner",
    price: "0",
    description: "Website landing page sederhana untuk UMKM kuliner seperti warung makan, kedai kopi kecil, atau kedai jus.",
    image_url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=60",
    features: [
      "Menu Makanan & Minuman",
      "Informasi Alamat & Peta",
      "Jam Operasional Kedai",
      "Tombol WhatsApp Order",
      "Template SEO Teroptimasi",
      "Loading Sangat Cepat"
    ],
    demo_url: "/demo/warung-sederhana",
  },
  "jasa-laundry": {
    id: "jasa-laundry",
    name: "Jasa Laundry - Landing Page Basic",
    category: "Jasa",
    price: "0",
    description: "Template landing page fungsional untuk penyedia layanan laundry kiloan dengan penawaran paket harga dan kontak pemesanan cepat.",
    image_url: "https://images.unsplash.com/photo-1545173168-9f19472ef7f4?w=800&auto=format&fit=crop&q=60",
    features: [
      "Daftar Paket & Harga Laundry",
      "Form Order Antar Jemput",
      "Informasi Alur Cuci",
      "Testimoni Pelanggan",
      "Desain Elegan Dan Clean",
      "Mudah Diedit & Diubah"
    ],
    demo_url: "/demo/jasa-laundry",
  },
};

export default function TemplateDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const supabase = createClient();

  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);
  const [checkoutLoading, setCheckoutLoading] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchTemplate = async () => {
      try {
        const { data, error } = await supabase.from("templates").select("*").eq("id", id).single();
        if (error) throw error;
        if (data) {
          setTemplate(data as Template);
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
    if (template?.price === 0 || template?.price === "0" || template?.price === "Gratis") {
      alert("Unduhan dimulai! File template Web Basic Anda sedang diunduh...");
      window.open(template.demo_url || "https://example.com/mock-template.zip", "_blank");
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
        body: JSON.stringify({ templateId: template?.id }),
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
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-sm text-zinc-500">Memuat detail template...</p>
        </div>
      </div>
    );
  }

  if (!template) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
        <Navbar />
        <div className="text-center py-32 max-w-md mx-auto">
          <h2 className="text-2xl font-bold">Template Tidak Ditemukan</h2>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">Template yang Anda cari tidak tersedia.</p>
          <Link href="/templates" className="mt-6 inline-flex rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-semibold">
            Kembali ke Katalog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow mx-auto max-w-7xl w-full px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          {/* Left: Template Preview Image */}
          <div className="flex flex-col gap-6">
            <div className="flex h-[32rem] items-center justify-center rounded-3xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-lg overflow-hidden relative">
              {template.image_url && (template.image_url.startsWith("http") || template.image_url.startsWith("/")) ? (
                <img
                  src={template.image_url}
                  alt={template.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-[10rem]">{template.image_url}</span>
              )}
            </div>
          </div>

          {/* Right: Info and purchase CTA */}
          <div className="flex flex-col justify-between">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                {template.category}
              </span>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl text-zinc-900 dark:text-zinc-50">
                {template.name}
              </h1>
              <p className="mt-6 text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {template.description}
              </p>

              <div className="mt-8">
                <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-50">Fitur Utama Template:</h3>
                <ul className="mt-4 space-y-3">
                  {template.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start">
                      <svg
                        className="h-5 w-5 text-indigo-500 flex-shrink-0 mt-0.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        strokeWidth={2}
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                      </svg>
                      <span className="ml-3 text-sm text-zinc-600 dark:text-zinc-400">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-10 border-t border-zinc-200 pt-8 dark:border-zinc-800">
              <div className="flex items-baseline justify-between mb-6">
                <span className="text-sm text-zinc-500">Harga Satu Kali Pembelian</span>
                <span className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                  {typeof template.price === "number" || !isNaN(Number(template.price))
                    ? Number(template.price) === 0
                      ? "Gratis"
                      : `Rp ${Number(template.price).toLocaleString("id-ID")}`
                    : template.price}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={handleCheckout}
                  disabled={checkoutLoading}
                  className="w-full py-3.5 px-4 rounded-xl text-center text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-500 shadow-md transition-all disabled:opacity-55"
                >
                  {checkoutLoading
                    ? "Memproses..."
                    : (template.price === 0 || template.price === "0" || template.price === "Gratis")
                    ? "Unduh Gratis"
                    : "Beli Sekarang"}
                </button>
                <a
                  href={template.demo_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-4 rounded-xl text-center text-sm font-bold text-zinc-700 bg-white border border-zinc-300 hover:bg-zinc-100 dark:bg-zinc-900 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 transition-all"
                >
                  Live Demo
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
