"use client";

import React, { useState } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { createClient } from "../../utils/supabase/client";

interface SponsorTier {
  id: string;
  name: string;
  price: string;
  priceNum: number;
  features: string[];
  color: string;
}

const tiers: SponsorTier[] = [
  {
    id: "silver",
    name: "Silver Sponsor",
    price: "Rp 500.000",
    priceNum: 500000,
    features: ["Logo di Halaman Utama (Ukuran Kecil)", "Link ke Website Anda", "Disebut dalam Rilis Media"],
    color: "from-zinc-400 to-zinc-200",
  },
  {
    id: "gold",
    name: "Gold Sponsor",
    price: "Rp 1.500.000",
    priceNum: 1500000,
    features: ["Logo di Halaman Utama (Ukuran Sedang)", "Link ke Website Anda", "Disebut dalam Rilis Media", "Posting Khusus di Blog Kami"],
    color: "from-amber-500 to-yellow-350",
  },
  {
    id: "platinum",
    name: "Platinum Sponsor",
    price: "Rp 3.000.000",
    priceNum: 3000000,
    features: ["Logo di Halaman Utama (Ukuran Besar & Teratas)", "Link ke Website Anda", "Disebut dalam Rilis Media", "Posting Khusus di Blog Kami", "Logo di Footer Seluruh Halaman"],
    color: "from-indigo-500 to-cyan-400",
  },
];

export default function SponsorshipPage() {
  const supabase = createClient();
  const [companyName, setCompanyName] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [email, setEmail] = useState("");
  const [selectedTier, setSelectedTier] = useState("silver");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLogoFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        throw new Error("Anda harus masuk (login) terlebih dahulu sebelum mengajukan sponsorship.");
      }

      let logoUrl = "";
      if (logoFile) {
        const fileExt = logoFile.name.split(".").pop();
        const fileName = `${user.id}-${Math.random()}.${fileExt}`;
        const filePath = `sponsor-logos/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("sponsor-logos")
          .upload(filePath, logoFile);

        if (uploadError) throw new Error("Gagal mengunggah logo. Silakan coba lagi.");

        const { data } = supabase.storage.from("sponsor-logos").getPublicUrl(filePath);
        logoUrl = data.publicUrl;
      }

      const res = await fetch("/api/sponsors/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          companyName,
          websiteUrl,
          email,
          tier: selectedTier,
          logoUrl,
        }),
      });

      const result = await res.json();
      if (result.url) {
        window.location.href = result.url;
      } else {
        throw new Error(result.error || "Gagal menghubungkan ke Stripe.");
      }
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow mx-auto max-w-7xl w-full px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-700/10 dark:bg-indigo-950/40 dark:text-indigo-400">
            Sponsorship & Partners
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">Dukung Ekosistem UMKM</h1>
          <p className="mt-4 text-zinc-600 dark:text-zinc-400">
            Dukung gerakan go-digital bagi pelaku usaha mikro. Tampilkan brand Anda di hadapan ribuan UMKM se-Indonesia.
          </p>
        </div>

        <div className="grid gap-12 lg:grid-cols-3 mb-16">
          {tiers.map((tier) => (
            <div
              key={tier.id}
              onClick={() => setSelectedTier(tier.id)}
              className={`cursor-pointer relative rounded-3xl p-8 bg-white border shadow-md transition-all ${
                selectedTier === tier.id
                  ? "ring-2 ring-indigo-500 border-transparent dark:ring-indigo-400"
                  : "border-zinc-200 dark:border-zinc-800 dark:bg-zinc-900"
              }`}
            >
              <div className={`h-2 w-full absolute top-0 left-0 rounded-t-3xl bg-gradient-to-r ${tier.color}`} />
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">{tier.name}</h3>
              <p className="mt-4 text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">{tier.price}</p>
              <ul className="mt-6 space-y-3">
                {tier.features.map((feat, i) => (
                  <li key={i} className="flex items-start text-sm text-zinc-600 dark:text-zinc-400">
                    <svg className="h-5 w-5 text-indigo-500 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                    </svg>
                    {feat}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="max-w-2xl mx-auto rounded-3xl bg-white border border-zinc-200/80 p-8 shadow-xl dark:bg-zinc-900 dark:border-zinc-800">
          <h2 className="text-2xl font-bold mb-6 text-center">Form Pengajuan Sponsor</h2>
          {error && (
            <div className="mb-6 rounded-xl bg-red-50 p-4 text-sm text-red-700 border border-red-200 dark:bg-red-950/40 dark:border-red-800 dark:text-red-400">
              {error}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">Nama Perusahaan / Brand</label>
              <input
                type="text"
                required
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="PT Maju Bersama"
                className="mt-2 block w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">Website URL</label>
              <input
                type="url"
                required
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://majubersama.com"
                className="mt-2 block w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">Alamat Email Kontak</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@majubersama.com"
                className="mt-2 block w-full rounded-xl border border-zinc-300 px-4 py-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-zinc-700 dark:text-zinc-300">Logo Perusahaan</label>
              <input
                type="file"
                required
                accept="image/*"
                onChange={handleFileChange}
                className="mt-2 block w-full text-sm text-zinc-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-indigo-950/40 dark:file:text-indigo-400"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-xl text-center text-sm font-bold text-white bg-gradient-to-r from-indigo-600 to-violet-500 shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-50"
            >
              {loading ? "Memproses Pengajuan..." : "Ajukan Sponsor & Bayar"}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
