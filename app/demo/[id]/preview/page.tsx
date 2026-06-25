"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { createClient } from "../../../../utils/supabase/client";

interface Template {
  id: string;
  name: string;
  category: string;
  price: number | string;
  description: string;
  image_url: string;
  features: string[];
  demo_url: string;
}

const mockTemplates: Record<string, Template> = {
  "kopi-nusantara": {
    id: "kopi-nusantara",
    name: "Kopi Nusantara",
    category: "Kuliner",
    price: 499000,
    description: "Landing page modern dengan galeri produk kopi lokal dan form kontak WhatsApp.",
    image_url: "☕",
    features: ["Desain Responsif", "SEO Friendly", "Form Kontak WhatsApp", "Galeri Foto Menarik"],
    demo_url: "/demo/kopi-nusantara"
  },
  "butik-cantik": {
    id: "butik-cantik",
    name: "Butik Cantik",
    category: "Fashion",
    price: 2999000,
    description: "Toko online pakaian wanita premium dengan integrasi keranjang belanja dan Stripe.",
    image_url: "👗",
    features: ["Integrasi Stripe", "Keranjang Belanja", "Supabase Database", "Admin Panel"],
    demo_url: "/demo/butik-cantik"
  },
  "bersih-rapi": {
    id: "bersih-rapi",
    name: "Jasa Bersih Rapi",
    category: "Jasa",
    price: 1499000,
    description: "Website company profile profesional untuk penyedia layanan kebersihan rumah tangga.",
    image_url: "🧹",
    features: ["5 Halaman Dinamis", "Daftar Harga Jasa", "Form Reservasi Online", "Testimoni Pelanggan"],
    demo_url: "/demo/bersih-rapi"
  }
};

export default function TemplatePreviewPage() {
  const params = useParams();
  const id = params?.id as string;
  const supabase = createClient();
  const [template, setTemplate] = useState<Template | null>(null);
  const [loading, setLoading] = useState(true);

  // States for laundry calculator
  const [kg, setKg] = useState(5);
  const [laundryType, setLaundryType] = useState("regular");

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

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-white text-zinc-800">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  // --- 1. PERSONAL WEBSITE LAYOUT PREVIEW ---
  if (id === "personal-web") {
    return (
      <div className="min-h-screen bg-zinc-900 text-zinc-100 font-sans selection:bg-amber-400 selection:text-zinc-900">
        {/* Navbar */}
        <nav className="flex items-center justify-between px-8 py-6 border-b border-zinc-800 bg-zinc-900/80 sticky top-0 backdrop-blur-md z-30">
          <div className="text-xl font-bold tracking-tight">BUDI.<span className="text-amber-400">P</span></div>
          <div className="flex items-center gap-6 text-sm font-medium text-zinc-400">
            <a href="#about" className="hover:text-white transition-colors">Tentang</a>
            <a href="#projects" className="hover:text-white transition-colors">Karya</a>
            <a href="#experience" className="hover:text-white transition-colors">Pengalaman</a>
            <a href="#contact" className="px-4 py-2 bg-amber-400 text-zinc-900 rounded-lg hover:bg-amber-300 transition-all font-semibold">Kontak</a>
          </div>
        </nav>

        {/* Hero Section */}
        <section id="about" className="px-8 py-20 md:py-32 max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 text-center md:text-left">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">Web Designer & Frontend Developer</span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mt-4">
              Halo, Saya Budi Pratama
            </h1>
            <p className="mt-6 text-zinc-400 leading-relaxed">
              Saya membantu bisnis kecil dan profesional independen merancang antarmuka website yang bersih, interaktif, dan mudah digunakan. Berfokus pada Next.js, Tailwind CSS, dan desain minimalis premium.
            </p>
            <div className="mt-8 flex justify-center md:justify-start gap-4">
              <a href="#projects" className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-xl font-semibold text-sm transition-all border border-zinc-700">Lihat Portofolio</a>
              <a href="https://wa.me/6281234567890" target="_blank" className="px-6 py-3 bg-amber-400 text-zinc-900 hover:bg-amber-300 rounded-xl font-semibold text-sm transition-all shadow-lg shadow-amber-400/10">Hubungi Saya</a>
            </div>
          </div>
          <div className="w-48 h-48 md:w-64 md:h-64 rounded-3xl overflow-hidden border border-zinc-800 shadow-2xl relative">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80" alt="Avatar" className="w-full h-full object-cover" />
          </div>
        </section>

        {/* Projects Section */}
        <section id="projects" className="px-8 py-20 bg-zinc-950 border-t border-zinc-900">
          <div className="max-w-5xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-white">Showcase Proyek Terbaru</h2>
              <p className="text-zinc-500 mt-2 text-sm">Beberapa hasil desain dan pengembangan website klien yang telah selesai.</p>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="group rounded-2xl border border-zinc-900 overflow-hidden bg-zinc-900 hover:shadow-2xl transition-all duration-300">
                <div className="h-48 overflow-hidden relative">
                  <img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop&q=80" alt="Project 1" className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                </div>
                <div className="p-6">
                  <span className="text-xs text-amber-400 font-bold uppercase tracking-wider">Culinary Landing Page</span>
                  <h3 className="text-xl font-bold mt-2 text-white">Kopi Nusantara</h3>
                  <p className="text-zinc-400 mt-2 text-sm leading-relaxed">Merancang landing page interaktif dengan WhatsApp form order dan galeri visual kopi.</p>
                </div>
              </div>
              <div className="group rounded-2xl border border-zinc-900 overflow-hidden bg-zinc-900 hover:shadow-2xl transition-all duration-300">
                <div className="h-48 overflow-hidden relative">
                  <img src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=500&auto=format&fit=crop&q=80" alt="Project 2" className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                </div>
                <div className="p-6">
                  <span className="text-xs text-amber-400 font-bold uppercase tracking-wider">Fashion E-Commerce</span>
                  <h3 className="text-xl font-bold mt-2 text-white">Butik Cantik</h3>
                  <p className="text-zinc-400 mt-2 text-sm leading-relaxed">Pengembangan website toko online dengan Stripe payment gateway dan Supabase database.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="text-center py-12 border-t border-zinc-800 text-xs text-zinc-600 bg-zinc-900">
          <p>© {new Date().getFullYear()} Budi Pratama. Dibuat dengan Template Portofolio Gratis RemeFlow.</p>
        </footer>
      </div>
    );
  }

  // --- 2. RESTAURANT / WARUNG LAYOUT PREVIEW ---
  if (id === "warung-sederhana") {
    return (
      <div className="min-h-screen bg-[#FFFDF9] text-zinc-900 font-sans">
        {/* Top Header */}
        <nav className="flex items-center justify-between px-8 py-5 border-b border-amber-100 bg-white/90 sticky top-0 backdrop-blur-md z-30">
          <div className="text-xl font-black text-amber-600 tracking-tight">🍴 WARUNG NUSANTARA</div>
          <div className="flex items-center gap-6 text-sm font-bold text-zinc-600">
            <a href="#menu" className="hover:text-amber-600 transition-colors">Menu Populer</a>
            <a href="#tentang" className="hover:text-amber-600 transition-colors">Tentang Kami</a>
            <a href="https://wa.me/6281234567890" target="_blank" className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-full transition-all shadow-md">Pesan Sekarang</a>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative px-6 py-20 text-center bg-gradient-to-b from-amber-50 to-[#FFFDF9]">
          <div className="max-w-3xl mx-auto">
            <span className="inline-block px-3 py-1 bg-amber-100 text-amber-800 text-xs font-extrabold rounded-full uppercase tracking-wider">Cita Rasa Tradisional Indonesia</span>
            <h1 className="text-4xl md:text-5xl font-black text-zinc-900 mt-4 leading-tight">
              Sajian Istimewa Khas Nusantara, Hangat & Mengenyangkan
            </h1>
            <p className="mt-4 text-zinc-600 text-base max-w-xl mx-auto leading-relaxed">
              Dibuat dari resep warisan keluarga dengan bumbu rempah pilihan terbaik. Rasakan kelezatan nasi goreng gila, ayam bakar bumbu rujak, dan kopi susu gula aren orisinil kami.
            </p>
            <div className="mt-8 flex justify-center gap-4">
              <a href="#menu" className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl transition-all shadow-lg shadow-amber-500/20">Lihat Daftar Menu</a>
              <a href="https://wa.me/6281234567890" target="_blank" className="px-6 py-3 bg-zinc-900 hover:bg-zinc-800 text-white font-bold rounded-xl transition-all">Hubungi WhatsApp</a>
            </div>
          </div>
        </section>

        {/* Menu Grid */}
        <section id="menu" className="px-8 py-20 max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-zinc-900">Menu Populer Kami</h2>
            <p className="text-zinc-500 text-sm mt-2">Daftar hidangan lezat dan segar yang paling disukai pelanggan kami.</p>
          </div>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
            {[
              { name: "Nasi Goreng Gila", price: "Rp 25.000", image: "https://images.unsplash.com/photo-1601050690597-df056fb4ce78?w=300&auto=format&fit=crop&q=80", desc: "Nasi goreng pedas dengan suwiran ayam, sosis, bakso, dan bumbu rempah." },
              { name: "Ayam Bakar Bumbu Rujak", price: "Rp 28.000", image: "https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=300&auto=format&fit=crop&q=80", desc: "Ayam bakar empuk dimasak perlahan dengan bumbu rujak pedas manis gurih." },
              { name: "Kopi Susu Aren", price: "Rp 18.000", image: "https://images.unsplash.com/photo-1541167760496-1628856ab772?w=300&auto=format&fit=crop&q=80", desc: "Kopi espresso pilihan dicampur susu segar dingin dan sirup gula aren alami." },
              { name: "Es Jeruk Peras Asli", price: "Rp 12.000", image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=300&auto=format&fit=crop&q=80", desc: "Perasan jeruk manis segar langsung disajikan dingin dengan es batu kristal." }
            ].map((item, idx) => (
              <div key={idx} className="bg-white rounded-2xl border border-amber-100 overflow-hidden shadow-sm hover:shadow-md transition-all">
                <div className="h-40 relative overflow-hidden">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="p-5">
                  <h3 className="font-extrabold text-lg text-zinc-900">{item.name}</h3>
                  <p className="text-zinc-500 text-xs mt-1 leading-relaxed">{item.desc}</p>
                  <div className="flex items-center justify-between mt-4">
                    <span className="font-black text-amber-600 text-md">{item.price}</span>
                    <a href={`https://wa.me/6281234567890?text=Halo%20saya%20ingin%20pesan%20${encodeURIComponent(item.name)}`} target="_blank" className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-lg text-xs transition-all">Pesan</a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-zinc-900 text-zinc-400 text-center py-12 text-xs">
          <p>© {new Date().getFullYear()} Warung Nusantara. Dibuat dengan Template Kuliner Gratis RemeFlow.</p>
        </footer>
      </div>
    );
  }

  // --- 3. LAUNDRY SERVICE LAYOUT PREVIEW ---
  if (id === "jasa-laundry") {
    const regularRate = 6000;
    const expressRate = 12000;
    const currentRate = laundryType === "express" ? expressRate : regularRate;
    const estimatedCost = kg * currentRate;

    return (
      <div className="min-h-screen bg-sky-50/30 text-zinc-800 font-sans">
        {/* Header */}
        <nav className="flex items-center justify-between px-8 py-5 border-b border-sky-100 bg-white/90 sticky top-0 backdrop-blur-md z-30">
          <div className="text-xl font-bold text-sky-600 tracking-tight flex items-center gap-1">🫧 KILAT LAUNDRY</div>
          <div className="flex items-center gap-6 text-sm font-semibold text-zinc-600">
            <a href="#calculator" className="hover:text-sky-600 transition-colors">Kalkulator Biaya</a>
            <a href="#services" className="hover:text-sky-600 transition-colors">Paket Jasa</a>
            <a href="https://wa.me/6281234567890" target="_blank" className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-xl transition-all shadow-md">Hubungi Kami</a>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative px-6 py-20 text-center bg-gradient-to-b from-sky-100/40 to-transparent">
          <div className="max-w-3xl mx-auto">
            <span className="inline-block px-3 py-1 bg-sky-100 text-sky-700 text-xs font-bold rounded-full uppercase tracking-wider">Layanan Laundry Cepat & Bersih</span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-zinc-900 mt-4 leading-tight">
              Pakaian Bersih, Rapi, & Harum Tanpa Ribet
            </h1>
            <p className="mt-4 text-zinc-600 text-base max-w-xl mx-auto leading-relaxed">
              Jasa laundry kiloan dan satuan premium terdekat untuk wilayah Anda. Layanan cuci, setrika, pewangi tahan lama, serta fasilitas antar-jemput cepat.
            </p>
            <div className="mt-8">
              <a href="#calculator" className="px-6 py-3.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-sky-600/20">Kalkulasi Tarif Cucian</a>
            </div>
          </div>
        </section>

        {/* Pricing Calculator */}
        <section id="calculator" className="px-6 py-16 max-w-3xl mx-auto bg-white rounded-3xl border border-sky-100 shadow-xl mb-20">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-zinc-900">Kalkulator Estimasi Biaya Laundry</h2>
            <p className="text-zinc-500 text-xs mt-1">Masukkan berat pakaian Anda dan dapatkan perkiraan tarif instan.</p>
          </div>
          
          <div className="space-y-6">
            {/* Range slider for kg */}
            <div>
              <div className="flex justify-between text-sm font-semibold mb-2">
                <span>Berat Cucian (Kg):</span>
                <span className="text-sky-600 text-lg font-bold">{kg} Kg</span>
              </div>
              <input
                type="range"
                min="1"
                max="25"
                value={kg}
                onChange={(e) => setKg(Number(e.target.value))}
                className="w-full h-2 bg-zinc-200 rounded-lg appearance-none cursor-pointer accent-sky-600"
              />
            </div>

            {/* Radio Button for Service Type */}
            <div>
              <span className="text-sm font-semibold block mb-2">Pilih Kecepatan:</span>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setLaundryType("regular")}
                  className={`p-4 border rounded-2xl text-left transition-all ${
                    laundryType === "regular" ? "border-sky-600 bg-sky-50/40 text-sky-700 font-bold" : "border-zinc-200"
                  }`}
                >
                  <div className="text-sm">Regular (2-3 Hari)</div>
                  <div className="text-xs text-zinc-400 mt-1">Rp {regularRate.toLocaleString()}/Kg</div>
                </button>
                <button
                  type="button"
                  onClick={() => setLaundryType("express")}
                  className={`p-4 border rounded-2xl text-left transition-all ${
                    laundryType === "express" ? "border-sky-600 bg-sky-50/40 text-sky-700 font-bold" : "border-zinc-200"
                  }`}
                >
                  <div className="text-sm">Ekspres (24 Jam)</div>
                  <div className="text-xs text-zinc-400 mt-1">Rp {expressRate.toLocaleString()}/Kg</div>
                </button>
              </div>
            </div>

            {/* Estimated Total Price */}
            <div className="bg-sky-50/60 p-6 rounded-2xl border border-sky-100 flex items-center justify-between">
              <div>
                <span className="text-xs uppercase font-bold text-sky-700 tracking-widest block">Total Estimasi Tarif</span>
                <span className="text-3xl font-black text-sky-600">Rp {estimatedCost.toLocaleString("id-ID")}</span>
              </div>
              <a
                href={`https://wa.me/6281234567890?text=Halo%20Kilat%20Laundry%2C%20saya%20ingin%20memesan%20paket%20laundry%20${laundryType}%20dengan%20estimasi%20berat%20${kg}%20Kg.`}
                target="_blank"
                className="px-5 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl transition-all shadow-md"
              >
                Pesan via WA
              </a>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-zinc-900 text-zinc-400 text-center py-12 text-xs">
          <p>© {new Date().getFullYear()} Kilat Laundry. Dibuat dengan Template Laundry Gratis RemeFlow.</p>
        </footer>
      </div>
    );
  }

  // --- 4. DYNAMIC FALLBACK LANDING PAGE FOR PAID TEMPLATES ---
  // Create color styles dynamically depending on the template category or theme
  const getThemeColors = () => {
    switch (template?.category) {
      case "Kuliner":
        return { primary: "indigo-600", primaryBg: "bg-indigo-600", primaryText: "text-indigo-600", hoverBg: "hover:bg-indigo-500", grad: "from-indigo-50 to-violet-50" };
      case "Fashion":
        return { primary: "pink-600", primaryBg: "bg-pink-600", primaryText: "text-pink-600", hoverBg: "hover:bg-pink-500", grad: "from-pink-50 to-rose-50" };
      case "Teknologi":
        return { primary: "indigo-600", primaryBg: "bg-indigo-600", primaryText: "text-indigo-600", hoverBg: "hover:bg-indigo-500", grad: "from-indigo-50 to-cyan-50" };
      case "Properti":
        return { primary: "emerald-600", primaryBg: "bg-emerald-600", primaryText: "text-emerald-600", hoverBg: "hover:bg-emerald-500", grad: "from-emerald-50 to-teal-50" };
      default:
        return { primary: "indigo-600", primaryBg: "bg-indigo-600", primaryText: "text-indigo-600", hoverBg: "hover:bg-indigo-500", grad: "from-indigo-50 to-violet-50" };
    }
  };

  const colors = getThemeColors();
  const templateName = template?.name || "Premium Layout";
  const templateDesc = template?.description || "Template website premium dengan tata letak visual modern, performa loading tinggi, dan optimasi SEO.";
  const featuresList = template?.features || ["Optimasi SEO", "Responsif Layar", "Desain Elegan", "Supabase Database"];

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans transition-colors duration-300">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-zinc-200 bg-white/95 sticky top-0 backdrop-blur-md z-30">
        <div className="text-xl font-extrabold tracking-tight flex items-center gap-1.5">
          <span className="text-indigo-600">✨</span> {templateName.split(" - ")[0]}
        </div>
        <div className="flex items-center gap-6 text-sm font-semibold text-zinc-600">
          <a href="#fitur" className="hover:text-indigo-600 transition-colors">Fitur Utama</a>
          <a href="#deskripsi" className="hover:text-indigo-600 transition-colors">Tentang Proyek</a>
          <button onClick={() => alert("Anda sedang berada di halaman Live Preview demo.")} className={`px-4 py-2 ${colors.primaryBg} ${colors.hoverBg} text-white rounded-xl transition-all shadow-md text-xs font-bold`}>
            Live Demo Mode
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className={`relative px-6 py-24 text-center bg-gradient-to-br ${colors.grad}`}>
        <div className="max-w-3xl mx-auto">
          <span className="inline-block px-3 py-1 bg-white text-indigo-700 text-xs font-bold rounded-full border border-indigo-100 uppercase tracking-widest">
            {template?.category || "Website Template"}
          </span>
          <h1 className="text-4xl md:text-5xl font-black text-zinc-900 mt-6 leading-tight">
            Selamat Datang di Demo {templateName.split(" - ")[0]}
          </h1>
          <p className="mt-4 text-zinc-600 text-md leading-relaxed max-w-xl mx-auto">
            {templateDesc}
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <a href="#fitur" className={`px-6 py-3 ${colors.primaryBg} ${colors.hoverBg} text-white font-bold rounded-xl transition-all shadow-lg`}>
              Pelajari Fitur
            </a>
            <a href="#deskripsi" className="px-6 py-3 bg-white border border-zinc-300 hover:bg-zinc-100 text-zinc-700 font-bold rounded-xl transition-all">
              Detail Deskripsi
            </a>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="fitur" className="px-8 py-20 max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-extrabold text-zinc-900">Keunggulan Utama Kami</h2>
          <p className="text-zinc-500 text-sm mt-2">Daftar kapabilitas teknis yang disematkan langsung dalam template ini.</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-6">
          {featuresList.map((feature, idx) => (
            <div key={idx} className="flex gap-4 p-6 rounded-2xl bg-white border border-zinc-200 shadow-sm hover:shadow-md transition-all">
              <div className="h-10 w-10 flex items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 flex-shrink-0 text-xl font-bold">
                ✓
              </div>
              <div>
                <h3 className="font-extrabold text-lg text-zinc-900">{feature}</h3>
                <p className="text-zinc-500 text-xs mt-1 leading-relaxed">Fitur ini dirancang khusus untuk memastikan website Anda memiliki daya saing tinggi, responsif di HP/tablet, dan optimal di Google.</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Descriptive block */}
      <section id="deskripsi" className="px-8 py-20 bg-white border-t border-zinc-200">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1">
            <h2 className="text-3xl font-extrabold text-zinc-900 leading-tight">Mengenai Proyek Web ini</h2>
            <p className="text-zinc-600 mt-4 leading-relaxed text-sm">
              Layout ini dikembangkan untuk mencerminkan standardisasi website korporat dan e-commerce di era modern. Dilengkapi dengan optimasi loading secepat kilat menggunakan framework Next.js dan styling modern yang dinamis dari Tailwind CSS.
            </p>
            <p className="text-zinc-600 mt-4 leading-relaxed text-sm">
              Semua data dihubungkan secara dinamis ke backend database Supabase dengan sistem enkripsi data yang aman, memberikan kontrol admin yang komprehensif.
            </p>
          </div>
          {template?.image_url && (template.image_url.startsWith("http") || template.image_url.startsWith("/")) && (
            <div className="w-full md:w-80 h-48 rounded-2xl overflow-hidden border border-zinc-200 shadow-lg relative">
              <img src={template.image_url} alt={templateName} className="w-full h-full object-cover" />
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-zinc-950 text-zinc-500 text-center py-12 text-xs">
        <p>© {new Date().getFullYear()} {templateName.split(" - ")[0]}. Dibuat dengan Template Premium dari RemeFlow.</p>
      </footer>
    </div>
  );
}
