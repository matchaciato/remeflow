"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "../../../components/Navbar";
import Footer from "../../../components/Footer";
import { createClient } from "../../../utils/supabase/client";

interface BlogPost {
  id: string;
  title: string;
  summary: string;
  content: string;
  image_url: string;
  category: string;
  author: string;
  published_at: string;
}

const mockPosts: Record<string, BlogPost> = {
  "pentingnya-website-umkm": {
    id: "pentingnya-website-umkm",
    title: "Mengapa UMKM Wajib Memiliki Website di Era Digital",
    summary: "Banyak bisnis kecil mengandalkan sosial media, namun memiliki website resmi memberikan kelebihan kredibilitas dan kontrol penuh atas penjualan Anda.",
    content: "Di era digital saat ini, kehadiran online merupakan keharusan bagi setiap pelaku usaha kecil dan menengah (UMKM). Meskipun platform media sosial menawarkan cara mudah untuk terhubung dengan pelanggan, memiliki website sendiri memberikan tingkat profesionalisme yang jauh lebih tinggi. Dengan website mandiri, Anda dapat mengontrol penuh merek Anda, melacak perilaku pengunjung, mengoptimalkan SEO di Google, dan memiliki kebebasan tanpa khawatir algoritma media sosial berubah sewaktu-waktu. Selain itu, dengan website e-commerce yang terintegrasi pembayaran digital, transaksi penjualan dapat berlangsung otomatis selama 24 jam sehari.",
    image_url: "📰",
    category: "Bisnis",
    author: "RemeFlow Team",
    published_at: "2026-06-12",
  },
  "tips-seo-lokal-umkm": {
    id: "tips-seo-lokal-umkm",
    title: "Panduan Mudah SEO Lokal untuk Menarik Pelanggan Sekitar",
    summary: "Pelajari cara mengoptimalkan Google Business Profile dan kata kunci lokal agar UMKM Anda mudah ditemukan oleh warga terdekat.",
    content: "SEO Lokal (Local Search Engine Optimization) adalah strategi luar biasa untuk membantu UMKM menjangkau pelanggan lokal di daerah mereka. Langkah pertamanya adalah mengklaim dan mengoptimalkan Google Business Profile Anda. Pastikan nama usaha, alamat, dan nomor telepon konsisten di semua platform. Gunakan kata kunci geografis pada konten website Anda, seperti 'Kopi Susu Jakarta Selatan' atau 'Laundry Terdekat'. Ulasan positif dari pelanggan juga sangat menentukan peringkat pencarian Anda di Google Maps dan hasil pencarian lokal lainnya.",
    image_url: "🎯",
    category: "Pemasaran",
    author: "RemeFlow Marketing",
    published_at: "2026-06-13",
  },
};

export default function BlogDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const supabase = createClient();

  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const fetchPost = async () => {
      try {
        const { data, error } = await supabase
          .from("blog_posts")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw error;
        if (data) {
          setPost(data as BlogPost);
        } else {
          setPost(mockPosts[id] || null);
        }
      } catch (err) {
        setPost(mockPosts[id] || null);
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [id, supabase]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-sm text-zinc-500">Memuat artikel...</p>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="flex min-h-screen flex-col justify-between bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50">
        <Navbar />
        <div className="text-center py-32 max-w-md mx-auto">
          <h2 className="text-2xl font-bold">Artikel Tidak Ditemukan</h2>
          <p className="mt-2 text-zinc-600 dark:text-zinc-400">Artikel blog yang Anda cari tidak tersedia.</p>
          <Link href="/blog" className="mt-6 inline-flex rounded-xl bg-indigo-600 text-white px-4 py-2 text-sm font-semibold">
            Kembali ke Blog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow mx-auto max-w-3xl w-full px-4 py-12 sm:px-6 lg:px-8">
        <article>
          {/* Header */}
          <div className="text-center mb-8">
            <Link href="/blog" className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider mb-4 hover:underline">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
              </svg>
              Kembali ke Blog
            </Link>
            <h1 className="text-3xl font-extrabold sm:text-4xl leading-tight text-zinc-900 dark:text-zinc-50">
              {post.title}
            </h1>
            <div className="mt-6 flex items-center justify-center gap-3 text-sm text-zinc-500">
              <span>Kategori: <strong className="text-zinc-700 dark:text-zinc-300">{post.category}</strong></span>
              <span>•</span>
              <span>Oleh: <strong className="text-zinc-700 dark:text-zinc-300">{post.author}</strong></span>
              <span>•</span>
              <span>{new Date(post.published_at).toLocaleDateString("id-ID")}</span>
            </div>
          </div>

          {/* Banner Graphic */}
          <div className="flex h-64 sm:h-80 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-zinc-900 dark:to-zinc-800 text-[8rem] border border-zinc-200 dark:border-zinc-800 shadow-md mb-10 select-none">
            {post.image_url}
          </div>

          {/* Content */}
          <div className="prose prose-zinc dark:prose-invert max-w-none text-base leading-relaxed text-zinc-700 dark:text-zinc-300 space-y-6">
            <p className="font-semibold text-lg text-zinc-900 dark:text-zinc-150">
              {post.summary}
            </p>
            <div className="whitespace-pre-line">
              {post.content}
            </div>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
