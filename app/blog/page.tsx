"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { createClient } from "../../utils/supabase/client";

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

const mockPosts: BlogPost[] = [
  {
    id: "pentingnya-website-umkm",
    title: "Mengapa UMKM Wajib Memiliki Website di Era Digital",
    summary: "Banyak bisnis kecil mengandalkan sosial media, namun memiliki website resmi memberikan kelebihan kredibilitas dan kontrol penuh atas penjualan Anda.",
    content: "Di era digital saat ini, kehadiran online merupakan keharusan bagi setiap pelaku usaha kecil dan menengah (UMKM). Meskipun platform media sosial menawarkan cara mudah untuk terhubung dengan pelanggan, memiliki website sendiri memberikan tingkat profesionalisme yang jauh lebih tinggi. Dengan website mandiri, Anda dapat mengontrol penuh merek Anda, melacak perilaku pengunjung, mengoptimalkan SEO di Google, dan memiliki kebebasan tanpa khawatir algoritma media sosial berubah sewaktu-waktu.",
    image_url: "📰",
    category: "Bisnis",
    author: "RemeFlow Team",
    published_at: "2026-06-12",
  },
  {
    id: "tips-seo-lokal-umkm",
    title: "Panduan Mudah SEO Lokal untuk Menarik Pelanggan Sekitar",
    summary: "Pelajari cara mengoptimalkan Google Business Profile dan kata kunci lokal agar UMKM Anda mudah ditemukan oleh warga terdekat.",
    content: "SEO Lokal (Local Search Engine Optimization) adalah strategi luar biasa untuk membantu UMKM menjangkau pelanggan lokal di daerah mereka. Langkah pertamanya adalah mengklaim dan mengoptimalkan Google Business Profile Anda. Pastikan nama usaha, alamat, dan nomor telepon konsisten di semua platform. Gunakan kata kunci geografis pada konten website Anda, seperti 'Kopi Susu Jakarta Selatan' atau 'Laundry Terdekat'. Ulasan positif dari pelanggan juga sangat menentukan peringkat pencarian Anda.",
    image_url: "🎯",
    category: "Pemasaran",
    author: "RemeFlow Marketing",
    published_at: "2026-06-13",
  },
];

export default function BlogListPage() {
  const supabase = createClient();
  const [posts, setPosts] = useState<BlogPost[]>(mockPosts);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const postsPerPage = 2;

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const { data, error } = await supabase
          .from("blog_posts")
          .select("*")
          .order("published_at", { ascending: false });

        if (error) throw error;
        if (data && data.length > 0) {
          setPosts(data as BlogPost[]);
        }
      } catch (err) {
        // Fallback to mock posts
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [supabase]);

  const totalPages = Math.ceil(posts.length / postsPerPage);
  const currentPosts = posts.slice(
    (currentPage - 1) * postsPerPage,
    currentPage * postsPerPage
  );

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 transition-colors duration-300">
      <Navbar />

      <main className="flex-grow mx-auto max-w-7xl w-full px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-flex items-center rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-700/10 dark:bg-indigo-950/40 dark:text-indigo-400">
            Kabar & Artikel RemeFlow
          </span>
          <h1 className="mt-6 text-4xl font-extrabold tracking-tight sm:text-5xl">Blog & Informasi UMKM</h1>
          <p className="mt-4 text-zinc-600 dark:text-zinc-400">
            Temukan tips, trik, panduan bisnis, dan teknologi terbaru untuk membantu UMKM Anda berkembang pesat di dunia digital.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-64">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"></div>
          </div>
        ) : (
          <>
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-2 animate-fade-in">
              {currentPosts.map((post) => (
                <article
                  key={post.id}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-3xl bg-white border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 shadow-md hover:shadow-xl transition-all duration-300"
                >
                  <div>
                    <div className="flex h-56 items-center justify-center bg-gradient-to-br from-indigo-50 to-violet-50 dark:from-zinc-850 dark:to-zinc-900 text-7xl group-hover:scale-102 transition-transform duration-300">
                      {post.image_url}
                    </div>
                    <div className="p-6 sm:p-8">
                      <div className="flex items-center gap-3 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                        <span>{post.category}</span>
                        <span className="text-zinc-300 dark:text-zinc-700">•</span>
                        <span className="text-zinc-500 dark:text-zinc-500">
                          {new Date(post.published_at).toLocaleDateString("id-ID")}
                        </span>
                      </div>
                      <h2 className="mt-4 text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {post.title}
                      </h2>
                      <p className="mt-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 line-clamp-3">
                        {post.summary}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 pt-0 mt-auto flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/60">
                    <span className="text-xs font-medium text-zinc-500">Oleh: {post.author}</span>
                    <Link
                      href={`/blog/${post.id}`}
                      className="inline-flex items-center gap-1 text-sm font-bold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                    >
                      Baca Selengkapnya
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                      </svg>
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <nav className="mt-12 flex items-center justify-between border-t border-zinc-200 px-4 sm:px-0 dark:border-zinc-800">
                <div className="-mt-px flex w-0 flex-1">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    className="inline-flex items-center border-t-2 border-transparent pr-1 pt-4 text-sm font-semibold text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed dark:text-zinc-400 dark:hover:text-zinc-250 cursor-pointer"
                  >
                    <svg className="mr-3 h-5 w-5 text-zinc-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M18 10a.75.75 0 0 1-.75.75H4.66l4.72 4.72a.75.75 0 1 1-1.06 1.06l-6-6a.75.75 0 0 1 0-1.06l6-6a.75.75 0 0 1 1.06 1.06L4.66 9.25h12.59A.75.75 0 0 1 18 10Z" clipRule="evenodd" />
                    </svg>
                    Sebelumnya
                  </button>
                </div>
                <div className="hidden md:-mt-px md:flex">
                  {Array.from({ length: totalPages }, (_, index) => {
                    const pageNumber = index + 1;
                    return (
                      <button
                        key={pageNumber}
                        onClick={() => setCurrentPage(pageNumber)}
                        className={`inline-flex items-center border-t-2 px-4 pt-4 text-sm font-semibold cursor-pointer ${
                          currentPage === pageNumber
                            ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                            : "border-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-250"
                        }`}
                      >
                        {pageNumber}
                      </button>
                    );
                  })}
                </div>
                <div className="-mt-px flex w-0 flex-1 justify-end">
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    className="inline-flex items-center border-t-2 border-transparent pl-1 pt-4 text-sm font-semibold text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 disabled:opacity-50 disabled:cursor-not-allowed dark:text-zinc-400 dark:hover:text-zinc-250 cursor-pointer"
                  >
                    Berikutnya
                    <svg className="ml-3 h-5 w-5 text-zinc-400" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M2 10a.75.75 0 0 1 .75-.75h12.59l-4.72-4.72a.75.75 0 1 1 1.06-1.06l6 6a.75.75 0 0 1 0 1.06l-6 6a.75.75 0 0 1-1.06-1.06l4.72-4.72H2.75A.75.75 0 0 1 2 10Z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
