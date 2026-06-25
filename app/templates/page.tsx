"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { createClient } from "../../utils/supabase/client";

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

const mockTemplates: Template[] = [
  {
    id: "kopi-nusantara",
    name: "Kopi Nusantara - Landing Page",
    category: "Kuliner",
    price: "Rp 499.000",
    description: "Landing page modern dengan galeri produk kopi lokal dan form kontak WhatsApp.",
    image_url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=60",
    features: ["Desain Responsif", "SEO Friendly", "Form Kontak WhatsApp", "Galeri Foto Menarik"],
    demo_url: "/demo/kopi-nusantara",
  },
  {
    id: "butik-cantik",
    name: "Butik Cantik - E-Commerce",
    category: "Fashion",
    price: "Rp 2.999.000",
    description: "Toko online pakaian wanita premium dengan integrasi keranjang belanja dan Stripe.",
    image_url: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=60",
    features: ["Integrasi Stripe", "Keranjang Belanja", "Supabase Database", "Admin Panel"],
    demo_url: "/demo/butik-cantik",
  },
  {
    id: "bersih-rapi",
    name: "Jasa Bersih Rapi - Company Profile",
    category: "Jasa",
    price: "Rp 1.499.000",
    description: "Website company profile profesional untuk penyedia layanan kebersihan rumah tangga.",
    image_url: "https://images.unsplash.com/photo-1545173168-9f19472ef7f4?w=800&auto=format&fit=crop&q=60",
    features: ["5 Halaman Dinamis", "Daftar Harga Jasa", "Form Reservasi Online", "Testimoni Pelanggan"],
    demo_url: "/demo/bersih-rapi",
  },
  {
    id: "personal-web",
    name: "Personal Portfolio - Web Basic",
    category: "Portofolio",
    price: "0",
    description: "Template website pribadi minimalis untuk menampilkan resume, riwayat edukasi, galeri portofolio karya, dan kontak media sosial.",
    image_url: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=60",
    features: ["Desain Single Page", "Responsif HP/Tablet", "Galeri Portofolio Ringkas", "Form Kontak Sosial Media"],
    demo_url: "/demo/personal-web",
  },
  {
    id: "warung-sederhana",
    name: "Warung Sederhana - Landing Page Kuliner",
    category: "Kuliner",
    price: "0",
    description: "Website landing page sederhana untuk UMKM kuliner seperti warung makan, kedai kopi kecil, atau kedai jus.",
    image_url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=60",
    features: ["Menu Makanan & Minuman", "Informasi Alamat & Peta", "Jam Operasional Kedai", "Tombol WhatsApp Order"],
    demo_url: "/demo/warung-sederhana",
  },
  {
    id: "jasa-laundry",
    name: "Jasa Laundry - Landing Page Basic",
    category: "Jasa",
    price: "0",
    description: "Template landing page fungsional untuk penyedia layanan laundry kiloan dengan penawaran paket harga dan kontak pemesanan cepat.",
    image_url: "https://images.unsplash.com/photo-1545173168-9f19472ef7f4?w=800&auto=format&fit=crop&q=60",
    features: ["Daftar Paket & Harga Laundry", "Form Order Antar Jemput", "Informasi Alur Cuci", "Testimoni Pelanggan"],
    demo_url: "/demo/jasa-laundry",
  },
];

export default function TemplatesPage() {
  const supabase = createClient();
  const [templates, setTemplates] = useState<Template[]>(mockTemplates);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const { data, error } = await supabase.from("templates").select("*");
        if (error) throw error;
        if (data && data.length > 0) {
          setTemplates(data as Template[]);
        }
      } catch (err) {
        // Fallback to mock data on error
      } finally {
        setLoading(false);
      }
    };
    fetchTemplates();
  }, []);

  const categories = ["Semua", "Kuliner", "Fashion", "Jasa", "Portofolio", "Teknologi", "Kesehatan", "Properti", "Pendidikan"];

  const filteredTemplates = templates.filter((tpl) => {
    const matchesSearch = tpl.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tpl.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "Semua" || tpl.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow mx-auto max-w-7xl w-full px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl">Katalog Template Website</h1>
          <p className="mt-4 text-zinc-600 dark:text-zinc-400">
            Temukan desain website premium yang siap disesuaikan untuk bisnis UMKM Anda.
          </p>
        </div>

        {/* Filter & Search Bar */}
        <div className="mb-10 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                  selectedCategory === cat
                    ? "bg-indigo-600 text-white shadow-md"
                    : "bg-white border border-zinc-200 text-zinc-700 hover:bg-zinc-100 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-800"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="w-full md:max-w-xs relative">
            <input
              type="text"
              placeholder="Cari template..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 px-4 py-2.5 text-sm placeholder-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
            />
          </div>
        </div>

        {/* Templates Grid */}
        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800">
            <p className="text-zinc-500 dark:text-zinc-400">Tidak ada template yang ditemukan.</p>
          </div>
        ) : (
          <div className="grid gap-8 md:grid-cols-3">
            {filteredTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-white border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 shadow-md hover:shadow-xl transition-all duration-300"
              >
                <div>
                  <div className="flex h-48 items-center justify-center bg-zinc-100 dark:bg-zinc-800 overflow-hidden group-hover:scale-105 transition-transform duration-300 w-full relative">
                    {tpl.image_url && (tpl.image_url.startsWith("http") || tpl.image_url.startsWith("/")) ? (
                      <img
                        src={tpl.image_url}
                        alt={tpl.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-6xl">{tpl.image_url || "💻"}</span>
                    )}
                  </div>
                  <div className="p-6">
                    <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {tpl.category}
                    </span>
                    <h3 className="mt-2 text-xl font-bold text-zinc-900 dark:text-zinc-50">{tpl.name}</h3>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
                      {tpl.description}
                    </p>
                    <div className="mt-4 flex items-baseline">
                      <span className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
                        {typeof tpl.price === "number" || !isNaN(Number(tpl.price))
                          ? Number(tpl.price) === 0
                            ? "Gratis"
                            : `Rp ${Number(tpl.price).toLocaleString("id-ID")}`
                          : tpl.price}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0 mt-auto">
                  <Link
                    href={`/templates/${tpl.id}`}
                    className="block w-full py-2.5 px-4 rounded-xl text-center text-sm font-bold text-white bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 transition-all shadow-md"
                  >
                    Lihat Detail
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
