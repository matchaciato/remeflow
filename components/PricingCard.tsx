"use client";

import React from "react";

interface PricingPlan {
  id: string;
  name: string;
  price: string;
  description: string;
  features: string[];
  popular?: boolean;
  color: string;
  buttonText: string;
}

const plans: PricingPlan[] = [
  {
    id: "starter",
    name: "Paket Starter",
    price: "Rp 499.000",
    description: "Cocok untuk UMKM mikro yang baru memulai kehadiran digital.",
    features: [
      "1 Halaman (Landing Page Premium)",
      "Desain Modern & Responsif",
      "Domain gratis (.my.id / .biz.id)",
      "Integrasi Form Kontak & WhatsApp",
      "Penyimpanan Gambar Produk Dasar",
      "Hosting Gratis (Vercel & Supabase)",
      "Pengerjaan 3-5 Hari Kerja",
    ],
    color: "from-blue-600 to-cyan-500",
    buttonText: "Pilih Starter",
  },
  {
    id: "grow",
    name: "Paket Grow",
    price: "Rp 1.499.000",
    description: "Sempurna untuk bisnis berkembang yang butuh katalog interaktif.",
    features: [
      "Hingga 5 Halaman Dinamis",
      "Katalog Produk & Galeri Modern",
      "Database Supabase Terintegrasi",
      "Domain gratis (.com / .co.id)",
      "Form Pemesanan & Kontak WhatsApp Pro",
      "Setup Google Analytics & SEO Utama",
      "Pengerjaan 7-10 Hari Kerja",
    ],
    popular: true,
    color: "from-indigo-600 to-violet-500",
    buttonText: "Pilih Grow (Terpopuler)",
  },
  {
    id: "pro",
    name: "Paket Pro E-Commerce",
    price: "Rp 2.999.000",
    description: "Website e-commerce penuh dengan payment gateway Stripe.",
    features: [
      "Situs E-commerce Multi-halaman Lengkap",
      "Autentikasi Pengguna & Dashboard Supabase",
      "Integrasi Payment Gateway Stripe",
      "Supabase Storage (Akses File Aman)",
      "Keranjang Belanja & Sistem Manajemen Stok",
      "Pelatihan Admin & Maintenance 1 Bulan",
      "Pengerjaan 14-21 Hari Kerja",
    ],
    color: "from-fuchsia-600 to-pink-500",
    buttonText: "Pilih Pro E-Commerce",
  },
];

interface PricingCardProps {
  onSelectPlan?: (planId: string) => void;
}

export default function PricingCard({ onSelectPlan }: PricingCardProps) {
  return (
    <div className="grid gap-8 lg:grid-cols-3 lg:gap-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {plans.map((plan) => (
        <div
          key={plan.id}
          className={`relative flex flex-col justify-between rounded-3xl bg-white p-8 shadow-xl border transition-all duration-300 hover:-translate-y-2 dark:bg-zinc-900 dark:border-zinc-800 ${
            plan.popular
              ? "ring-2 ring-indigo-500 border-transparent dark:ring-indigo-400"
              : "border-zinc-200"
          }`}
        >
          {plan.popular && (
            <div className="absolute -top-5 left-0 right-0 mx-auto w-max rounded-full bg-gradient-to-r from-indigo-600 to-violet-500 px-4 py-1 text-xs font-semibold text-white shadow-md">
              Paling Populer
            </div>
          )}

          <div>
            {/* Header */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">{plan.name}</h3>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400 min-h-[40px]">
                {plan.description}
              </p>
              <div className="mt-4 flex items-baseline">
                <span className="text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                  {plan.price}
                </span>
                <span className="ml-1 text-sm text-zinc-500 dark:text-zinc-500">/sekali bayar</span>
              </div>
            </div>

            {/* Features */}
            <ul className="space-y-4 border-t border-zinc-100 pt-6 dark:border-zinc-800">
              {plan.features.map((feature, index) => (
                <li key={index} className="flex items-start">
                  <div className="flex-shrink-0 mt-0.5">
                    <svg
                      className="h-5 w-5 text-indigo-500 dark:text-indigo-400"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </div>
                  <span className="ml-3 text-sm text-zinc-600 dark:text-zinc-400 leading-tight">
                    {feature}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Action Button */}
          <div className="mt-8">
            <button
              onClick={() => onSelectPlan && onSelectPlan(plan.id)}
              className={`w-full py-3 px-4 rounded-xl text-center text-sm font-bold text-white transition-all shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                plan.popular
                  ? "bg-gradient-to-r from-indigo-600 to-violet-500 hover:from-indigo-700 hover:to-violet-600 focus:ring-indigo-500"
                  : "bg-zinc-900 hover:bg-zinc-800 focus:ring-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200"
              }`}
            >
              {plan.buttonText}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
