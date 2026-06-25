"use client";

import React, { useState, useEffect } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import PricingCard from "../components/PricingCard";
import { createClient } from "../utils/supabase/client";

const faqs = [
  {
    question: "Berapa lama proses pengerjaan website?",
    answer: "Pengerjaan bervariasi sesuai paket. Paket Starter memerlukan 3-5 hari kerja, Paket Grow membutuhkan 7-10 hari kerja, sedangkan Paket Pro E-commerce memerlukan waktu 14-21 hari kerja, tergantung kompleksitas katalog dan integrasi payment gateway.",
  },
  {
    question: "Bagaimana dengan biaya domain dan hosting setelah tahun pertama?",
    answer: "Untuk tahun pertama, domain (.com/.co.id/.my.id) gratis. Setelah tahun pertama, Anda hanya perlu membayar biaya perpanjangan domain sekitar Rp 150.000 - Rp 250.000 per tahun. Hosting menggunakan infrastruktur Vercel dan Supabase secara gratis/skala mikro tanpa biaya bulanan tetap.",
  },
  {
    question: "Apakah website ini mudah dikelola sendiri oleh UMKM?",
    answer: "Tentu! Untuk Paket Grow dan Pro, kami menyertakan sistem pengelolaan konten (CMS) berbasis database Supabase yang sangat ramah pengguna. Anda akan mendapatkan video panduan singkat untuk menambah, mengubah, dan menghapus produk sendiri.",
  },
  {
    question: "Apa itu Stripe dan apakah aman untuk pembayaran?",
    answer: "Stripe adalah payment gateway internasional terkemuka yang terjamin keamanannya dan telah berlisensi. Pelanggan Anda dapat membayar menggunakan kartu kredit, debit, maupun e-wallet lokal secara instan dan aman.",
  },
  {
    question: "Apakah ada biaya tersembunyi?",
    answer: "Tidak ada biaya tersembunyi. Semua harga yang tertera di website ini bersifat transparan (one-time fee). Anda hanya membayar sesuai paket yang Anda pilih untuk pengerjaan awal.",
  },
];

const features = [
  {
    title: "Sangat Cepat & Responsif",
    description: "Website dibuat dengan Next.js yang teroptimasi, memastikan loading halaman super cepat di HP maupun komputer.",
    icon: (
      <svg className="h-6 w-6 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
      </svg>
    ),
  },
  {
    title: "Optimasi SEO & Kecepatan",
    description: "Struktur HTML semantik sesuai standar Google agar website UMKM Anda mudah ditemukan di halaman pencarian.",
    icon: (
      <svg className="h-6 w-6 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 15.75V18m-3-9v9m-3-5v5m-6-3a9 9 0 1 1 18 0 9 9 0 0 1-18 0Z" />
      </svg>
    ),
  },
  {
    title: "Database Supabase Aman",
    description: "Penyimpanan data produk, galeri, dan autentikasi pengguna terjamin aman dengan Row Level Security Supabase.",
    icon: (
      <svg className="h-6 w-6 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
      </svg>
    ),
  },
  {
    title: "Pembayaran Stripe Instan",
    description: "Terima pembayaran otomatis secara langsung tanpa perlu konfirmasi manual lewat WhatsApp.",
    icon: (
      <svg className="h-6 w-6 text-indigo-600 dark:text-indigo-400" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" />
      </svg>
    ),
  },
];

const portfolios = [
  {
    title: "Kopi Nusantara",
    category: "Landing Page Kuliner",
    image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&auto=format&fit=crop&q=60",
    desc: "Landing page modern dengan galeri produk kopi lokal dan form pemesanan WhatsApp.",
  },
  {
    title: "Butik Cantik",
    category: "E-Commerce Fashion",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&auto=format&fit=crop&q=60",
    desc: "Toko online pakaian wanita premium dengan integrasi keranjang belanja dan Stripe.",
  },
  {
    title: "Jasa Bersih Rapi",
    category: "Company Profile Jasa",
    image: "https://images.unsplash.com/photo-1545173168-9f19472ef7f4?w=800&auto=format&fit=crop&q=60",
    desc: "Website company profile profesional untuk penyedia layanan kebersihan rumah tangga.",
  },
];

interface SponsorLogoItemProps {
  sponsor: any;
}

const SponsorLogoItem: React.FC<SponsorLogoItemProps> = ({ sponsor }) => {
  const [tracked, setTracked] = useState(false);
  const elementRef = React.useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !tracked) {
            setTracked(true);
            fetch("/api/sponsors/track", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ sponsorId: sponsor.id, action: "impression" }),
            }).catch(() => {});
          }
        });
      },
      { threshold: 0.1 }
    );

    if (elementRef.current) {
      observer.observe(elementRef.current);
    }

    return () => {
      if (elementRef.current) {
        observer.unobserve(elementRef.current);
      }
    };
  }, [sponsor.id, tracked]);

  const handleClick = () => {
    fetch("/api/sponsors/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sponsorId: sponsor.id, action: "click" }),
    }).catch(() => {});
  };

  return (
    <a
      ref={elementRef}
      href={sponsor.website_url}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className="flex flex-col items-center gap-2 group transition-all"
    >
      <img
        src={sponsor.logo_url || ""}
        alt={sponsor.company_name}
        className={`h-12 w-auto object-contain transition-transform group-hover:scale-105 duration-350 ${
          sponsor.tier === "platinum" ? "max-h-16" : sponsor.tier === "gold" ? "max-h-12" : "max-h-9"
        }`}
      />
      <span className="text-[10px] font-bold text-zinc-400 group-hover:text-indigo-500 uppercase tracking-widest">{sponsor.company_name}</span>
    </a>
  );
};

export default function Home() {
  const supabase = createClient();
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const [sponsors, setSponsors] = useState<any[]>([]);

  useEffect(() => {
    async function fetchSponsors() {
      const { data } = await supabase
        .from("sponsors")
        .select("*")
        .eq("status", "active");
      if (data) {
        setSponsors(data);
      }
    }
    fetchSponsors();
  }, []);

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const handleSelectPlan = (planId: string) => {
    // Smooth scroll to contact or simulate payment flow
    const element = document.getElementById("kontak");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    } else {
      alert(`Anda memilih ${planId}. Kami akan segera mengarahkan Anda ke WhatsApp / Checkout Stripe.`);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 transition-colors duration-300">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(45rem_50rem_at_top,theme(colors.indigo.100),white)] dark:bg-[radial-gradient(45rem_50rem_at_top,theme(colors.zinc.900),theme(colors.zinc.950))] opacity-40 z-0" />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center lg:max-w-4xl lg:mx-auto">
            <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10 dark:bg-indigo-950/40 dark:text-indigo-400 dark:ring-indigo-400/20">
              Solusi Digital UMKM Indonesia 🇮🇩
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-6xl bg-gradient-to-r from-zinc-900 via-indigo-950 to-zinc-900 dark:from-zinc-100 dark:via-indigo-200 dark:to-zinc-100 bg-clip-text text-transparent">
              Bikin Website Premium Untuk UMKM Anda Dengan Mudah
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
              Tingkatkan kelas bisnis Anda dengan website berkecepatan tinggi, integrasi database modern Supabase, dan pembayaran online Stripe.
            </p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              <a
                href="#harga"
                className="rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 hover:shadow-indigo-600/30 transition-all"
              >
                Lihat Paket Harga
              </a>
              <a
                href="#portofolio"
                className="rounded-2xl border border-zinc-300 dark:border-zinc-700 bg-white/50 dark:bg-zinc-900/50 px-6 py-3 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all"
              >
                Lihat Portofolio
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Sponsorship / Supported Technologies */}
      <section className="py-8 border-y border-zinc-200/60 bg-zinc-100/50 dark:border-zinc-800/60 dark:bg-zinc-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
            Teknologi Pendukung Kami
          </p>
          <div className="mt-6 flex flex-wrap justify-center items-center gap-8 md:gap-16 opacity-60 dark:opacity-40">
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-700 dark:text-zinc-300">
              <span className="text-lg">▲</span> Next.js
            </div>
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-700 dark:text-zinc-300">
              <span className="text-emerald-500 text-lg">⚡</span> Supabase
            </div>
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-700 dark:text-zinc-300">
              <span className="text-indigo-500 text-lg">💳</span> Stripe
            </div>
            <div className="flex items-center gap-2 text-sm font-bold text-zinc-700 dark:text-zinc-300">
              <span className="text-sky-500 text-lg">≈</span> Tailwind CSS
            </div>
          </div>

          {sponsors.length > 0 && (
            <div className="mt-12 pt-8 border-t border-zinc-200/50 dark:border-zinc-800/50">
              <p className="text-center text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-500 mb-8">
                Sponsor Resmi RemeFlow
              </p>
              <div className="flex flex-wrap justify-center items-center gap-10 md:gap-16">
                {sponsors.map((sp) => (
                  <SponsorLogoItem key={sp.id} sponsor={sp} />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section id="fitur" className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Mengapa Memilih Jasa Pembuatan Website Kami?
            </h2>
            <p className="mt-4 text-zinc-600 dark:text-zinc-400">
              Kami menggabungkan teknologi modern kelas dunia untuk menghasilkan website yang cepat, aman, dan mudah dikonversi menjadi penjualan.
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="flex flex-col gap-4 p-6 rounded-2xl bg-white border border-zinc-200/80 shadow-md dark:bg-zinc-900/60 dark:border-zinc-800 transition-all hover:shadow-lg"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/40">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold">{feature.title}</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio Section */}
      <section id="portofolio" className="py-20 bg-zinc-100/50 dark:bg-zinc-900/20 lg:py-28 border-y border-zinc-200/50 dark:border-zinc-800/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Portofolio Website Klien Kami
            </h2>
            <p className="mt-4 text-zinc-600 dark:text-zinc-400">
              Intip beberapa proyek website UMKM yang telah kami rancang dengan sentuhan desain premium.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {portfolios.map((portfolio, idx) => (
              <div
                key={idx}
                className="group relative overflow-hidden rounded-2xl bg-white border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 shadow-md hover:shadow-xl transition-all duration-300"
              >
                <div className="flex h-48 items-center justify-center bg-zinc-100 dark:bg-zinc-800 overflow-hidden group-hover:scale-105 transition-transform duration-300 w-full relative">
                  {portfolio.image && (portfolio.image.startsWith("http") || portfolio.image.startsWith("/")) ? (
                    <img
                      src={portfolio.image}
                      alt={portfolio.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-6xl">{portfolio.image || "💻"}</span>
                  )}
                </div>
                <div className="p-6">
                  <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {portfolio.category}
                  </span>
                  <h3 className="mt-2 text-xl font-bold">{portfolio.title}</h3>
                  <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
                    {portfolio.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="harga" className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Paket Harga Pembuatan Website
            </h2>
            <p className="mt-4 text-zinc-600 dark:text-zinc-400">
              Pilih paket yang paling sesuai dengan kebutuhan bisnis UMKM Anda saat ini.
            </p>
          </div>

          <PricingCard onSelectPlan={handleSelectPlan} />
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-zinc-100/50 dark:bg-zinc-900/20 lg:py-28 border-y border-zinc-200/50 dark:border-zinc-800/50">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Pertanyaan yang Sering Diajukan
            </h2>
            <p className="mt-4 text-zinc-600 dark:text-zinc-400">
              Temukan jawaban atas kebingungan Anda seputar proses pembuatan website kami.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={index}
                  className="rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900 overflow-hidden transition-all shadow-sm"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="flex w-full items-center justify-between p-5 text-left font-semibold hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                  >
                    <span>{faq.question}</span>
                    <svg
                      className={`h-5 w-5 text-zinc-500 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      fill="none"
                      viewBox="0 0 24 24"
                      strokeWidth={2}
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
                    </svg>
                  </button>
                  {isOpen && (
                    <div className="border-t border-zinc-100 p-5 dark:border-zinc-800 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact / Call to Action CTA Card Section */}
      <section id="kontak" className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative isolate overflow-hidden bg-zinc-900 dark:bg-zinc-950 px-6 py-24 shadow-2xl rounded-3xl sm:px-24 xl:py-32">
            {/* Background decoration */}
            <svg
              viewBox="0 0 1024 1024"
              className="absolute left-1/2 top-1/2 -z-10 h-[64rem] w-[64rem] -translate-x-1/2 -translate-y-1/2 [mask-image:radial-gradient(closest-side,white,transparent)]"
              aria-hidden="true"
            >
              <circle cx={512} cy={512} r={512} fill="url(#gradient-circles)" fillOpacity="0.15" />
              <defs>
                <radialGradient id="gradient-circles">
                  <stop stopColor="#6366f1" />
                  <stop offset={1} stopColor="#a855f7" />
                </radialGradient>
              </defs>
            </svg>

            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Konsultasikan Kebutuhan Website Anda Sekarang
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-lg leading-relaxed text-zinc-300">
                Hubungi kami hari ini untuk konsultasi gratis. Kami siap membantu UMKM Anda bertumbuh ke ranah digital.
              </p>
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                <a
                  href="https://wa.me/6281234567890?text=Halo%20RemeFlow,%20saya%20tertarik%20untuk%20konsultasi%20pembuatan%20website%20UMKM."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-3.5 text-base font-semibold shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all"
                >
                  <svg className="h-5 w-5 fill-current" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.502-5.724-1.455L0 24zm6.59-4.846c1.6.95 3.488 1.449 5.407 1.45h.007c5.855 0 10.62-4.758 10.624-10.61.002-2.836-1.1-5.503-3.102-7.508C17.58 1.48 14.92 .38 12.083.38 6.223.38 1.46 5.138 1.456 10.99c-.001 1.876.49 3.714 1.424 5.314L1.87 21.16l4.777-1.252zM17.56 14.54c-.3-.15-1.782-.88-2.062-.98-.28-.1-.48-.15-.68.15-.2.3-.77.98-.94 1.18-.18.2-.35.23-.65.08-1.125-.565-2.064-1.135-2.885-1.855-.82-.72-1.353-1.58-1.513-1.85-.16-.3-.02-.46.13-.61.13-.13.3-.34.45-.51.15-.17.2-.29.3-.49.1-.2.05-.38-.02-.53-.07-.15-.68-1.63-.93-2.24-.25-.6-.5-.52-.68-.53-.18-.01-.38-.01-.58-.01-.2 0-.52.07-.8.37-.28.3-1.07 1.05-1.07 2.56 0 1.51 1.1 2.97 1.25 3.17.15.2 2.16 3.295 5.23 4.62.73.315 1.3.505 1.745.645.734.234 1.4.2 1.925.12.587-.09 1.782-.73 2.032-1.43.25-.7.25-1.3.17-1.43-.08-.1-.28-.2-.58-.35z" />
                  </svg>
                  Tanya via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
